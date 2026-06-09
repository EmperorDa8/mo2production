import { createAdmin } from '@/lib/supabase/server'
import { formatGBP } from '@/lib/pricing'
import { FileText } from 'lucide-react'

function fmt(d: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d))
}

export default async function QuotesPage() {
  const db = createAdmin()
  const { data: quotes } = await db
    .from('orders')
    .select(`*, document_job_files(*)`)
    .in('status', ['quote_requested', 'quoted'])
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>Document quote queue</h1>

      {(quotes ?? []).length === 0 ? (
        <div className="text-center py-20 text-white/40">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>No pending quotes. Try the Document Printing product to generate one.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {(quotes ?? []).map((q) => (
            <div key={q.id} className="bg-white/5 rounded-2xl border border-white/10 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-mono text-sm font-bold text-white">{q.order_number}</p>
                  <p className="text-xs text-white/40">{q.email ?? 'Guest'} — {fmt(q.created_at)}</p>
                </div>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full">{q.status.replace(/_/g, ' ')}</span>
              </div>

              {(q.document_job_files ?? []).map((f: {
                id: string
                file_name: string
                pages: number | null
                print_size: string
                colour: boolean
                double_sided: boolean
                binding: string
                stapling: string
              }) => (
                <div key={f.id} className="bg-white/5 rounded-xl p-3 mb-2 text-sm">
                  <p className="font-medium text-white/80">{f.file_name}</p>
                  <p className="text-xs text-white/40 mt-1">
                    {f.pages} pages · {f.print_size} · {f.colour ? 'Colour' : 'B&W'} · {f.double_sided ? 'Double sided' : 'Single sided'}
                    {f.binding !== 'none' && ` · ${f.binding} binding`}
                  </p>
                </div>
              ))}

              {q.message && (
                <p className="text-xs text-white/50 mt-2 italic">"{q.message}"</p>
              )}

              {q.quote_amount ? (
                <p className="text-sm font-bold text-green-400 mt-3">Quoted: {formatGBP(q.quote_amount)} — payment link sent ✓</p>
              ) : (
                <form action={`/api/admin/quotes/${q.id}`} method="POST" className="flex gap-3 mt-4">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-sm">£</span>
                    <input
                      name="amount"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      placeholder="Set price (e.g. 49.99)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-7 pr-3 py-2 text-white text-sm focus:outline-none focus:border-[#7ea6e0]"
                    />
                  </div>
                  <button type="submit" className="bg-[#F2937A] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#e07e64] transition-colors whitespace-nowrap">
                    Set &amp; send link
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
