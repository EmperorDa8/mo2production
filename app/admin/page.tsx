import { createAdmin } from '@/lib/supabase/server'
import { formatGBP } from '@/lib/pricing'
import Link from 'next/link'
import { Package, PoundSterling, Clock, CheckCircle, FileText, ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/components/storefront/Reveal'

const STATUS_COLORS: Record<string, 'coral' | 'green' | 'amber' | 'gray' | 'blue'> = {
  pending_payment: 'amber',
  paid:            'blue',
  in_production:   'coral',
  fulfilled:       'green',
  cancelled:       'gray',
  quote_requested: 'amber',
}

function fmt(d: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

export default async function AdminDashboard() {
  const db = createAdmin()

  const [{ data: orders }, { data: quotes }] = await Promise.all([
    db.from('orders').select('*').neq('status', 'cart').order('created_at', { ascending: false }).limit(20),
    db.from('orders').select('*').eq('status', 'quote_requested').order('created_at', { ascending: false }),
  ])

  const allOrders = orders ?? []
  const paid = allOrders.filter((o) => ['paid', 'in_production', 'fulfilled'].includes(o.status))
  const revenue = paid.reduce((s, o) => s + o.total, 0)
  const pending = allOrders.filter((o) => o.status === 'pending_payment').length

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: PoundSterling, label: 'Revenue', value: formatGBP(revenue), color: 'text-green-400' },
          { icon: Package, label: 'Total orders', value: allOrders.length, color: 'text-blue-400' },
          { icon: Clock, label: 'Pending payment', value: pending, color: 'text-amber-400' },
          { icon: CheckCircle, label: 'Fulfilled', value: allOrders.filter(o => o.status === 'fulfilled').length, color: 'text-green-400' },
        ].map(({ icon: Icon, label, value, color }, i) => (
          <Reveal key={label} variant="up" delay={i * 80} className="bg-white/5 rounded-2xl p-5 border border-white/10 transition-all duration-300 hover:bg-white/10 hover:-translate-y-1">
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <p className="text-white/50 text-xs mb-1">{label}</p>
            <p className="text-white font-bold text-2xl">{value}</p>
          </Reveal>
        ))}
      </div>

      {/* Quote queue */}
      {(quotes ?? []).length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Document quote queue</h2>
            <Link href="/admin/quotes" className="text-xs text-[#F2937A] hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {(quotes ?? []).map((q) => (
              <div key={q.id} className="bg-amber-500/10 border border-amber-500/20 rounded-2xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white text-sm">{q.order_number}</p>
                  <p className="text-xs text-white/50">{q.email} — {fmt(q.created_at)}</p>
                </div>
                <Link href={`/admin/quotes`} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
                  Set price <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs text-[#F2937A] hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <Reveal variant="up" className="block bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/40 uppercase tracking-wide">
                <th className="text-left px-4 py-3">Order</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Customer</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {allOrders.slice(0, 10).map((o, idx) => (
                <tr key={o.id} className={`text-sm ${idx < allOrders.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/5 transition-colors`}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders`} className="font-mono text-xs text-[#7ea6e0] hover:underline">{o.order_number}</Link>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-white/70 text-xs">{o.email ?? 'Guest'}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-white/50 text-xs">{fmt(o.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_COLORS[o.status] ?? 'gray'} className="text-xs">
                      {o.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-white">{formatGBP(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {allOrders.length === 0 && (
            <div className="text-center py-12 text-white/40 text-sm">No orders yet</div>
          )}
        </Reveal>
      </div>
    </div>
  )
}
