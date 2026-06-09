import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Package, FileText, Sparkles, ArrowLeft } from 'lucide-react'
import { getAdminUser } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser()
  if (!admin) redirect('/account/login?next=/admin')

  return (
    <div className="min-h-screen bg-[#15356B] flex">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-[#15356B] border-r border-white/10 p-4 flex flex-col">
        <div className="flex items-center gap-2 px-3 py-3 mb-6">
          <div className="w-7 h-7 bg-[#15356B] rounded-lg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-sm" style={{ fontFamily: 'Poppins, sans-serif' }}>Mo2Production Admin</span>
        </div>
        <nav className="flex-1 space-y-1">
          {[
            { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
            { href: '/admin/orders', icon: Package, label: 'Orders' },
            { href: '/admin/quotes', icon: FileText, label: 'Quote queue' },
          ].map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium">
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="flex items-center gap-2 px-3 py-2 text-white/40 hover:text-white/60 transition-colors text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to store
        </Link>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {/* Demo banner */}
        <div className="bg-amber-500/20 border-b border-amber-500/20 text-amber-300 text-xs text-center py-2 px-4">📊 Demo mode — data is seeded. Use <strong>4242 4242 4242 4242</strong> for test payments.
        </div>
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
