'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'

export function WishlistButton({ productId, className = '' }: { productId: string; className?: string }) {
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/wishlist')
      .then((r) => r.json())
      .then((d) => { if (d.authed && d.items?.includes(productId)) setSaved(true) })
      .catch(() => {})
  }, [productId])

  const toggle = async () => {
    setLoading(true)
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })
    if (res.status === 401) { router.push('/account/login'); return }
    const data = await res.json()
    setSaved(data.saved)
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border font-semibold text-sm transition-all duration-150 active:scale-95 ${
        saved
          ? 'bg-[#FCEAE3] border-[#F2937A] text-[#F2937A]'
          : 'bg-white border-[#e8edf5] text-[#15356B] hover:border-[#F2937A]'
      } ${className}`}
    >
      <Heart className={`w-4 h-4 ${saved ? 'fill-[#F2937A]' : ''}`} />
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
