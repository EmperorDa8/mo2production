import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatGBP } from '@/lib/pricing'
import Link from 'next/link'
import { Package, ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const STATUS_COLORS: Record<string, 'coral' | 'green' | 'amber' | 'gray' | 'blue'> = {
  pending_payment: 'amber',
  paid: 'blue',
  in_production: 'coral',
  fulfilled: 'green',
  cancelled: 'gray',
}

function fmt(d: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d))
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const { data: orders } = await supabase
    .from('orders')
    .select(`*, order_items(product_title, variant_label, quantity, line_total)`)
    .eq('user_id', user.id)
    .neq('status', 'cart')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#8a96a8] hover:text-[#15356B] mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to shop
      </Link>
      <h1 className="text-3xl font-bold text-[#15356B] mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>My orders</h1>

      {(orders ?? []).length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-12 h-12 text-[#e8edf5] mx-auto mb-4" />
          <p className="text-[#8a96a8]">No orders yet. <Link href="/" className="text-[#15356B] hover:underline">Start shopping</Link></p>
        </div>
      ) : (
        <div className="space-y-4">
          {(orders ?? []).map((order) => (
            <div key={order.id} className="bg-white rounded-3xl shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#e8edf5]">
                <div>
                  <p className="font-mono text-sm font-bold text-[#15356B]">{order.order_number}</p>
                  <p className="text-xs text-[#8a96a8]">{fmt(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_COLORS[order.status] ?? 'gray'}>{order.status.replace(/_/g, ' ')}</Badge>
                  <span className="font-bold text-[#15356B]">{formatGBP(order.total)}</span>
                </div>
              </div>
              <div className="px-5 py-3 space-y-1">
                {(order.order_items ?? []).map((item: { product_title: string; variant_label: string | null; quantity: number; line_total: number }, i: number) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-[#8a96a8]">{item.product_title}{item.variant_label ? ` — ${item.variant_label}` : ''} × {item.quantity}</span>
                    <span className="font-medium text-[#15356B]">{formatGBP(item.line_total)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
