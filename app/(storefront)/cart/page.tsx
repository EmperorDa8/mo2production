'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, Trash2, Tag, ArrowRight } from 'lucide-react'
import { formatGBP } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { getSessionId } from '@/lib/utils'
import { useCartStore } from '@/lib/store'
import { useRouter } from 'next/navigation'

const TYPE_IMG: Record<string, string> = {
  photo_editor: '/samples/canvas.jpg',
  size_matrix: '/samples/photo-prints.jpg',
  configurable: '/samples/leaflets.jpg',
  id_passport: '/samples/passport.jpg',
  document_quote: '/samples/documents.jpg',
}
function productImage(slug?: string, type?: string) {
  if (slug === 'us-passport-photo') return '/samples/passport-us.jpg'
  return TYPE_IMG[type ?? ''] ?? '/samples/photo-prints.jpg'
}

interface CartItem {
  id: string
  quantity: number
  unit_price: number
  line_total: number
  selected_attrs: Record<string, unknown>
  products: { id: string; slug: string; title: string; product_type: string }
  product_variants: { label: string } | null
  fulfilment_options: { label: string } | null
  print_jobs: { thumb_url: string; ref: string } | null
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [cartId, setCartId] = useState<string | null>(null)
  const [subtotal, setSubtotal] = useState(0)
  const [discountCode, setDiscountCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [discountMsg, setDiscountMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(false)
  const [applyingCode, setApplyingCode] = useState(false)
  const setCount = useCartStore((s) => s.setCount)
  const router = useRouter()

  const fetchCart = async () => {
    setLoading(true)
    const sessionId = getSessionId()
    const res = await fetch(`/api/cart?sessionId=${sessionId}`)
    const data = await res.json()
    setItems(data.items ?? [])
    setCartId(data.cartId ?? null)
    setSubtotal(data.subtotal ?? 0)
    setCount(data.items?.length ?? 0)
    setLoading(false)
  }

  useEffect(() => { fetchCart() }, [])

  const removeItem = async (id: string) => {
    await fetch('/api/cart', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId: id }) })
    fetchCart()
  }

  const applyCode = async () => {
    if (!discountCode) return
    setApplyingCode(true)
    const res = await fetch('/api/discount', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: discountCode, subtotal }),
    })
    const data = await res.json()
    if (data.valid) {
      setDiscount(data.discount)
      setDiscountMsg(`✓ ${discountCode.toUpperCase()} — saves ${formatGBP(data.discount)}`)
    } else {
      setDiscountMsg(data.message ?? 'Invalid code')
      setDiscount(0)
    }
    setApplyingCode(false)
  }

  const handleCheckout = async () => {
    if (!cartId) return
    setCheckingOut(true)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartId, sessionId: getSessionId(), discountCode: discount > 0 ? discountCode : null }),
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      alert(data.error ?? 'Checkout failed')
      setCheckingOut(false)
    }
  }

  const total = subtotal - discount

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
      <div className="w-8 h-8 border-2 border-[#15356B] border-t-transparent rounded-full animate-spin mx-auto" />
    </div>
  )

  if (items.length === 0) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
      <div className="w-20 h-20 bg-[#eef3fa] rounded-3xl flex items-center justify-center mx-auto mb-6">
        <ShoppingBag className="w-9 h-9 text-[#15356B]" />
      </div>
      <h1 className="text-3xl font-bold text-[#15356B] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>Your cart is empty</h1>
      <p className="text-[#8a96a8] mb-8">Head back to the shop and bring your photos to life!</p>
      <Link href="/" className="btn-primary inline-flex items-center gap-2 bg-[#15356B] text-white px-8 py-4 rounded-2xl font-semibold hover:bg-[#0f2549] transition-colors">
        Start shopping <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-[#15356B] mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>Your cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-3xl shadow-card p-5 flex items-start gap-4">
              {/* Thumbnail */}
              <div className="w-20 h-20 rounded-2xl bg-[#eef3fa] flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                  src={item.print_jobs?.thumb_url ?? productImage(item.products.slug, item.products.product_type)}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[#15356B] text-sm">{item.products.title}</h3>
                {item.product_variants && (
                  <p className="text-xs text-[#8a96a8]">{item.product_variants.label}</p>
                )}
                {item.fulfilment_options && (
                  <p className="text-xs text-[#8a96a8]">{item.fulfilment_options.label}</p>
                )}
                {item.print_jobs && (
                  <p className="text-xs text-[#8a96a8]">Ref: {item.print_jobs.ref}</p>
                )}
                <p className="text-xs text-[#8a96a8] mt-1">
                  Qty: {item.quantity} × {formatGBP(item.unit_price)}
                </p>
              </div>

              {/* Price + remove */}
              <div className="flex flex-col items-end gap-2">
                <p className="font-bold text-[#15356B]">{formatGBP(item.line_total)}</p>
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 hover:bg-[#eef3fa] rounded-xl transition-colors text-[#8a96a8] hover:text-[#15356B]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Demo note */}
          <div className="bg-[#fff8dc] border border-amber-200 rounded-2xl px-5 py-3 text-sm text-amber-800">
            <strong>Demo mode:</strong> Use test card <code className="bg-amber-100 px-1 rounded">4242 4242 4242 4242</code> with any future expiry and any CVC.
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="bg-white rounded-3xl shadow-card p-6">
            <h3 className="font-bold text-[#15356B] mb-4">Order summary</h3>

            {/* Discount code */}
            <div className="flex gap-2 mb-4">
              <input
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                placeholder="Discount code"
                className="flex-1 px-3 py-2.5 rounded-xl border border-[#e8edf5] text-sm focus:outline-none focus:border-[#15356B]"
                onKeyDown={(e) => e.key === 'Enter' && applyCode()}
              />
              <Button variant="secondary" size="sm" onClick={applyCode} loading={applyingCode}>
                <Tag className="w-3.5 h-3.5" /> Apply
              </Button>
            </div>
            {discountMsg && (
              <p className={`text-xs mb-3 ${discount > 0 ? 'text-green-600' : 'text-red-600'}`}>{discountMsg}</p>
            )}
            <p className="text-xs text-[#8a96a8] mb-4">Try: <button onClick={() => { setDiscountCode('FIFTYPRINTS'); applyCode() }} className="text-[#15356B] underline">FIFTYPRINTS</button></p>

            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-[#8a96a8]">Subtotal</span>
                <span className="font-medium">{formatGBP(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatGBP(discount)}</span>
                </div>
              )}
              <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-[#15356B] text-lg">{formatGBP(total)}</span>
              </div>
            </div>

            <Button className="w-full" onClick={handleCheckout} loading={checkingOut}>
              Checkout <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="text-xs text-[#8a96a8] text-center mt-3">Secure payment via Stripe</p>
          </div>
        </div>
      </div>
    </div>
  )
}
