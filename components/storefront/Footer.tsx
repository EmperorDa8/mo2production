import Link from 'next/link'
import { Heart, Star, ShieldCheck } from 'lucide-react'
import { Newsletter } from './Newsletter'

const PAYMENTS = ['Visa', 'Mastercard', 'AmEx', 'PayPal', 'Apple Pay', 'Google Pay', 'Klarna', 'Clearpay']

export function Footer() {
  return (
    <footer className="mt-16">
      {/* Newsletter strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <Newsletter />
      </div>

      {/* Main footer */}
      <div className="bg-[#0f2549] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          {/* Trust row */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pb-8 mb-8 border-b border-white/10 text-sm">
            <span className="flex items-center gap-2"><Star className="w-4 h-4 fill-[#F2937A] text-[#F2937A]" /> <strong>4.9/5</strong> on Trustpilot</span>
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#F2937A]" /> Secure checkout</span>
            <span className="flex items-center gap-2">🇬🇧 UK-based printing</span>
            <span className="flex items-center gap-2">♻️ Sustainable materials</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="bg-white text-[#15356B] rounded-full w-11 h-11 flex flex-col items-center justify-center leading-none">
                  <span className="font-extrabold text-sm">Mo2</span>
                  <span className="text-[6px] tracking-[0.18em] font-semibold">PROD</span>
                </div>
                <span className="font-extrabold text-xl">Mo2Production</span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">
                Bring your photos to life. Professional print quality, collected in 20 minutes or delivered to your door.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3 text-white/90">Products</h3>
              <ul className="space-y-2 text-sm text-white/60">
                {[['Photo Prints', '/category/photo-prints'], ['Canvas & Wall Art', '/category/wall-art'], ['Business Printing', '/category/business-printing'], ['Document Printing', '/product/document-printing'], ['Passport Photos', '/category/passport-id']].map(([l, h]) => (
                  <li key={l}><Link href={h} className="hover:text-white transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3 text-white/90">Help</h3>
              <ul className="space-y-2 text-sm text-white/60">
                {[['Track My Order', '/account/orders'], ['Delivery & Returns', '/legal/delivery'], ['Store Finder', '/stores'], ['FAQ', '/legal/faq'], ['Contact Us', '/legal/contact']].map(([l, h]) => (
                  <li key={l}><Link href={h} className="hover:text-white transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3 text-white/90">Company</h3>
              <ul className="space-y-2 text-sm text-white/60">
                {[['My Account', '/account'], ['Wishlist', '/account/wishlist'], ['Terms & Conditions', '/legal/terms'], ['Privacy Policy', '/legal/privacy'], ['Admin', '/admin']].map(([l, h]) => (
                  <li key={l}><Link href={h} className="hover:text-white transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3 text-white/90">We accept</h3>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENTS.map((p) => (
                  <span key={p} className="text-[10px] font-semibold bg-white/10 text-white/80 px-2 py-1 rounded">{p}</span>
                ))}
              </div>
              <p className="text-xs text-white/40 mt-3">Pay in 3 with Klarna &amp; Clearpay on orders over £30.</p>
            </div>
          </div>

          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <p>© 2026 Mo2Production Ltd. Registered in England &amp; Wales. VAT GB 123 4567 89.</p>
            <p className="flex items-center gap-1">Made with <Heart className="w-3 h-3 text-[#F2937A] fill-[#F2937A]" /> in London</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
