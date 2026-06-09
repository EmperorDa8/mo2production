'use client'
import { useState } from 'react'
import { ShoppingBag, Truck, Clock } from 'lucide-react'
import { resolvePrice, formatGBP } from '@/lib/pricing'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { getSessionId } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import type { PriceTier } from '@/lib/pricing'

interface AttrValue { id: string; value: string; price_modifier: number; sort_order: number }
interface Attr { id: string; code: string; label: string; sort_order: number; product_attribute_values: AttrValue[] }

interface Props {
  product: { id: string; title: string; description: string | null; base_price: number; config: Record<string, unknown> }
  variants: Array<{ id: string; label: string; base_price: number }>
  fulfilmentOptions: Array<{ id: string; code: string; label: string; lead_time: string | null; price_modifier: number }>
  priceTiers: PriceTier[]
  attributes: Attr[]
}

const QTY_OPTIONS = [25, 50, 100, 250, 500, 1000]

export function ConfigurableConfigurator({ product, fulfilmentOptions, priceTiers, attributes }: Props) {
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, AttrValue>>(() => {
    const init: Record<string, AttrValue> = {}
    attributes.forEach((a) => {
      const first = a.product_attribute_values.sort((x, y) => x.sort_order - y.sort_order)[0]
      if (first) init[a.code] = first
    })
    return init
  })
  const [fulfilmentId, setFulfilmentId] = useState(fulfilmentOptions[0]?.id ?? '')
  const [quantity, setQuantity] = useState(QTY_OPTIONS[1])
  const [adding, setAdding] = useState(false)
  const increment = useCartStore((s) => s.increment)
  const router = useRouter()

  const attrValueRows = Object.values(selectedAttrs).map((v) => ({ id: v.id, attribute_id: '', price_modifier: v.price_modifier }))
  const fulfilment = fulfilmentOptions.find((f) => f.id === fulfilmentId)
  const { unitPrice, lineTotal } = resolvePrice({
    productBasePrice: product.base_price,
    fulfilment: fulfilment ?? null,
    selectedAttributeValues: attrValueRows,
    tiers: priceTiers,
    quantity,
  })

  const handleAddToCart = async () => {
    setAdding(true)
    try {
      const attrsMap: Record<string, string> = {}
      Object.entries(selectedAttrs).forEach(([code, v]) => { attrsMap[code] = v.value })
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          fulfilmentId: fulfilmentId || null,
          selectedAttrs: attrsMap,
          quantity,
          sessionId: getSessionId(),
        }),
      })
      increment()
      router.push('/cart')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold text-[#15356B] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>{product.title}</h1>
        <p className="text-[#8a96a8] mb-8">{product.description}</p>

        {/* Attributes */}
        {attributes.sort((a, b) => a.sort_order - b.sort_order).map((attr) => (
          <div key={attr.id} className="mb-6">
            <p className="text-sm font-semibold text-[#15356B] mb-3">{attr.label}</p>
            <div className="flex flex-wrap gap-2">
              {attr.product_attribute_values.sort((a, b) => a.sort_order - b.sort_order).map((val) => (
                <button
                  key={val.id}
                  onClick={() => setSelectedAttrs((p) => ({ ...p, [attr.code]: val }))}
                  className={`px-5 py-2.5 rounded-2xl text-sm font-medium border transition-all duration-150
                    ${selectedAttrs[attr.code]?.id === val.id
                      ? 'bg-[#15356B] text-white border-[#15356B]'
                      : 'bg-white text-[#15356B] border-[#e8edf5] hover:border-[#c2d3ec]'}`}
                >
                  {val.value}
                  {val.price_modifier > 0 && <span className="ml-1 opacity-70">+{formatGBP(val.price_modifier)}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Quantity */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#15356B] mb-3">Quantity</p>
          <div className="flex flex-wrap gap-2">
            {QTY_OPTIONS.map((q) => (
              <button
                key={q}
                onClick={() => setQuantity(q)}
                className={`px-5 py-2.5 rounded-2xl text-sm font-medium border transition-all duration-150
                  ${quantity === q ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white text-[#15356B] border-[#e8edf5] hover:border-[#c2d3ec]'}`}
              >
                {q.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Fulfilment */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#15356B] mb-3">Collection / delivery</p>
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
      </div>

      {/* Summary */}
      <div>
        <div className="bg-white rounded-3xl shadow-card p-6 sticky top-24">
          <h3 className="font-bold text-[#15356B] mb-4">Order summary</h3>
          <div className="space-y-3 mb-4 text-sm">
            {attributes.map((a) => (
              <div key={a.id} className="flex justify-between">
                <span className="text-[#8a96a8]">{a.label}</span>
                <span className="font-medium text-[#15356B]">{selectedAttrs[a.code]?.value ?? '—'}</span>
              </div>
            ))}
            <div className="flex justify-between">
              <span className="text-[#8a96a8]">Quantity</span>
              <span className="font-medium text-[#15356B]">{quantity.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8a96a8]">Unit price</span>
              <span className="font-medium text-[#15356B]">{formatGBP(unitPrice)}</span>
            </div>
            <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-[#15356B] text-lg">{formatGBP(lineTotal)}</span>
            </div>
          </div>
          <Button className="w-full" onClick={handleAddToCart} loading={adding}>
            <ShoppingBag className="w-4 h-4" /> Add to cart
          </Button>
        </div>
      </div>
    </div>
  )
}
