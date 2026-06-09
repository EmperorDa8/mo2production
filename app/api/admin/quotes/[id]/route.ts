import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import { getAdminUser } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const form = await req.formData()
  const pounds = parseFloat(String(form.get('amount') ?? '0'))
  if (!pounds || pounds <= 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
  }
  const pence = Math.round(pounds * 100)
  const db = createAdmin()
  // Set the quote amount, total, and move to "quoted" (payment link would be sent here)
  await db.from('orders').update({ quote_amount: pence, total: pence, status: 'quoted' }).eq('id', id)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin
  return NextResponse.redirect(`${appUrl}/admin/quotes`, { status: 303 })
}
