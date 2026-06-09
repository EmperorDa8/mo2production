import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import { createPrintJob, processPrintJob } from '@/lib/printjobs'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get('file') as File | null
    const productId = form.get('productId') as string | null
    const sessionId = form.get('sessionId') as string | null

    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
    if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Not an image' }, { status: 400 })
    if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: 'File too large (max 20MB)' }, { status: 400 })

    const buf = Buffer.from(await file.arrayBuffer())

    const { id, ref } = await createPrintJob({
      file: buf,
      contentType: file.type,
      sessionId,
      productId,
    })

    const result = await processPrintJob({ printJobId: id })

    return NextResponse.json({ id, ref, thumbUrl: result.thumbUrl, dpiWarning: result.dpiWarning })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
