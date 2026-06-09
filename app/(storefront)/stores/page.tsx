import { MapPin, Clock, Phone } from 'lucide-react'
import { Reveal } from '@/components/storefront/Reveal'

const STORES = [
  { name: 'Mo2Production London — Oxford Street', addr: '215 Oxford St, London W1D 2LF', phone: '020 7946 0815', hours: 'Mon–Sat 9–7, Sun 11–5', collect: '20 min' },
  { name: 'Mo2Production Manchester — Arndale', addr: 'Unit 42, Manchester Arndale, M4 3AQ', phone: '0161 234 0912', hours: 'Mon–Sat 9–6, Sun 11–5', collect: '20 min' },
  { name: 'Mo2Production Birmingham — Bullring', addr: 'Upper Mall, Bullring, Birmingham B5 4BU', phone: '0121 632 0488', hours: 'Mon–Sat 9–7, Sun 11–5', collect: '20 min' },
  { name: 'Mo2Production Leeds — Trinity', addr: '27 Albion St, Trinity Leeds, LS1 5AY', phone: '0113 245 1177', hours: 'Mon–Sat 9–6, Sun 11–5', collect: '1 hour' },
  { name: 'Mo2Production Glasgow — Buchanan', addr: '220 Buchanan St, Glasgow G1 2GF', phone: '0141 332 0765', hours: 'Mon–Sat 9–6, Sun 12–5', collect: '20 min' },
  { name: 'Mo2Production Bristol — Cabot Circus', addr: 'Unit 18, Cabot Circus, Bristol BS1 3BX', phone: '0117 922 0341', hours: 'Mon–Sat 9–6, Sun 11–5', collect: '1 hour' },
]

export default function StoresPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="animate-fade-up">
        <h1 className="text-3xl font-extrabold text-[#15356B] tracking-tight mb-2">Store finder</h1>
        <p className="text-[#8a96a8] mb-8">Order online and collect in store — most prints ready in 20 minutes.</p>
      </div>

      {/* Mock map banner */}
      <div className="rounded-2xl overflow-hidden border border-[#e8edf5] mb-8 h-44 bg-[#eef3fa] relative animate-fade-up">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, #c2d3ec 0, transparent 30%), radial-gradient(circle at 70% 60%, #dbe6f5 0, transparent 35%), linear-gradient(135deg, #eef3fa, #f4f7fb)' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-full shadow-sm">
            <MapPin className="w-4 h-4 text-[#F2937A]" />
            <span className="text-sm font-semibold text-[#15356B]">6 stores near you</span>
          </div>
        </div>
        {/* scattered pins */}
        {[['20%','35%'],['55%','55%'],['72%','30%'],['38%','65%'],['82%','62%'],['48%','25%']].map(([l,t],i)=>(
          <MapPin key={i} className="w-6 h-6 text-[#F2937A] absolute drop-shadow" style={{ left: l, top: t }} fill="#F2937A" />
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {STORES.map((s, i) => (
          <Reveal key={s.name} variant="up" delay={i * 70}>
            <div className="bg-white rounded-2xl border border-[#e8edf5] p-5 hover:shadow-[0_12px_32px_-12px_rgba(21,53,107,0.18)] hover:-translate-y-1 transition-all duration-300 h-full">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h2 className="font-bold text-[#15356B]">{s.name}</h2>
                <span className="flex-shrink-0 text-[11px] font-bold bg-[#FCEAE3] text-[#F2937A] px-2 py-0.5 rounded-full">Collect {s.collect}</span>
              </div>
              <div className="space-y-2 text-sm text-[#5a6b85]">
                <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-[#8a96a8] mt-0.5 flex-shrink-0" /> {s.addr}</p>
                <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#8a96a8] flex-shrink-0" /> {s.hours}</p>
                <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#8a96a8] flex-shrink-0" /> {s.phone}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
