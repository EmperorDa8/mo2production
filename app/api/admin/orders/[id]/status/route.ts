import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import { getAdminUser } from '@/lib/auth'

const VALID = ['pending_payment', 'paid', 'in_production', 'fulfilled', 'cancelled', 'refunded']

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const form = await req.formData()
  const status = String(form.get('status') ?? '')
  if (!VALID.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }
  const db = createAdmin()
  await db.from('orders').update({ status }).eq('id', id)
  // Redirect back to the admin orders page
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin
  return NextResponse.redirect(`${appUrl}/admin/orders`, { status: 303 })
}
