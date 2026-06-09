import { Header } from '@/components/storefront/Header'
import { Footer } from '@/components/storefront/Footer'
import { OrderHelper } from '@/components/storefront/OrderHelper'
import { Reveal } from '@/components/storefront/Reveal'
import { HeroCarousel } from '@/components/storefront/HeroCarousel'
import Link from 'next/link'
import { ArrowRight, Star, Shield, Clock, Truck, Camera, Scan, CreditCard, FileText } from 'lucide-react'

const CATEGORIES = [
  { label: 'Photo Prints',      slug: 'photo-prints',      img: '/samples/photo-prints.jpg', from: '9p',       desc: 'From 6x4" to A4', product: null },
  { label: 'Canvas & Wall Art', slug: 'wall-art',          img: '/samples/canvas.jpg',       from: '£45',      desc: 'Premium gallery canvas', product: null },
  { label: 'Business Printing', slug: 'business-printing', img: '/samples/business.jpg',     from: '£15',      desc: 'Leaflets, cards & more', product: null },
  { label: 'Document Printing', slug: null,                img: '/samples/documents.jpg',    from: '10p/page', desc: 'Reports & theses', product: 'document-printing' },
  { label: 'Passport & ID',     slug: 'passport-id',       img: '/samples/passport.jpg',     from: '£9.99',    desc: 'AI-checked compliance', product: null },
]

const BESTSELLERS = [
  { title: '6x4" Photo Prints', slug: '6x4-photo-prints',      from: '9p each',   tag: 'Bestseller',    img: '/samples/photo-prints.jpg' },
  { title: 'Gallery Canvas',    slug: 'gallery-canvas',         from: '£45',       tag: 'Popular',       img: '/samples/canvas.jpg' },
  { title: 'British Passport',  slug: 'british-passport-photo', from: '£9.99',     tag: 'AI-checked',    img: '/samples/passport.jpg' },
  { title: 'Leaflets & Flyers', slug: 'leaflets-flyers',        from: '£15',       tag: '',              img: '/samples/leaflets.jpg' },
  { title: 'Document Printing', slug: 'document-printing',      from: '10p/page',  tag: 'Instant quote', img: '/samples/documents.jpg' },
  { title: 'US Passport Photo', slug: 'us-passport-photo',      from: '£9.99',     tag: '',              img: '/samples/passport-us.jpg' },
]

const TRUST = [
  { icon: Clock,  label: 'Collect in 20 min', desc: 'Ready before your coffee' },
  { icon: Shield, label: 'AI Quality Check',  desc: 'Every passport guaranteed' },
  { icon: Truck,  label: 'Next-day Delivery', desc: 'Order by 5pm' },
  { icon: Star,   label: '4.9/5 Rated',       desc: 'From 12,000+ customers' },
]

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero carousel — full-bleed background, constrained content */}
        <HeroCarousel />

        {/* Trust bar */}
        <section className="bg-white border-b border-[#e8edf5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-5">
            {TRUST.map(({ icon: Icon, label, desc }, i) => (
              <Reveal key={label} variant="up" delay={i * 90} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#FCEAE3] rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-300 hover:scale-110">
                  <Icon className="w-6 h-6 text-[#F2937A]" />
                </div>
                <div>
                  <p className="font-bold text-sm text-[#15356B]">{label}</p>
                  <p className="text-xs text-[#8a96a8]">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <Reveal variant="up" className="mb-8">
            <h2 className="text-3xl font-extrabold text-[#15356B] tracking-tight">What are you printing?</h2>
            <p className="text-[#8a96a8] mt-1">Five ways to turn your memories into something real</p>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map(({ label, slug, img, from, desc, product }, i) => (
              <Reveal key={label} variant="up" delay={i * 80}>
                <Link
                  href={slug ? `/category/${slug}` : `/product/${product}`}
                  className="group block h-full bg-white rounded-2xl overflow-hidden border border-[#e8edf5] hover:border-[#15356B] hover:shadow-[0_12px_32px_-12px_rgba(21,53,107,0.25)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  <div className="h-28 overflow-hidden">
                    <img src={img} alt={label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#15356B] text-sm mb-1">{label}</h3>
                    <p className="text-xs text-[#8a96a8] mb-2">{desc}</p>
                    <p className="text-xs font-bold text-[#F2937A]">from {from}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* AI strip */}
        <section className="bg-[#15356B] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-12 items-center">
            <Reveal variant="left">
              <div className="inline-flex items-center gap-2 bg-[#F2937A] text-white px-4 py-1.5 rounded-full text-sm font-semibold mb-5">
                <Scan className="w-4 h-4" /> Powered by AI
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight">
                Passport photos that pass.<br /><span className="text-[#F2937A]">Guaranteed.</span>
              </h2>
              <p className="text-white/70 leading-relaxed mb-6 max-w-md">
                Our AI checks head size, background, expression and biometric compliance in seconds. If your photo doesn&apos;t meet the official standard, we&apos;ll tell you instantly — before you pay.
              </p>
              <Link href="/product/british-passport-photo" className="inline-flex items-center gap-2 bg-[#F2937A] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#e07e64] hover:gap-3 transition-all duration-200">
                Try it now <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Camera,     label: 'Upload',   desc: 'Any phone photo' },
                { icon: Scan,       label: 'AI Check', desc: 'Compliance in seconds' },
                { icon: CreditCard, label: 'Get it',   desc: 'Print or digital code' },
              ].map(({ icon: Icon, label, desc }, i) => (
                <Reveal key={label} variant="up" delay={200 + i * 120} className="bg-white/10 rounded-xl p-5 border border-white/10 transition-colors duration-300 hover:bg-white/15">
                  <Icon className="w-6 h-6 text-[#F2937A] mb-3" />
                  <p className="font-bold text-sm mb-1">{label}</p>
                  <p className="text-xs text-white/60">{desc}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Bestsellers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <Reveal variant="up" className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-[#15356B] tracking-tight">Most popular</h2>
              <p className="text-[#8a96a8] mt-1">What customers are ordering right now</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {BESTSELLERS.map((p, i) => (
              <Reveal key={p.slug} variant="scale" delay={i * 70}>
                <Link
                  href={`/product/${p.slug}`}
                  className="group block h-full bg-white rounded-2xl overflow-hidden border border-[#e8edf5] hover:shadow-[0_12px_32px_-12px_rgba(21,53,107,0.22)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  <div className="shine h-40 overflow-hidden relative">
                    <img src={p.img} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    {p.tag && <span className="absolute top-3 left-3 text-[11px] font-bold bg-white/95 text-[#F2937A] px-2.5 py-1 rounded-full shadow-sm">{p.tag}</span>}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#15356B] text-sm mb-1">{p.title}</h3>
                    <p className="text-sm font-bold text-[#F2937A]">from {p.from}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Document CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <Reveal variant="scale" className="bg-[#eef3fa] rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#dbe6f5]">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-[#15356B] rounded-2xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-[#15356B] mb-1 tracking-tight">Need reports or theses printed?</h2>
                <p className="text-[#5a6b85] text-sm">Upload your files, pick finishing options, get an instant price.</p>
              </div>
            </div>
            <Link href="/product/document-printing" className="flex-shrink-0 bg-[#15356B] text-white px-8 py-4 rounded-lg font-bold hover:bg-[#0f2549] transition-colors">
              Get instant price
            </Link>
          </Reveal>
        </section>
      </main>
      <Footer />
      <OrderHelper />
    </>
  )
}
