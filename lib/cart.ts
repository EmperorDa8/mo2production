'use server'
import { createAdmin } from './supabase/server'
import { resolvePrice, priceDocumentJob, type DocRates, type DocFile } from './pricing'
import { z } from 'zod'

const DocFileSchema = z.object({
  name: z.string().max(255).optional().default('document'),
  pages: z.number().int().min(1).max(5000),
  print_size: z.enum(['A4', 'A3']),
  colour: z.boolean(),
  double_sided: z.boolean(),
  binding: z.enum(['none', 'wire']),
  stapling: z.enum(['none', 'left_corner']),
})

const AddToCartSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional().nullable(),
  fulfilmentId: z.string().uuid().optional().nullable(),
  printJobId: z.string().uuid().optional().nullable(),
  selectedAttrs: z.record(z.string(), z.string()).optional().default({}),
  docFiles: z.array(DocFileSchema).optional(),
  reference: z.string().max(500).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
  quantity: z.number().int().min(1).max(9999),
  userId: z.string().uuid().optional().nullable(),
  sessionId: z.string().optional().nullable(),
})

export async function addToCart(raw: z.infer<typeof AddToCartSchema>) {
  const input = AddToCartSchema.parse(raw)
  const db = createAdmin()

  // --- resolve price server-side ---
  const { data: product } = await db
    .from('products')
    .select('base_price, product_type, config')
    .eq('id', input.productId)
    .single()
  if (!product) throw new Error('Product not found')

  const { data: variant } = input.variantId
    ? await db.from('product_variants').select('*').eq('id', input.variantId).single()
    : { data: null }

  const { data: fulfilment } = input.fulfilmentId
    ? await db.from('fulfilment_options').select('*').eq('id', input.fulfilmentId).single()
    : { data: null }

  const { data: tiers } = input.variantId
    ? await db.from('price_tiers').select('*').eq('variant_id', input.variantId)
    : { data: [] }

  // resolve attr value rows
  const attrValueRows: { price_modifier: number }[] = []
  if (Object.keys(input.selectedAttrs).length > 0) {
    const { data } = await db
      .from('product_attribute_values')
      .select('price_modifier')
      .in('value', Object.values(input.selectedAttrs))
    attrValueRows.push(...(data ?? []))
  }

  let unitPrice: number
  let lineTotal: number

  if (product.product_type === 'document_quote' && input.docFiles?.length) {
    // Recompute the document quote server-side from the product's own rate card.
    const rates = ((product.config as Record<string, DocRates>)?.doc) ?? {
      perPage: { A4: 10, A3: 20 }, colourMultiplier: 2, binding: { wire: 250 }, stapling: { left_corner: 0 },
    }
    const docTotal = priceDocumentJob(input.docFiles as DocFile[], rates)
    const fulfilMod = (fulfilment as { price_modifier?: number } | null)?.price_modifier ?? 0
    unitPrice = Math.max(0, docTotal + fulfilMod)
    lineTotal = unitPrice
  } else {
    const r = resolvePrice({
      productBasePrice: product.base_price,
      variant: variant as any,
      selectedAttributeValues: attrValueRows as any,
      fulfilment: fulfilment as any,
      tiers: (tiers ?? []) as any,
      quantity: input.quantity,
    })
    unitPrice = r.unitPrice
    lineTotal = r.lineTotal
  }

  // --- find or create cart ---
  let cartId: string
  if (input.userId) {
    const { data: existing } = await db.from('carts').select('id').eq('user_id', input.userId).maybeSingle()
    if (existing) {
      cartId = existing.id
    } else {
      const { data } = await db.from('carts').insert({ user_id: input.userId }).select('id').single()
      cartId = data!.id
    }
  } else {
    const { data: existing } = await db.from('carts').select('id').eq('session_id', input.sessionId!).maybeSingle()
    if (existing) {
      cartId = existing.id
    } else {
      const { data } = await db.from('carts').insert({ session_id: input.sessionId }).select('id').single()
      cartId = data!.id
    }
  }

  // Stash document job details on the cart item so checkout can persist them.
  const selectedAttrs: Record<string, unknown> = { ...input.selectedAttrs }
  if (input.docFiles?.length) {
    selectedAttrs.__doc = { files: input.docFiles, reference: input.reference ?? null, message: input.message ?? null }
  }

  await db.from('cart_items').insert({
    cart_id: cartId,
    product_id: input.productId,
    variant_id: input.variantId ?? null,
    fulfilment_id: input.fulfilmentId ?? null,
    print_job_id: input.printJobId ?? null,
    selected_attrs: selectedAttrs,
    quantity: input.quantity,
    unit_price: unitPrice,
    line_total: lineTotal,
  })

  return { success: true, unitPrice, lineTotal }
}

export async function getCart(userId?: string | null, sessionId?: string | null) {
  const db = createAdmin()
  const filter = userId ? { user_id: userId } : { session_id: sessionId }
  const field = userId ? 'user_id' : 'session_id'
  const value = userId ?? sessionId

  const { data: cart } = await db.from('carts').select('id').eq(field, value!).maybeSingle()
  if (!cart) return { items: [], subtotal: 0 }

  const { data: items } = await db
    .from('cart_items')
    .select(`
      id, quantity, unit_price, line_total, selected_attrs,
      products(id, slug, title, hero_image_url, product_type),
      product_variants(label),
      fulfilment_options(label),
      print_jobs(thumb_url, ref)
    `)
    .eq('cart_id', cart.id)

  const subtotal = (items ?? []).reduce((s: number, i: any) => s + i.line_total, 0)
  return { cartId: cart.id, items: items ?? [], subtotal }
}

export async function removeCartItem(itemId: string, userId?: string | null, sessionId?: string | null) {
  const db = createAdmin()
  if (!userId && !sessionId) return false
  // Resolve the caller's own cart, then only delete an item that belongs to it.
  const field = userId ? 'user_id' : 'session_id'
  const value = userId ?? sessionId
  const { data: cart } = await db.from('carts').select('id').eq(field, value!).maybeSingle()
  if (!cart) return false
  const { data: deleted } = await db
    .from('cart_items')
    .delete()
    .eq('id', itemId)
    .eq('cart_id', cart.id)
    .select('id')
  return !!(deleted && deleted.length)
}

export async function applyDiscountCode(code: string, subtotal: number) {
  const db = createAdmin()
  const { data } = await db
    .from('discount_codes')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .maybeSingle()
  if (!data) return { valid: false, discount: 0 }
  if (data.min_subtotal > subtotal) return { valid: false, discount: 0, message: `Minimum order £${data.min_subtotal / 100} required` }
  const now = new Date()
  if (data.starts_at && new Date(data.starts_at) > now) return { valid: false, discount: 0 }
  if (data.ends_at && new Date(data.ends_at) < now) return { valid: false, discount: 0, message: 'This code has expired' }

  let discount = 0
  if (data.kind === 'fixed') discount = data.value
  else if (data.kind === 'percent') discount = Math.round(subtotal * data.value / 100)
  return { valid: true, discount, kind: data.kind, value: data.value }
}
