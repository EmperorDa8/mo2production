import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { applyDiscountCode } from '@/lib/cart'
import { peekGuestSessionId } from '@/lib/session'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_demo')

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { discountCode, email } = body

    const db = createAdmin()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const sessionId = user ? null : await peekGuestSessionId()
    if (!user && !sessionId) return NextResponse.json({ error: 'No cart found' }, { status: 400 })

    // Resolve the caller's OWN cart server-side (never trust a client-supplied cartId).
    const ownerField = user ? 'user_id' : 'session_id'
    const ownerValue = user?.id ?? sessionId
    const { data: cart } = await db.from('carts').select('id').eq(ownerField, ownerValue!).maybeSingle()
    if (!cart) return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    const cartId = cart.id

    // Fetch cart items
    const { data: items } = await db
      .from('cart_items')
      .select(`*, products(title, slug), product_variants(label), print_jobs(ref, print_file_path)`)
      .eq('cart_id', cartId)

    if (!items || items.length === 0) return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })

    const subtotal = items.reduce((s: number, i: { line_total: number }) => s + i.line_total, 0)

    // Discount
    let discountTotal = 0
    if (discountCode) {
      const disc = await applyDiscountCode(discountCode, subtotal)
      if (disc.valid) discountTotal = disc.discount
    }

    const total = subtotal - discountTotal

    // Create order record
    const { data: order, error: orderErr } = await db.from('orders').insert({
      user_id: user?.id ?? null,
      session_id: sessionId ?? null,
      email,
      status: 'pending_payment',
      subtotal,
      discount_total: discountTotal,
      total,
      discount_code: discountCode ?? null,
    }).select('id, order_number').single()

    if (orderErr) throw orderErr

    // Snapshot order items
    await db.from('order_items').insert(
      items.map((i: {
        product_id: string
        products: { title: string } | null
        product_variants: { label: string } | null
        selected_attrs: Record<string, unknown>
        quantity: number
        unit_price: number
        line_total: number
        print_job_id: string | null
        print_jobs: { ref: string; print_file_path: string | null } | null
      }) => ({
        order_id: order.id,
        product_id: i.product_id,
        product_title: i.products?.title ?? 'Unknown',
        variant_label: i.product_variants?.label ?? null,
        selected_attrs: i.selected_attrs,
        quantity: i.quantity,
        unit_price: i.unit_price,
        line_total: i.line_total,
        print_job_ref: i.print_jobs?.ref ?? null,
        print_file_path: i.print_jobs?.print_file_path ?? null,
      }))
    )

    // Persist document job files (from the doc configurator) for fulfilment
    const docRows: Array<Record<string, unknown>> = []
    for (const i of items as Array<{ selected_attrs: Record<string, unknown> }>) {
      const doc = i.selected_attrs?.__doc as
        | { files: Array<Record<string, unknown>>; reference: string | null; message: string | null }
        | undefined
      if (doc?.files?.length) {
        for (const f of doc.files) {
          docRows.push({
            order_id: order.id,
            file_path: 'pending-upload',
            file_name: String(f.name ?? 'document'),
            pages: Number(f.pages ?? 0),
            print_size: String(f.print_size ?? 'A4'),
            colour: Boolean(f.colour),
            double_sided: Boolean(f.double_sided),
            binding: String(f.binding ?? 'none'),
            stapling: String(f.stapling ?? 'none'),
            reference: doc.reference,
            message: doc.message,
            copyright_ok: true,
          })
        }
      }
    }
    if (docRows.length) await db.from('document_job_files').insert(docRows)

    // Create Stripe session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: items.map((i: {
        products: { title: string } | null
        product_variants: { label: string } | null
        quantity: number
        unit_price: number
      }) => ({
        price_data: {
          currency: 'gbp',
          unit_amount: i.unit_price,
          product_data: {
            name: `${i.products?.title ?? 'Print'}${i.product_variants ? ` — ${i.product_variants.label}` : ''}`,
          },
        },
        quantity: i.quantity,
      })),
      discounts: discountTotal > 0 ? [{ coupon: await createStripeCoupon(stripe, discountTotal) }] : [],
      customer_email: email ?? undefined,
      metadata: { orderId: order.id },
      success_url: `${appUrl}/checkout/success?order=${order.order_number}`,
      cancel_url: `${appUrl}/cart`,
    })

    // Save stripe session id
    await db.from('orders').update({ stripe_payment_intent: session.id }).eq('id', order.id)

    return NextResponse.json({ url: session.url, orderId: order.id, orderNumber: order.order_number })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

async function createStripeCoupon(stripe: Stripe, amountOff: number): Promise<string> {
  const coupon = await stripe.coupons.create({ amount_off: amountOff, currency: 'gbp', duration: 'once' })
  return coupon.id
}
