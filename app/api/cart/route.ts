import { NextRequest, NextResponse } from 'next/server'
import { addToCart, getCart, removeCartItem } from '@/lib/cart'
import { createClient } from '@/lib/supabase/server'
import { getGuestSessionId, peekGuestSessionId } from '@/lib/session'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    // Session is resolved server-side from an httpOnly cookie — never trust the client's value.
    const sessionId = user ? null : await getGuestSessionId()
    const result = await addToCart({ ...body, userId: user?.id ?? null, sessionId })
    return NextResponse.json(result)
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const sessionId = user ? null : await peekGuestSessionId()
  if (!user && !sessionId) return NextResponse.json({ items: [], subtotal: 0 })
  const cart = await getCart(user?.id ?? null, sessionId)
  return NextResponse.json(cart)
}

export async function DELETE(req: NextRequest) {
  const { itemId } = await req.json()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const sessionId = user ? null : await peekGuestSessionId()
  const ok = await removeCartItem(itemId, user?.id ?? null, sessionId)
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true })
}
