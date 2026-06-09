'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Search, User, Menu, X, ChevronDown, MapPin } from 'lucide-react'
import { useCartStore } from '@/lib/store'

const NAV = [
  {
    label: 'Photo Prints',
    href: '/category/photo-prints',
    mega: [
      { label: '6x4" Prints', href: '/product/6x4-photo-prints', from: '9p' },
      { label: '7x5" Prints', href: '/product/6x4-photo-prints', from: '18p' },
      { label: 'A4 Prints', href: '/product/6x4-photo-prints', from: '£9' },
      { label: 'Gallery Canvas', href: '/product/gallery-canvas', from: '£45' },
    ],
  },
  {
    label: 'Canvas & Wall Art',
    href: '/category/wall-art',
    mega: [
      { label: 'Gallery Canvas', href: '/product/gallery-canvas', from: '£45' },
      { label: 'Framed Prints', href: '/category/wall-art', from: '£29' },
    ],
  },
  {
    label: 'Business Printing',
    href: '/category/business-printing',
    mega: [
      { label: 'Leaflets & Flyers', href: '/product/leaflets-flyers', from: '£15' },
      { label: 'Business Cards', href: '/category/business-printing', from: '£12' },
    ],
  },
  { label: 'Document Printing', href: '/product/document-printing' },
  {
    label: 'Passport & ID',
    href: '/category/passport-id',
    mega: [
      { label: 'British Passport', href: '/product/british-passport-photo', from: '£9.99' },
      { label: 'US Passport', href: '/product/us-passport-photo', from: '£9.99' },
      { label: 'EU & Visa', href: '/product/eu-passport-visa-photo', from: '£9.99' },
    ],
  },
]

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState<string | null>(null)
  const cartCount = useCartStore((s) => s.count)

  return (
    <>
      {/* Promo bar */}
      <div className="bg-[#15356B] text-white text-center text-xs sm:text-sm py-2.5 px-4 font-medium">
        Use code <strong>FIFTYPRINTS</strong> for <strong>£6 off</strong>&nbsp;your first order&nbsp;&nbsp;|&nbsp;&nbsp;FREE Click &amp; Collect in 20 minutes
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#e8edf5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-[72px] flex items-center gap-6">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-2.5">
              <div className="bg-[#15356B] text-white rounded-full w-14 h-14 flex flex-col items-center justify-center leading-none">
                <span className="font-extrabold text-lg tracking-tight">Mo2</span>
                <span className="text-[7px] tracking-[0.18em] font-semibold mt-0.5">PROD</span>
              </div>
              <span className="hidden sm:block font-extrabold text-2xl text-[#15356B] tracking-tight">Mo2Production</span>
            </Link>

            {/* Store finder */}
            <Link href="/stores" className="hidden md:flex items-center gap-1.5 text-sm text-[#445268] hover:text-[#15356B] transition-colors">
              <MapPin className="w-4 h-4" />
              Store finder
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-1 sm:gap-4 ml-auto">
              <Link href="/search" className="flex flex-col items-center gap-0.5 px-2 py-1 text-[#445268] hover:text-[#15356B] transition-colors">
                <Search className="w-5 h-5" />
                <span className="hidden sm:block text-[11px] font-medium">Search</span>
              </Link>
              <Link href="/account" className="flex flex-col items-center gap-0.5 px-2 py-1 text-[#445268] hover:text-[#15356B] transition-colors">
                <User className="w-5 h-5" />
                <span className="hidden sm:block text-[11px] font-medium">Account</span>
              </Link>
              <Link href="/cart" className="relative flex flex-col items-center gap-0.5 px-2 py-1 text-[#445268] hover:text-[#15356B] transition-colors">
                <ShoppingBag className="w-5 h-5" />
                <span className="hidden sm:block text-[11px] font-medium">Bag</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1 right-0 w-5 h-5 bg-[#F2937A] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              <button className="lg:hidden p-2 text-[#15356B]" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Nav row */}
          <nav className="hidden lg:flex items-center gap-1 h-12 -mb-px">
            {NAV.map((item) => (
              <div
                key={item.label}
                className="relative h-full flex items-center"
                onMouseEnter={() => item.mega && setMegaOpen(item.label)}
                onMouseLeave={() => setMegaOpen(null)}
              >
                <Link
                  href={item.href}
                  className={`flex items-center gap-1 px-3 h-full text-[15px] font-semibold border-b-[3px] transition-colors duration-150
                    ${megaOpen === item.label ? 'text-[#15356B] border-[#F2937A]' : 'text-[#2b3850] border-transparent hover:text-[#15356B]'}`}
                >
                  {item.label}
                  {item.mega && <ChevronDown className="w-3.5 h-3.5 opacity-50" />}
                </Link>

                {item.mega && megaOpen === item.label && (
                  <div className="absolute top-full left-0">
                    <div className="bg-white rounded-xl shadow-[0_12px_40px_-8px_rgba(21,53,107,0.18)] border border-[#e8edf5] p-2 min-w-[220px] animate-fade-in">
                      {item.mega.map((sub) => (
                        <Link
                          key={sub.label}
                          href={sub.href}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#f4f7fb] group transition-colors"
                        >
                          <span className="text-sm font-semibold text-[#2b3850] group-hover:text-[#15356B]">{sub.label}</span>
                          <span className="text-xs text-[#8a96a8]">from {sub.from}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#e8edf5] bg-white px-4 py-4 space-y-1 animate-fade-in">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block px-3 py-3 rounded-lg text-[15px] font-semibold text-[#2b3850] hover:bg-[#f4f7fb] hover:text-[#15356B]"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  )
}
