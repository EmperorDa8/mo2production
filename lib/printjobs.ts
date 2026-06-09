// lib/printjobs.ts
// The print-job pipeline — the spine of every personalised line item.
// Server-side only (uses the Supabase service role + sharp). Never import into
// a client component.
//
// Flow:
//   1. createPrintJob  — store the original upload, insert a `print_jobs` row (uploaded)
//   2. processPrintJob — sharp: apply crop/transform, render print file + thumb (ready)
//   3. cart_items.print_job_id references it; order snapshots print_job.ref
//
// Requires: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY in the server env.

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import { needsDpiWarning } from './pricing';

const UPLOADS_BUCKET = 'uploads'; // private
const THUMBS_BUCKET = 'thumbs'; // public-read for previews

function admin(): SupabaseClient {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

export interface Transform {
  // normalized crop rect (0..1) from the editor; omit for "fit whole image"
  crop?: { x: number; y: number; width: number; height: number };
  rotate?: number; // degrees
}

export interface CreatePrintJobArgs {
  file: Buffer; // raw upload bytes
  contentType: string; // e.g. 'image/jpeg'
  userId?: string | null;
  sessionId?: string | null;
  productId?: string | null;
}

/** Step 1: persist the original and open a print job. */
export async function createPrintJob(args: CreatePrintJobArgs) {
  const db = admin();
  const ext = args.contentType.split('/')[1] ?? 'bin';
  const path = `originals/${crypto.randomUUID()}.${ext}`;

  const up = await db.storage
    .from(UPLOADS_BUCKET)
    .upload(path, args.file, { contentType: args.contentType, upsert: false });
  if (up.error) throw up.error;

  const { data, error } = await db
    .from('print_jobs')
    .insert({
      user_id: args.userId ?? null,
      session_id: args.sessionId ?? null,
      product_id: args.productId ?? null,
      status: 'uploaded',
      source_file_path: path,
    })
    .select('id, ref')
    .single();
  if (error) throw error;
  return data; // { id, ref }
}

export interface ProcessArgs {
  printJobId: string;
  transform?: Transform;
  // target print dimensions for this variant (from product_variants)
  widthMm?: number | null;
  heightMm?: number | null;
  minDpi?: number | null;
}

/** Step 2: render a print-ready file + a web thumbnail, mark ready. */
export async function processPrintJob(args: ProcessArgs) {
  const db = admin();

  const { data: job, error: jErr } = await db
    .from('print_jobs')
    .select('id, source_file_path')
    .eq('id', args.printJobId)
    .single();
  if (jErr) throw jErr;

  await db.from('print_jobs').update({ status: 'processing' }).eq('id', job.id);

  try {
    const dl = await db.storage.from(UPLOADS_BUCKET).download(job.source_file_path);
    if (dl.error) throw dl.error;
    const input = Buffer.from(await dl.data.arrayBuffer());

    let pipeline = sharp(input).rotate(args.transform?.rotate ?? 0);
    const meta = await sharp(input).metadata();

    // apply normalized crop if provided
    if (args.transform?.crop && meta.width && meta.height) {
      const c = args.transform.crop;
      pipeline = pipeline.extract({
        left: Math.round(c.x * meta.width),
        top: Math.round(c.y * meta.height),
        width: Math.round(c.width * meta.width),
        height: Math.round(c.height * meta.height),
      });
    }

    // print-ready file (high quality), and a 600px thumbnail
    const printBuf = await pipeline.clone().jpeg({ quality: 92 }).toBuffer();
    const thumbBuf = await pipeline
      .clone()
      .resize({ width: 600, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    const printPath = `print/${job.id}.jpg`;
    const thumbPath = `${job.id}.jpg`;

    const p1 = await db.storage
      .from(UPLOADS_BUCKET)
      .upload(printPath, printBuf, { contentType: 'image/jpeg', upsert: true });
    if (p1.error) throw p1.error;

    const p2 = await db.storage
      .from(THUMBS_BUCKET)
      .upload(thumbPath, thumbBuf, { contentType: 'image/jpeg', upsert: true });
    if (p2.error) throw p2.error;

    const thumbUrl = db.storage.from(THUMBS_BUCKET).getPublicUrl(thumbPath)
      .data.publicUrl;

    const dpiWarning =
      meta.width && meta.height
        ? needsDpiWarning(
            meta.width,
            meta.height,
            args.widthMm ?? null,
            args.heightMm ?? null,
            args.minDpi ?? null,
          )
        : false;

    const { error: uErr } = await db
      .from('print_jobs')
      .update({
        status: 'ready',
        print_file_path: printPath,
        thumb_url: thumbUrl,
        transform: args.transform ?? {},
        meta: {
          width_px: meta.width,
          height_px: meta.height,
          dpi_warning: dpiWarning,
        },
      })
      .eq('id', job.id);
    if (uErr) throw uErr;

    return { id: job.id, thumbUrl, dpiWarning };
  } catch (e) {
    await db.from('print_jobs').update({ status: 'failed' }).eq('id', job.id);
    throw e;
  }
}

/** Guard: a print job must be `ready` before its cart item can check out. */
export async function assertPrintJobReady(printJobId: string) {
  const db = admin();
  const { data, error } = await db
    .from('print_jobs')
    .select('status')
    .eq('id', printJobId)
    .single();
  if (error) throw error;
  if (data.status !== 'ready') {
    throw new Error(`print job ${printJobId} not ready (status: ${data.status})`);
  }
}
