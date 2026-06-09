import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdmin } from '@/lib/supabase/server'

// GET: list current user's wishlist product ids
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ items: [], authed: false })
  const db = createAdmin()
  const { data } = await db.from('wishlist_items').select('product_id').eq('user_id', user.id)
  return NextResponse.json({ items: (data ?? []).map((r) => r.product_id), authed: true })
}

// POST: toggle a product in the wishlist
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_authenticated', authed: false }, { status: 401 })

  const { productId } = await req.json()
  if (!productId) return NextResponse.json({ error: 'missing productId' }, { status: 400 })

  const db = createAdmin()
  const { data: existing } = await db
    .from('wishlist_items')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .maybeSingle()

  if (existing) {
    await db.from('wishlist_items').delete().eq('id', existing.id)
    return NextResponse.json({ saved: false })
  } else {
    await db.from('wishlist_items').insert({ user_id: user.id, product_id: productId })
    return NextResponse.json({ saved: true })
  }
}
