import { createAdmin } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatGBP } from '@/lib/pricing'
import { Reveal } from '@/components/storefront/Reveal'

const TYPE_IMG: Record<string, string> = {
  photo_editor: '/samples/canvas.jpg',
  size_matrix: '/samples/photo-prints.jpg',
  configurable: '/samples/leaflets.jpg',
  id_passport: '/samples/passport.jpg',
  document_quote: '/samples/documents.jpg',
}
// per-slug overrides for nicer specificity
const SLUG_IMG: Record<string, string> = {
  'us-passport-photo': '/samples/passport-us.jpg',
  'leaflets-flyers': '/samples/leaflets.jpg',
  'gallery-canvas': '/samples/canvas.jpg',
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const db = createAdmin()

  const { data: category } = await db.from('categories').select('*').eq('slug', slug).single()
  if (!category) notFound()

  const { data: products } = await db
    .from('products')
    .select('id, slug, title, description, base_price, product_type, hero_image_url')
    .eq('category_id', category.id)
    .eq('is_active', true)
    .order('created_at')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-[#8a96a8] mb-6 animate-fade-in">
        <Link href="/" className="hover:text-[#15356B]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#15356B] font-semibold">{category.name}</span>
      </nav>

      <div className="animate-fade-up">
        <h1 className="text-4xl font-extrabold text-[#15356B] mb-3 tracking-tight">{category.name}</h1>
        <p className="text-[#8a96a8] mb-10">Choose from our range of {category.name.toLowerCase()} products</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {(products ?? []).map((p, i) => {
          const img = SLUG_IMG[p.slug] ?? TYPE_IMG[p.product_type] ?? '/samples/photo-prints.jpg'
          return (
            <Reveal key={p.id} variant="up" delay={i * 80}>
              <Link
                href={`/product/${p.slug}`}
                className="group block h-full bg-white rounded-2xl overflow-hidden border border-[#e8edf5] hover:shadow-[0_14px_36px_-12px_rgba(21,53,107,0.25)] hover:-translate-y-1.5 transition-all duration-300"
              >
                <div className="shine h-44 overflow-hidden">
                  <img src={img} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                <div className="p-5">
                  <h2 className="font-bold text-[#15356B] text-lg mb-1">{p.title}</h2>
                  {p.description && <p className="text-sm text-[#8a96a8] mb-3 line-clamp-2">{p.description}</p>}
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#F2937A]">from {formatGBP(p.base_price)}</p>
                    <span className="text-xs font-semibold text-[#15356B] flex items-center gap-1 group-hover:gap-2 transition-all">
                      Configure <ArrowRight className="w-3 h-3" />
                    </span>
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
