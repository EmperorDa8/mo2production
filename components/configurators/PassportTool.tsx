'use client'
import { useState, useRef, useCallback } from 'react'
import { Upload, CheckCircle, XCircle, AlertTriangle, ShoppingBag, X, Scan } from 'lucide-react'
import { formatGBP } from '@/lib/pricing'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { getSessionId } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface Props {
  product: { id: string; title: string; description: string | null; base_price: number; config: Record<string, unknown> }
  variants: Array<{ id: string; label: string; base_price: number }>
  fulfilmentOptions: Array<{ id: string; code: string; label: string; price_modifier: number }>
  priceTiers: unknown[]
}

interface ComplianceResult {
  printJobId: string
  faceDetected: boolean
  backgroundOk: boolean
  complianceScore: number
  passed: boolean
  issues: string[]
}

const SAMPLE_FACES = [
  '/samples/face1.jpg',
  '/samples/face2.jpg',
]

export function PassportConfigurator({ product, fulfilmentOptions }: Props) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<ComplianceResult | null>(null)
  const [outputType, setOutputType] = useState<'printed' | 'digital' | 'both'>('printed')
  const [adding, setAdding] = useState(false)
  const [fulfilmentId, setFulfilmentId] = useState(fulfilmentOptions[0]?.id ?? '')
  const fileRef = useRef<HTMLInputElement>(null)
  const increment = useCartStore((s) => s.increment)
  const router = useRouter()

  const countryCode = (product.config as Record<string, string>).country_code ?? 'GB'

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    setImageUrl(URL.createObjectURL(file))
    setResult(null)
    setChecking(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('productId', product.id)
      fd.append('sessionId', getSessionId())
      fd.append('passportCheck', 'true')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      // Simulate compliance check result (real AI check in /api/ai/compliance)
      const checkRes = await fetch('/api/ai/compliance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ printJobId: data.id, countryCode }),
      })
      const check = await checkRes.json()
      setResult({ printJobId: data.id, ...check })
    } catch (e) {
      console.error(e)
    } finally {
      setChecking(false)
    }
  }, [product.id, countryCode])

  const handleAddToCart = async () => {
    if (!result?.passed) return
    setAdding(true)
    try {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          fulfilmentId: fulfilmentId || null,
          printJobId: result.printJobId,
          quantity: 1,
          selectedAttrs: { output_type: outputType },
          sessionId: getSessionId(),
        }),
      })
      increment()
      router.push('/cart')
    } finally {
      setAdding(false)
    }
  }

  const scoreColor = (score: number) =>
    score >= 0.8 ? 'text-green-600' : score >= 0.5 ? 'text-amber-600' : 'text-red-600'

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold text-[#15356B] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>{product.title}</h1>
        <p className="text-[#8a96a8] mb-6">{product.description}</p>

        {/* AI badge */}
        <div className="flex items-center gap-3 bg-[#eef3fa] border border-[#c2d3ec] rounded-2xl px-5 py-3 mb-6">
          <Scan className="w-5 h-5 text-[#15356B] flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm text-[#15356B]">AI Compliance Check</p>
            <p className="text-xs text-[#8a96a8]">We check face size, background, expression & biometric compliance before you pay.</p>
          </div>
        </div>

        {/* Upload */}
        <div
          onClick={() => !imageUrl && fileRef.current?.click()}
          className={`relative rounded-3xl border-2 border-dashed transition-all duration-200 mb-6 overflow-hidden
            ${imageUrl ? 'border-transparent' : 'border-[#e8edf5] hover:border-[#15356B]/40 cursor-pointer hover:bg-[#f4f7fb]'}`}
        >
          {imageUrl ? (
            <div className="relative flex items-start gap-6 p-4">
              <div className="w-40 h-48 rounded-2xl overflow-hidden flex-shrink-0 border-4 border-white shadow-card">
                <img src={imageUrl} alt="Passport photo" className="w-full h-full object-cover object-center" />
              </div>
              <div className="flex-1 pt-2">
                {checking && (
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-6 h-6 border-2 border-[#15356B] border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm font-medium text-[#15356B]">Running AI compliance check...</p>
                  </div>
                )}
                {result && (
                  <div className="space-y-3">
                    <div className={`flex items-center gap-2 text-sm font-bold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                      {result.passed ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      {result.passed ? 'Photo passed compliance check!' : 'Photo did not pass'}
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        {result.faceDetected ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                        <span>Face detected</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {result.backgroundOk ? <CheckCircle className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                        <span>Plain background</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${scoreColor(result.complianceScore)}`}>
                          {Math.round(result.complianceScore * 100)}% compliance score
                        </span>
                      </div>
                    </div>
                    {result.issues.length > 0 && (
                      <div className="bg-amber-50 rounded-xl p-3 text-xs text-amber-800 space-y-1">
                        {result.issues.map((issue, i) => <p key={i}>• {issue}</p>)}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setImageUrl(null); setResult(null) }}
                className="absolute top-3 right-3 bg-white/90 rounded-full p-1.5 shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-[#eef3fa] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-7 h-7 text-[#15356B]" />
              </div>
              <p className="font-semibold text-[#15356B] mb-1">Upload your passport photo</p>
              <p className="text-sm text-[#8a96a8] mb-4">Our AI will check it meets {countryCode === 'GB' ? 'HMPO biometric' : 'official'} requirements</p>
              <p className="text-xs text-[#8a96a8] mb-3">Or try a sample face:</p>
              <div className="flex gap-3 justify-center">
                {SAMPLE_FACES.map((url, i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); fetch(url).then(r => r.blob()).then(b => handleFile(new File([b], `face-${i}.jpg`, { type: 'image/jpeg' }))) }}
                    className="w-16 h-20 rounded-xl overflow-hidden border-2 border-[#e8edf5] hover:border-[#15356B] transition-colors"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover object-center" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </div>

        {/* Output type (only if passed) */}
        {result?.passed && (
          <div className="mb-6">
            <p className="text-sm font-semibold text-[#15356B] mb-3">How would you like your photo?</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'printed', label: 'Printed sheet', desc: '6 photos on one sheet', icon: '🖨️' },
                { key: 'digital', label: 'Digital code', desc: 'For UK online application', icon: '💻' },
                { key: 'both', label: 'Both', desc: 'Printed + digital code', icon: '✨' },
              ].map(({ key, label, desc, icon }) => (
                <button
                  key={key}
                  onClick={() => setOutputType(key as typeof outputType)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-150
                    ${outputType === key ? 'bg-[#eef3fa] border-[#15356B]' : 'bg-white border-[#e8edf5] hover:border-[#c2d3ec]'}`}
                >
                  <div className="text-xl mb-2">{icon}</div>
                  <p className="font-bold text-[#15356B] text-sm">{label}</p>
                  <p className="text-xs text-[#8a96a8]">{desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <div>
        <div className="bg-white rounded-3xl shadow-card p-6 sticky top-24">
          <h3 className="font-bold text-[#15356B] mb-4">Order summary</h3>
          <div className="space-y-3 mb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8a96a8]">Country</span>
              <span className="font-medium text-[#15356B]">{countryCode}</span>
            </div>
            {result && (
              <div className="flex justify-between">
                <span className="text-[#8a96a8]">Status</span>
                <span className={`font-medium ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {result.passed ? '✓ Passed' : '✗ Failed'}
                </span>
              </div>
            )}
            {result?.passed && (
              <div className="flex justify-between">
                <span className="text-[#8a96a8]">Output</span>
                <span className="font-medium text-[#15356B] capitalize">{outputType}</span>
              </div>
            )}
            <div className="border-t border-[#e8edf5] pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-[#15356B] text-lg">{formatGBP(product.base_price)}</span>
            </div>
          </div>
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={!result?.passed}
            loading={adding}
          >
            <ShoppingBag className="w-4 h-4" />
            {!imageUrl ? 'Upload a photo first' : checking ? 'Checking...' : !result ? 'Check required' : !result.passed ? 'Photo did not pass' : 'Add to cart'}
          </Button>
          {result?.passed && <p className="text-xs text-green-600 text-center mt-2">✓ Compliance verified by AI</p>}
        </div>
      </div>
    </div>
  )
}
