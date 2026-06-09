'use client'
import { useState, useCallback } from 'react'
import { Plus, Minus, ShoppingBag, Truck, Clock } from 'lucide-react'
import { resolvePrice, formatGBP } from '@/lib/pricing'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { getSessionId } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import type { PriceTier } from '@/lib/pricing'

interface Props {
  product: { id: string; title: string; description: string | null; base_price: number; config: Record<string, unknown> }
  variants: Array<{ id: string; sku: string | null; label: string; base_price: number; width_mm: number | null; height_mm: number | null; min_dpi: number | null; sort_order: number }>
  fulfilmentOptions: Array<{ id: string; code: string; label: string; lead_time: string | null; price_modifier: number }>
  priceTiers: PriceTier[]
}

export function SizeMatrixConfigurator({ product, variants, fulfilmentOptions, priceTiers }: Props) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [fulfilmentId, setFulfilmentId] = useState(fulfilmentOptions[0]?.id ?? '')
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const increment = useCartStore((s) => s.increment)
  const router = useRouter()

  const setQty = useCallback((variantId: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[variantId] ?? 0) + delta)
      return { ...prev, [variantId]: next }
    })
  }, [])

  const getUnitPrice = (variant: Props['variants'][0]) => {
    const qty = quantities[variant.id] ?? 0
    if (qty === 0) return variant.base_price
    const { unitPrice } = resolvePrice({
      productBasePrice: product.base_price,
      variant,
      fulfilment: fulfilmentOptions.find((f) => f.id === fulfilmentId) ?? null,
      tiers: priceTiers,
      quantity: qty,
    })
    return unitPrice
  }

  const lineItems = variants
    .filter((v) => (quantities[v.id] ?? 0) > 0)
    .map((v) => {
      const qty = quantities[v.id]!
      const { unitPrice, lineTotal } = resolvePrice({
        productBasePrice: product.base_price,
        variant: v,
        fulfilment: fulfilmentOptions.find((f) => f.id === fulfilmentId) ?? null,
        tiers: priceTiers,
        quantity: qty,
      })
      return { variant: v, qty, unitPrice, lineTotal }
    })

  const total = lineItems.reduce((s, i) => s + i.lineTotal, 0)

  const handleAddToCart = async () => {
    if (lineItems.length === 0) return
    setAdding(true)
    try {
      for (const item of lineItems) {
        await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: product.id,
            variantId: item.variant.id,
            fulfilmentId: fulfilmentId || null,
            quantity: item.qty,
            sessionId: getSessionId(),
          }),
        })
        increment()
      }
      setAdded(true)
      setTimeout(() => { setAdded(false); router.push('/cart') }, 800)
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Left: size matrix */}
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold text-[#15356B] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>{product.title}</h1>
        <p className="text-[#8a96a8] mb-6">{product.description}</p>

        {/* Fulfilment selector */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#15356B] mb-3">How would you like to receive them?</p>
          <div className="flex flex-wrap gap-2">
            {fulfilmentOptions.map((f) => (
              <button
                key={f.id}
                onClick={() => setFulfilmentId(f.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium border transition-all duration-150
                  ${fulfilmentId === f.id ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white text-[#15356B] border-[#e8edf5] hover:border-[#c2d3ec]'}`}
              >
                {f.code.startsWith('collect') ? <Clock className="w-3.5 h-3.5" /> : <Truck className="w-3.5 h-3.5" />}
                {f.label}
                {f.price_modifier > 0 && <span className="opacity-70 text-xs">+{formatGBP(f.price_modifier)}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Size grid */}
        <div className="bg-white rounded-3xl shadow-card overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-0 border-b border-[#e8edf5] px-4 py-3 text-xs font-semibold text-[#8a96a8] uppercase tracking-wide">
            <span>Size</span>
            <span className="text-right pr-4">Price ea.</span>
            <span className="text-right pr-4">Qty</span>
            <span className="text-right">Line total</span>
          </div>
          {variants.sort((a, b) => a.sort_order - b.sort_order).map((v, idx) => {
            const qty = quantities[v.id] ?? 0
            const unit = getUnitPrice(v)
            return (
              <div
                key={v.id}
                className={`grid grid-cols-[1fr_auto_auto_auto] items-center gap-0 px-4 py-4 ${idx < variants.length - 1 ? 'border-b border-[#e8edf5]' : ''} ${qty > 0 ? 'bg-[#f4f7fb]' : ''} transition-colors`}
              >
                <div>
                  <p className="font-semibold text-[#15356B] text-sm">{v.label}</p>
                  {v.width_mm && <p className="text-xs text-[#8a96a8]">{v.width_mm}×{v.height_mm}mm</p>}
                </div>
                <div className="text-right pr-6">
                  <p className="font-semibold text-sm text-[#15356B]">{formatGBP(unit)}</p>
                  {qty >= 50 && <p className="text-xs text-green-600">bulk price!</p>}
                </div>
                <div className="flex items-center gap-2 pr-4">
                  <button
                    onClick={() => setQty(v.id, -1)}
                    disabled={qty === 0}
                    className="w-8 h-8 rounded-xl bg-[#eef3fa] hover:bg-[#e8edf5] disabled:opacity-30 flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-semibold text-sm">{qty}</span>
                  <button
                    onClick={() => setQty(v.id, 1)}
                    className="w-8 h-8 rounded-xl bg-[#15356B] text-white hover:bg-[#0f2549] flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-sm ${qty > 0 ? 'text-[#15356B]' : 'text-[#e8edf5]'}`}>
                    {formatGBP(unit * qty)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bulk pricing hint */}
        <div className="mt-4 p-4 bg-[#eef3fa] rounded-2xl border border-[#c2d3ec]">
          <p className="text-sm font-medium text-[#15356B]">💡 Print more, save more</p>
          <p className="text-xs text-[#8a96a8] mt-1">6×4" prints: 9p each, 6p at 50+, 5p at 100+, 4p at 500+</p>
        </div>
      </div>

      {/* Right: order summary */}
      <div>
        <div className="bg-white rounded-3xl shadow-card p-6 sticky top-24">
          <h3 className="font-bold text-[#15356B] mb-4">Your order</h3>
          {lineItems.length === 0 ? (
            <p className="text-sm text-[#8a96a8] text-center py-6">Add some sizes above to get started</p>
          ) : (
            <div className="space-y-3 mb-4">
              {lineItems.map(({ variant, qty, unitPrice, lineTotal }) => (
                <div key={variant.id} className="flex justify-between text-sm">
                  <span className="text-[#15356B]">{variant.label} × {qty}</span>
                  <span className="font-semibold text-[#15356B]">{formatGBP(lineTotal)}</span>
                </div>
              ))}
              <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-[#15356B] text-lg">{formatGBP(total)}</span>
              </div>
            </div>
          )}
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={lineItems.length === 0}
            loading={adding}
          >
            {added ? '✓ Added!' : <><ShoppingBag className="w-4 h-4" /> Add to cart</>}
          </Button>
          <p className="text-xs text-[#8a96a8] text-center mt-3">No upload required for standard sizes</p>
        </div>
      </div>
    </div>
  )
}
