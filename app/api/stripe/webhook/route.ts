import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import Stripe from 'stripe'

export const runtime = 'nodejs'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_demo')

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: Stripe.Event

  if (webhookSecret && sig) {
    // Verified path (production + `stripe listen`)
    try {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      return NextResponse.json({ error: `Webhook signature verification failed: ${msg}` }, { status: 400 })
    }
  } else {
    // No secret configured. Allow ONLY in non-production (local dev convenience).
    // Fail closed in production so forged events can never mark orders paid.
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 400 })
    }
    event = JSON.parse(body) as Stripe.Event
  }

  const db = createAdmin()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const orderId = session.metadata?.orderId
      if (orderId) {
        // Snapshot print-job refs onto order items so fulfilment has stable handles
        const { data: order } = await db.from('orders').select('id, session_id, user_id').eq('id', orderId).single()
        if (order) {
          // Move status to paid
          await db.from('orders').update({ status: 'paid' }).eq('id', orderId)

          // Clear the cart that produced this order
          const cartFilter = order.user_id ? { user_id: order.user_id } : { session_id: order.session_id }
          const field = order.user_id ? 'user_id' : 'session_id'
          const value = order.user_id ?? order.session_id
          if (value) {
            const { data: cart } = await db.from('carts').select('id').eq(field, value).maybeSingle()
            if (cart) await db.from('cart_items').delete().eq('cart_id', cart.id)
          }
        }
      }
      break
    }
    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session
      const orderId = session.metadata?.orderId
      if (orderId) await db.from('orders').update({ status: 'cancelled' }).eq('id', orderId)
      break
    }
    default:
      break
  }

  return NextResponse.json({ received: true })
}
