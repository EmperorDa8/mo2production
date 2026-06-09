import { createAdmin } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SizeMatrixConfigurator } from '@/components/configurators/SizeMatrix'
import { PhotoEditorConfigurator } from '@/components/configurators/PhotoEditor'
import { ConfigurableConfigurator } from '@/components/configurators/Configurable'
import { PassportConfigurator } from '@/components/configurators/PassportTool'
import { DocumentQuoteConfigurator } from '@/components/configurators/DocumentQuote'
import { WishlistButton } from '@/components/storefront/WishlistButton'
import { Reviews } from '@/components/storefront/Reviews'

async function getProduct(slug: string) {
  const db = createAdmin()
  const { data } = await db
    .from('products')
    .select(`
      *,
      categories(name, slug),
      product_variants(*),
      product_attributes(*, product_attribute_values(*))
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()
  return data
}

async function getFulfilmentOptions() {
  const db = createAdmin()
  const { data } = await db.from('fulfilment_options').select('*').order('price_modifier')
  return data ?? []
}

async function getPriceTiers(variantIds: string[]) {
  if (variantIds.length === 0) return []
  const db = createAdmin()
  const { data } = await db.from('price_tiers').select('*').in('variant_id', variantIds)
  return data ?? []
}

async function getReviews(productId: string) {
  const db = createAdmin()
  const { data } = await db
    .from('reviews')
    .select('id, rating, body, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
  return data ?? []
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, fulfilmentOptions] = await Promise.all([getProduct(slug), getFulfilmentOptions()])

  if (!product) notFound()

  const variants = product.product_variants ?? []
  const attributes = product.product_attributes ?? []
  const [priceTiers, reviews] = await Promise.all([
    getPriceTiers(variants.map((v: { id: string }) => v.id)),
    getReviews(product.id),
  ])

  const commonProps = {
    product: {
      id: product.id,
      slug: product.slug,
      title: product.title,
      description: product.description,
      base_price: product.base_price,
      config: product.config,
      product_type: product.product_type,
    },
    variants,
    fulfilmentOptions,
    priceTiers,
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-[#8a96a8] mb-6 flex items-center gap-2 animate-fade-in">
        <a href="/" className="hover:text-[#15356B]">Home</a>
        <span>/</span>
        {product.categories && <a href={`/category/${product.categories.slug}`} className="hover:text-[#15356B]">{product.categories.name}</a>}
        {product.categories && <span>/</span>}
        <span className="text-[#15356B] font-semibold">{product.title}</span>
        <span className="ml-auto"><WishlistButton productId={product.id} /></span>
      </nav>

      <div className="animate-fade-up">
        {product.product_type === 'size_matrix' && (
          <SizeMatrixConfigurator {...commonProps} />
        )}
        {product.product_type === 'photo_editor' && (
          <PhotoEditorConfigurator {...commonProps} />
        )}
        {product.product_type === 'configurable' && (
          <ConfigurableConfigurator {...commonProps} attributes={attributes} />
        )}
        {product.product_type === 'id_passport' && (
          <PassportConfigurator {...commonProps} />
        )}
        {product.product_type === 'document_quote' && (
          <DocumentQuoteConfigurator {...commonProps} />
        )}
      </div>

      <Reviews reviews={reviews} />
    </div>
  )
}
