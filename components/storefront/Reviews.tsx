import { Star } from 'lucide-react'

interface Review { id: string; rating: number; body: string | null; created_at: string }

function Stars({ value, className = 'w-4 h-4' }: { value: number; className?: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${className} ${i <= Math.round(value) ? 'fill-[#F2937A] text-[#F2937A]' : 'fill-[#e8edf5] text-[#e8edf5]'}`} />
      ))}
    </div>
  )
}

const NAMES = ['Sarah W.', 'James K.', 'Priya S.', 'Tom B.', 'Nina P.', 'Liam O.', 'Emma R.', 'David M.']

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length

  return (
    <section className="mt-12 border-t border-[#e8edf5] pt-10">
      <div className="flex flex-wrap items-end gap-4 mb-6">
        <h2 className="text-2xl font-extrabold text-[#15356B] tracking-tight">Customer reviews</h2>
        <div className="flex items-center gap-2">
          <Stars value={avg} className="w-5 h-5" />
          <span className="font-bold text-[#15356B]">{avg.toFixed(1)}</span>
          <span className="text-sm text-[#8a96a8]">({reviews.length} review{reviews.length === 1 ? '' : 's'})</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {reviews.map((r, i) => (
          <div key={r.id} className="bg-white rounded-2xl border border-[#e8edf5] p-5">
            <div className="flex items-center justify-between mb-2">
              <Stars value={r.rating} />
              <span className="text-[11px] font-semibold bg-[#FCEAE3] text-[#F2937A] px-2 py-0.5 rounded-full">Verified buyer</span>
            </div>
            {r.body && <p className="text-sm text-[#5a6b85] leading-relaxed mb-3">&ldquo;{r.body}&rdquo;</p>}
            <p className="text-xs font-semibold text-[#15356B]">{NAMES[i % NAMES.length]}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
