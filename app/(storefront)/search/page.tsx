import { createAdmin } from '@/lib/supabase/server'
import Link from 'next/link'
import { Search as SearchIcon, ArrowRight } from 'lucide-react'
import { formatGBP } from '@/lib/pricing'
import { Reveal } from '@/components/storefront/Reveal'
import { SearchBox } from '@/components/storefront/SearchBox'

const TYPE_IMG: Record<string, string> = {
  photo_editor: '/samples/canvas.jpg',
  size_matrix: '/samples/photo-prints.jpg',
  configurable: '/samples/leaflets.jpg',
  id_passport: '/samples/passport.jpg',
  document_quote: '/samples/documents.jpg',
}
const SLUG_IMG: Record<string, string> = {
  'us-passport-photo': '/samples/passport-us.jpg',
  'gallery-canvas': '/samples/canvas.jpg',
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const query = (q ?? '').trim()

  let products: Array<{ id: string; slug: string; title: string; description: string | null; base_price: number; product_type: string }> = []
  if (query) {
    const db = createAdmin()
    const { data } = await db
      .from('products')
      .select('id, slug, title, description, base_price, product_type')
      .eq('is_active', true)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(24)
    products = data ?? []
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-extrabold text-[#15356B] tracking-tight mb-2">Search</h1>
      <p className="text-[#8a96a8] mb-6">Find prints, canvas, passport photos and more</p>

      <SearchBox initial={query} />

      {query && (
        <p className="text-sm text-[#8a96a8] mt-6 mb-4">
          {products.length} result{products.length === 1 ? '' : 's'} for <span className="font-semibold text-[#15356B]">&ldquo;{query}&rdquo;</span>
        </p>
      )}

      {query && products.length === 0 && (
        <div className="text-center py-16">
          <SearchIcon className="w-12 h-12 text-[#e8edf5] mx-auto mb-4" />
          <p className="text-[#8a96a8]">No products matched. Try &ldquo;prints&rdquo;, &ldquo;passport&rdquo;, or &ldquo;canvas&rdquo;.</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
        {products.map((p, i) => {
          const img = SLUG_IMG[p.slug] ?? TYPE_IMG[p.product_type] ?? '/samples/photo-prints.jpg'
          return (
            <Reveal key={p.id} variant="up" delay={i * 60}>
              <Link href={`/product/${p.slug}`} className="group block h-full bg-white rounded-2xl overflow-hidden border border-[#e8edf5] hover:shadow-[0_14px_36px_-12px_rgba(21,53,107,0.25)] hover:-translate-y-1 transition-all duration-300">
                <div className="h-40 overflow-hidden">
                  <img src={img} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                <div className="p-4">
                  <h2 className="font-bold text-[#15356B] text-sm mb-1">{p.title}</h2>
                  {p.description && <p className="text-xs text-[#8a96a8] line-clamp-2 mb-2">{p.description}</p>}
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#F2937A] text-sm">from {formatGBP(p.base_price)}</p>
                    <ArrowRight className="w-4 h-4 text-[#15356B] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}
