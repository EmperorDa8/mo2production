'use client'
import { useState, useRef, useCallback } from 'react'
import { Upload, RotateCw, ZoomIn, ZoomOut, ShoppingBag, X, Truck, Clock, AlertTriangle } from 'lucide-react'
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

const SAMPLE_PHOTOS = [
  '/samples/photo1.jpg',
  '/samples/photo2.jpg',
  '/samples/photo3.jpg',
]

export function PhotoEditorConfigurator({ product, variants, fulfilmentOptions, priceTiers }: Props) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [selectedVariant, setSelectedVariant] = useState(variants[0]?.id ?? '')
  const [fulfilmentId, setFulfilmentId] = useState(fulfilmentOptions[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [uploading, setUploading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [printJobId, setPrintJobId] = useState<string | null>(null)
  const [dpiWarning, setDpiWarning] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const increment = useCartStore((s) => s.increment)
  const router = useRouter()

  const variant = variants.find((v) => v.id === selectedVariant)
  const fulfilment = fulfilmentOptions.find((f) => f.id === fulfilmentId)
  const { unitPrice, lineTotal } = resolvePrice({
    productBasePrice: product.base_price,
    variant: variant ?? null,
    fulfilment: fulfilment ?? null,
    tiers: priceTiers,
    quantity,
  })

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    setImageUrl(URL.createObjectURL(file))
    setImageFile(file)
    setUploading(true)
    setPrintJobId(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('productId', product.id)
      fd.append('sessionId', getSessionId())
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.id) {
        setPrintJobId(data.id)
        setDpiWarning(data.dpiWarning ?? false)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setUploading(false)
    }
  }, [product.id])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleAddToCart = async () => {
    if (!printJobId) return
    setAdding(true)
    try {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant,
          fulfilmentId: fulfilmentId || null,
          printJobId,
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
        <p className="text-[#8a96a8] mb-6">{product.description}</p>

        {/* Upload area */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => !imageUrl && fileRef.current?.click()}
          className={`relative rounded-3xl border-2 border-dashed transition-all duration-200 mb-6 overflow-hidden
            ${imageUrl ? 'border-transparent' : 'border-[#e8edf5] hover:border-[#15356B]/40 cursor-pointer hover:bg-[#f4f7fb]'}`}
          style={{ minHeight: 300 }}
        >
          {imageUrl ? (
            <div className="relative">
              <img src={imageUrl} alt="Your photo" className="w-full object-cover rounded-3xl" style={{ maxHeight: 400 }} />
              <button
                onClick={(e) => { e.stopPropagation(); setImageUrl(null); setImageFile(null); setPrintJobId(null) }}
                className="absolute top-3 right-3 bg-white/90 rounded-full p-1.5 hover:bg-white shadow"
              >
                <X className="w-4 h-4" />
              </button>
              {uploading && (
                <div className="absolute inset-0 bg-white/70 rounded-3xl flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-[#15356B] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-[#8a96a8]">Processing your photo...</p>
                  </div>
                </div>
              )}
              {dpiWarning && (
                <div className="absolute bottom-3 left-3 right-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">This image may print at lower quality at the selected size. Consider choosing a smaller size.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-16 text-center">
              <div className="w-16 h-16 bg-[#eef3fa] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-7 h-7 text-[#15356B]" />
              </div>
              <p className="font-semibold text-[#15356B] mb-1">Drop your photo here</p>
              <p className="text-sm text-[#8a96a8] mb-4">or click to browse — JPG, PNG up to 20MB</p>
              <div className="text-xs text-[#8a96a8]">Or try a sample:</div>
              <div className="flex gap-2 justify-center mt-2">
                {SAMPLE_PHOTOS.map((url, i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); fetch(url).then(r => r.blob()).then(b => handleFile(new File([b], `sample-${i}.jpg`, { type: 'image/jpeg' }))) }}
                    className="w-14 h-14 rounded-xl overflow-hidden border-2 border-[#e8edf5] hover:border-[#15356B] transition-colors"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </div>

        {/* Size selector */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#15356B] mb-3">Choose size</p>
          <div className="grid grid-cols-3 gap-3">
            {variants.sort((a, b) => a.sort_order - b.sort_order).map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(v.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-150
                  ${selectedVariant === v.id ? 'bg-[#eef3fa] border-[#15356B] shadow-[0_0_0_3px_rgba(228,0,43,0.1)]' : 'bg-white border-[#e8edf5] hover:border-[#c2d3ec]'}`}
              >
                <p className="font-bold text-[#15356B] text-sm">{v.label}</p>
                <p className="text-xs text-[#8a96a8]">{v.width_mm}×{v.height_mm}mm</p>
                <p className="text-sm font-semibold text-[#15356B] mt-1">{formatGBP(v.base_price)}</p>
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
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96a8]">Size</span>
              <span className="font-medium text-[#15356B]">{variant?.label ?? '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96a8]">Unit price</span>
              <span className="font-medium text-[#15356B]">{formatGBP(unitPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#8a96a8]">Quantity</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-7 h-7 rounded-lg bg-[#eef3fa] flex items-center justify-center"><ZoomOut className="w-3 h-3" /></button>
                <span className="font-bold w-6 text-center">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-7 h-7 rounded-lg bg-[#15356B] text-white flex items-center justify-center"><ZoomIn className="w-3 h-3" /></button>
              </div>
            </div>
            <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-[#15356B] text-lg">{formatGBP(lineTotal)}</span>
            </div>
          </div>
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={!printJobId || uploading}
            loading={adding}
          >
            <ShoppingBag className="w-4 h-4" />
            {uploading ? 'Processing...' : !imageUrl ? 'Upload a photo first' : !printJobId ? 'Processing...' : 'Add to cart'}
          </Button>
          {printJobId && <p className="text-xs text-green-600 text-center mt-2">✓ Photo ready for print</p>}
        </div>
      </div>
    </div>
  )
}
