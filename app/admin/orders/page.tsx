import { createAdmin } from '@/lib/supabase/server'
import { formatGBP } from '@/lib/pricing'
import { Badge } from '@/components/ui/badge'
import { Download, Package } from 'lucide-react'

const STATUS_COLORS: Record<string, 'coral' | 'green' | 'amber' | 'gray' | 'blue'> = {
  pending_payment: 'amber',
  paid:            'blue',
  in_production:   'coral',
  fulfilled:       'green',
  cancelled:       'gray',
}

function fmt(d: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

export default async function OrdersPage() {
  const db = createAdmin()
  const { data: orders } = await db
    .from('orders')
    .select(`*, order_items(*, print_file_path)`)
    .neq('status', 'cart')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>All orders</h1>

      <div className="space-y-4">
        {(orders ?? []).map((order) => (
          <div key={order.id} className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
            {/* Order header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-[#15356B]/20 rounded-xl flex items-center justify-center">
                  <Package className="w-4 h-4 text-[#15356B]" />
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-white">{order.order_number}</p>
                  <p className="text-xs text-white/40">{order.email ?? 'Guest'} — {fmt(order.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={STATUS_COLORS[order.status] ?? 'gray'}>
                  {order.status.replace(/_/g, ' ')}
                </Badge>
                <span className="font-bold text-white">{formatGBP(order.total)}</span>
              </div>
            </div>

            {/* Order items */}
            <div className="px-5 py-3 space-y-2">
              {(order.order_items ?? []).map((item: {
                id: string
                product_title: string
                variant_label: string | null
                quantity: number
                unit_price: number
                line_total: number
                print_file_path: string | null
                print_job_ref: string | null
              }) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-white/80">{item.product_title}</span>
                    {item.variant_label && <span className="text-white/40 ml-2">— {item.variant_label}</span>}
                    <span className="text-white/40 ml-2">× {item.quantity}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white/60">{formatGBP(item.line_total)}</span>
                    {item.print_file_path && (
                      <a href={`/api/admin/download?item=${item.id}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-[#7ea6e0] hover:text-[#F2937A] transition-colors">
                        <Download className="w-3 h-3" /> Print file
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Status update */}
            <div className="px-5 pb-4 flex gap-2">
              {['paid', 'in_production', 'fulfilled'].map((s) => (
                <form key={s} action={`/api/admin/orders/${order.id}/status`} method="POST">
                  <input type="hidden" name="status" value={s} />
                  <button
                    type="submit"
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                      order.status === s
                        ? 'bg-[#15356B] text-white border-[#15356B]'
                        : 'border-white/10 text-white/40 hover:text-white hover:border-white/30'
                    }`}
                  >
                    {s.replace(/_/g, ' ')}
                  </button>
                </form>
              ))}
            </div>
          </div>
        ))}
        {!orders?.length && (
          <div className="text-center py-20 text-white/40">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No orders yet. Complete a checkout to see orders here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
