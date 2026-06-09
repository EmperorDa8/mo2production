'use client'
import { useState, useRef, useCallback } from 'react'
import { Upload, File as FileIcon, X, ShoppingBag, ChevronDown } from 'lucide-react'
import { priceDocumentJob, formatGBP } from '@/lib/pricing'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { getSessionId } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import type { DocFile, DocRates } from '@/lib/pricing'

interface Props {
  product: { id: string; title: string; description: string | null; base_price: number; config: Record<string, unknown> }
  variants: unknown[]
  fulfilmentOptions: Array<{ id: string; code: string; label: string; price_modifier: number }>
  priceTiers: unknown[]
}

interface FileConfig extends Omit<DocFile, 'pages'> { id: string; name: string; pages: number }

export function DocumentQuoteConfigurator({ product, fulfilmentOptions }: Props) {
  const [files, setFiles] = useState<FileConfig[]>([])
  const [adding, setAdding] = useState(false)
  const [fulfilmentId, setFulfilmentId] = useState(fulfilmentOptions[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [reference, setReference] = useState('')
  const [copyrightOk, setCopyrightOk] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const increment = useCartStore((s) => s.increment)
  const router = useRouter()

  const rates: DocRates = (product.config as Record<string, DocRates>).doc ?? {
    perPage: { A4: 10, A3: 20 },
    colourMultiplier: 2,
    binding: { wire: 250 },
    stapling: { left_corner: 0 },
  }

  const docFiles: DocFile[] = files.map((f) => ({
    pages: f.pages,
    print_size: f.print_size,
    colour: f.colour,
    double_sided: f.double_sided,
    binding: f.binding,
    stapling: f.stapling,
  }))

  const total = priceDocumentJob(docFiles, rates)
  const fulfilment = fulfilmentOptions.find((f) => f.id === fulfilmentId)

  const handleFiles = useCallback((newFiles: FileList) => {
    Array.from(newFiles).forEach((file) => {
      setFiles((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          name: file.name,
          pages: 10, // default; user adjusts
          print_size: 'A4',
          colour: false,
          double_sided: false,
          binding: 'none',
          stapling: 'none',
        },
      ])
    })
  }, [])

  const updateFile = (id: string, patch: Partial<FileConfig>) =>
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id))

  const handleSubmit = async () => {
    if (files.length === 0 || !copyrightOk) return
    setAdding(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          fulfilmentId: fulfilmentId || null,
          quantity: 1,
          selectedAttrs: { type: 'document', files: String(files.length) },
          reference: reference || null,
          message: message || null,
          docFiles: files.map((f) => ({
            name: f.name,
            pages: f.pages,
            print_size: f.print_size,
            colour: f.colour,
            double_sided: f.double_sided,
            binding: f.binding,
            stapling: f.stapling,
          })),
          sessionId: getSessionId(),
        }),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error ?? 'Could not add to cart'); return }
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

        {/* Drop zone */}
        <div
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          className="rounded-3xl border-2 border-dashed border-[#e8edf5] hover:border-[#15356B]/40 cursor-pointer hover:bg-[#f4f7fb] transition-all duration-200 p-10 text-center mb-6"
        >
          <div className="w-16 h-16 bg-[#eef3fa] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Upload className="w-7 h-7 text-[#15356B]" />
          </div>
          <p className="font-semibold text-[#15356B] mb-1">Drop your documents here</p>
          <p className="text-sm text-[#8a96a8]">PDF, Word, PowerPoint — up to 100MB per file</p>
          <input ref={fileRef} type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx" className="hidden" onChange={(e) => { if (e.target.files) handleFiles(e.target.files) }} />
        </div>

        {/* File configs */}
        {files.map((file) => {
          const fileDoc: DocFile = { pages: file.pages, print_size: file.print_size, colour: file.colour, double_sided: file.double_sided, binding: file.binding, stapling: file.stapling }
          const fileTotal = priceDocumentJob([fileDoc], rates)
          return (
            <div key={file.id} className="bg-white rounded-3xl shadow-card p-5 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#eef3fa] rounded-xl flex items-center justify-center">
                    <FileIcon className="w-5 h-5 text-[#15356B]" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#15356B] truncate max-w-[200px]">{file.name}</p>
                    <p className="text-xs text-[#8a96a8]">{formatGBP(fileTotal)}</p>
                  </div>
                </div>
                <button onClick={() => removeFile(file.id)} className="p-1.5 hover:bg-[#eef3fa] rounded-lg"><X className="w-4 h-4 text-[#8a96a8]" /></button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                {/* Pages */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Pages</label>
                  <input
                    type="number"
                    min={1}
                    value={file.pages}
                    onChange={(e) => updateFile(file.id, { pages: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-[#e8edf5] rounded-xl text-sm focus:outline-none focus:border-[#15356B]"
                  />
                </div>
                {/* Size */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Print size</label>
                  <div className="flex gap-2">
                    {['A4', 'A3'].map((s) => (
                      <button key={s} onClick={() => updateFile(file.id, { print_size: s as 'A4' | 'A3' })}
                        className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.print_size === s ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5] hover:border-[#c2d3ec]'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Colour */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Print type</label>
                  <div className="flex gap-2">
                    <button onClick={() => updateFile(file.id, { colour: false })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${!file.colour ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      B&W
                    </button>
                    <button onClick={() => updateFile(file.id, { colour: true })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.colour ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      Colour ×2
                    </button>
                  </div>
                </div>
                {/* Sides */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Sides</label>
                  <div className="flex gap-2">
                    <button onClick={() => updateFile(file.id, { double_sided: false })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${!file.double_sided ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      Single
                    </button>
                    <button onClick={() => updateFile(file.id, { double_sided: true })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.double_sided ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      Double
                    </button>
                  </div>
                </div>
                {/* Binding */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Binding</label>
                  <div className="flex gap-2">
                    <button onClick={() => updateFile(file.id, { binding: 'none' })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.binding === 'none' ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      None
                    </button>
                    <button onClick={() => updateFile(file.id, { binding: 'wire' })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.binding === 'wire' ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      Wire +£2.50
                    </button>
                  </div>
                </div>
                {/* Stapling */}
                <div>
                  <label className="text-xs text-[#8a96a8] mb-1 block">Stapling</label>
                  <div className="flex gap-2">
                    <button onClick={() => updateFile(file.id, { stapling: 'none' })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.stapling === 'none' ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      None
                    </button>
                    <button onClick={() => updateFile(file.id, { stapling: 'left_corner' })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-colors ${file.stapling === 'left_corner' ? 'bg-[#15356B] text-white border-[#15356B]' : 'bg-white border-[#e8edf5]'}`}>
                      Corner
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Notes */}
        <div className="bg-white rounded-3xl shadow-card p-5 mb-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#8a96a8] mb-1 block">Reference (optional)</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. Student name, thesis title"
                className="w-full px-3 py-2 border border-[#e8edf5] rounded-xl text-sm focus:outline-none focus:border-[#15356B]"
              />
            </div>
            <div>
              <label className="text-xs text-[#8a96a8] mb-1 block">Message (optional)</label>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any special requirements"
                className="w-full px-3 py-2 border border-[#e8edf5] rounded-xl text-sm focus:outline-none focus:border-[#15356B]"
              />
            </div>
          </div>
        </div>

        {/* Copyright */}
        <label className="flex items-center gap-3 cursor-pointer mb-6">
          <input type="checkbox" checked={copyrightOk} onChange={(e) => setCopyrightOk(e.target.checked)} className="w-4 h-4 accent-[#15356B]" />
          <span className="text-sm text-[#8a96a8]">I confirm I have the right to print these documents and they do not infringe copyright.</span>
        </label>
      </div>

      {/* Summary */}
      <div>
        <div className="bg-white rounded-3xl shadow-card p-6 sticky top-24">
          <h3 className="font-bold text-[#15356B] mb-4">Instant quote</h3>
          {files.length === 0 ? (
            <p className="text-sm text-[#8a96a8] text-center py-6">Upload files to see your price</p>
          ) : (
            <div className="space-y-2 mb-4 text-sm">
              {files.map((file) => {
                const fd: DocFile = { pages: file.pages, print_size: file.print_size, colour: file.colour, double_sided: file.double_sided, binding: file.binding, stapling: file.stapling }
                return (
                  <div key={file.id} className="flex justify-between">
                    <span className="text-[#8a96a8] truncate max-w-[140px]">{file.name}</span>
                    <span className="font-medium text-[#15356B]">{formatGBP(priceDocumentJob([fd], rates))}</span>
                  </div>
                )
              })}
              {fulfilment && fulfilment.price_modifier > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#8a96a8]">Delivery</span>
                  <span className="font-medium">+{formatGBP(fulfilment.price_modifier)}</span>
                </div>
              )}
              <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-[#15356B] text-lg">{formatGBP(total + (fulfilment?.price_modifier ?? 0))}</span>
              </div>
            </div>
          )}
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={files.length === 0 || !copyrightOk}
            loading={adding}
          >
            <ShoppingBag className="w-4 h-4" /> Add to cart
          </Button>
          <p className="text-xs text-[#8a96a8] text-center mt-3">Instant auto-price — no waiting for a quote</p>
        </div>
      </div>
    </div>
  )
}
