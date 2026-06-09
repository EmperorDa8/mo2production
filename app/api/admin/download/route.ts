import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import { getAdminUser } from '@/lib/auth'

// Generates a short-lived signed URL for an order item's print-ready file and redirects to it.
export async function GET(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const itemId = req.nextUrl.searchParams.get('item')
  if (!itemId) return NextResponse.json({ error: 'missing item' }, { status: 400 })

  const db = createAdmin()
  const { data: item } = await db
    .from('order_items')
    .select('print_file_path')
    .eq('id', itemId)
    .maybeSingle()

  if (!item?.print_file_path) {
    return NextResponse.json({ error: 'No print file attached to this item' }, { status: 404 })
  }

  const { data, error } = await db.storage
    .from('uploads')
    .createSignedUrl(item.print_file_path, 120, { download: true })

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: error?.message ?? 'Could not create download link' }, { status: 500 })
  }

  return NextResponse.redirect(data.signedUrl, { status: 303 })
}
