import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { User, Package, Heart, ArrowRight } from 'lucide-react'

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-[#eef3fa] rounded-2xl flex items-center justify-center">
          <User className="w-8 h-8 text-[#15356B]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#15356B]">My account</h1>
          <p className="text-[#8a96a8] text-sm">{user.email}</p>
        </div>
      </div>
      <div className="grid gap-4">
        {[
          { href: '/account/orders', icon: Package, label: 'My orders', desc: 'View and track your print orders' },
          { href: '/account/wishlist', icon: Heart, label: 'Wishlist', desc: 'Products you\'ve saved' },
        ].map(({ href, icon: Icon, label, desc }) => (
          <Link key={href} href={href} className="bg-white rounded-3xl shadow-card p-5 flex items-center gap-4 hover:shadow-[0_8px_32px_-8px_rgba(21,53,107,0.14)] hover:-translate-y-0.5 transition-all">
            <div className="w-12 h-12 bg-[#eef3fa] rounded-2xl flex items-center justify-center flex-shrink-0">
              <Icon className="w-6 h-6 text-[#15356B]" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-[#15356B]">{label}</p>
              <p className="text-sm text-[#8a96a8]">{desc}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#8a96a8]" />
          </Link>
        ))}
      </div>
    </div>
  )
}
