'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search as SearchIcon } from 'lucide-react'

export function SearchBox({ initial = '' }: { initial?: string }) {
  const [q, setQ] = useState(initial)
  const router = useRouter()

  const go = () => {
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8a96a8]" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go()}
          placeholder="Search products…"
          className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#e8edf5] bg-white text-[#15356B] placeholder:text-[#8a96a8] focus:outline-none focus:ring-2 focus:ring-[#15356B]/20 focus:border-[#15356B] transition-all"
        />
      </div>
      <button onClick={go} className="bg-[#15356B] text-white px-6 rounded-xl font-semibold hover:bg-[#0f2549] transition-colors">
        Search
      </button>
    </div>
  )
}
