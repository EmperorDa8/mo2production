import { CheckCircle, Package, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="w-12 h-12 text-green-600" />
      </div>
      <h1 className="text-4xl font-bold text-[#15356B] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
        Order confirmed!
      </h1>
      <p className="text-lg text-[#8a96a8] mb-2">
        {order && <span>Order <strong className="text-[#15356B]">{order}</strong> — </span>}
        we're getting your prints ready.
      </p>
      <p className="text-[#8a96a8] mb-10">
        You'll receive an email confirmation shortly. Your order will be ready to collect in 20 minutes or delivered by tomorrow.
      </p>

      <div className="bg-white rounded-3xl shadow-card p-6 mb-8 text-left">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-[#eef3fa] rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-[#15356B]" />
          </div>
          <h2 className="font-bold text-[#15356B]">What happens next?</h2>
        </div>
        <ol className="space-y-3 text-sm text-[#8a96a8]">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 bg-[#15356B] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
            We've received your order and print files are being prepared.
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 bg-[#15356B] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
            Your prints are sent to production — collect in store or we'll dispatch for delivery.
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 bg-[#15356B] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
            You'll get a notification when they're ready!
          </li>
        </ol>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/account/orders" className="inline-flex items-center gap-2 bg-[#15356B] text-white px-8 py-4 rounded-2xl font-semibold hover:bg-[#0f2549] transition-colors">
          View my orders <ArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/" className="inline-flex items-center gap-2 bg-white text-[#15356B] px-8 py-4 rounded-2xl font-semibold border border-[#e8edf5] hover:bg-[#eef3fa] transition-colors">
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
