import { createClient, createAdmin } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Heart, ArrowLeft, ArrowRight } from 'lucide-react'
import { formatGBP } from '@/lib/pricing'

const TYPE_IMG: Record<string, string> = {
  photo_editor: '/samples/canvas.jpg',
  size_matrix: '/samples/photo-prints.jpg',
  configurable: '/samples/leaflets.jpg',
  id_passport: '/samples/passport.jpg',
  document_quote: '/samples/documents.jpg',
}

export default async function WishlistPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const db = createAdmin()
  const { data: items } = await db
    .from('wishlist_items')
    .select('product_id, products(id, slug, title, description, base_price, product_type)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const products = (items ?? [])
    .flatMap((i) => (Array.isArray(i.products) ? i.products : i.products ? [i.products] : []))
    .filter(Boolean) as unknown as Array<{
    id: string; slug: string; title: string; description: string | null; base_price: number; product_type: string
  }>

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/account" className="inline-flex items-center gap-2 text-sm text-[#8a96a8] hover:text-[#15356B] mb-6">
        <ArrowLeft className="w-4 h-4" /> My account
      </Link>
      <h1 className="text-3xl font-extrabold text-[#15356B] tracking-tight mb-8">My wishlist</h1>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-12 h-12 text-[#e8edf5] mx-auto mb-4" />
          <p className="text-[#8a96a8] mb-4">Nothing saved yet. Tap the heart on any product to save it here.</p>
          <Link href="/" className="inline-flex items-center gap-2 bg-[#15356B] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0f2549] transition-colors">
            Browse products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} className="group block bg-white rounded-2xl overflow-hidden border border-[#e8edf5] hover:shadow-[0_14px_36px_-12px_rgba(21,53,107,0.22)] hover:-translate-y-1 transition-all duration-300">
              <div className="h-40 overflow-hidden relative">
                <img src={TYPE_IMG[p.product_type] ?? '/samples/photo-prints.jpg'} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow">
                  <Heart className="w-4 h-4 text-[#F2937A] fill-[#F2937A]" />
                </div>
              </div>
              <div className="p-4">
                <h2 className="font-bold text-[#15356B] text-sm mb-1">{p.title}</h2>
                <p className="font-bold text-[#F2937A] text-sm">from {formatGBP(p.base_price)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
