'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, ArrowRight, Clock } from 'lucide-react'

interface Slide {
  img: string
  eyebrow: string
  title: string
  text: string
  cta: string
  href: string
  badge?: { top: string; mid: string; bot: string }
}

const SLIDES: Slide[] = [
  {
    img: '/samples/hero1.jpg',
    eyebrow: 'Click & Collect in 20 minutes',
    title: 'Bring your photos to life',
    text: 'Hundreds of ways to turn your favourite moments into prints, canvas and gifts — collected at your local store in as little as 20 minutes.',
    cta: 'Shop Photo Prints',
    href: '/product/6x4-photo-prints',
    badge: { top: 'BUY 1, GET 1', mid: 'HALF PRICE', bot: 'CODE: FIFTYPRINTS' },
  },
  {
    img: '/samples/hero3.jpg',
    eyebrow: 'Canvas & Wall Art',
    title: 'Walls worth talking about',
    text: 'Gallery-wrapped canvas and framed prints on premium materials. Upload, preview and order in minutes — delivered to your door.',
    cta: 'Explore Wall Art',
    href: '/category/wall-art',
  },
  {
    img: '/samples/hero2.jpg',
    eyebrow: 'AI-checked Passport Photos',
    title: 'Passport photos that pass',
    text: 'Our AI verifies head size, background and biometric compliance before you pay — so your application is accepted first time, guaranteed.',
    cta: 'Get Passport Photos',
    href: '/product/british-passport-photo',
  },
]

export function HeroCarousel() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = SLIDES.length

  const go = useCallback((d: number) => setI((p) => (p + d + n) % n), [n])

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((p) => (p + 1) % n), 5500)
    return () => clearInterval(t)
  }, [paused, n])

  return (
    <section
      className="relative overflow-hidden bg-[#cfe0f0]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full-bleed background slides */}
      {SLIDES.map((s, idx) => (
        <div
          key={idx}
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: idx === i ? 1 : 0 }}
          aria-hidden={idx !== i}
        >
          <img src={s.img} alt="" className="w-full h-full object-cover" />
          {/* left-to-right light scrim for text legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/55 to-transparent" />
        </div>
      ))}

      {/* Constrained content container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="min-h-[420px] md:min-h-[520px] flex items-center">
          <div className="max-w-xl py-12">
            {SLIDES.map((s, idx) => (
              <div key={idx} className={idx === i ? 'block' : 'hidden'}>
                <div className="inline-flex items-center gap-2 bg-[#15356B] text-white px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold mb-5 animate-fade-up">
                  <Clock className="w-4 h-4" /> {s.eyebrow}
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#15356B] leading-[1.05] tracking-tight mb-5 animate-fade-up animate-delay-100">
                  {s.title}
                </h1>
                <p className="text-base sm:text-lg text-[#3a4a63] mb-8 leading-relaxed animate-fade-up animate-delay-200 max-w-md">
                  {s.text}
                </p>
                <Link
                  href={s.href}
                  className="inline-flex items-center gap-2 bg-[#F2937A] text-white px-8 py-4 rounded-lg font-bold hover:bg-[#e07e64] hover:gap-3 transition-all duration-200 shadow-[0_8px_24px_-6px_rgba(242,147,122,0.6)] animate-fade-up animate-delay-300"
                >
                  {s.cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>

          {/* Promo badge (only on slides that define one) */}
          {SLIDES[i].badge && (
            <div className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full bg-[#15356B] text-white flex-col items-center justify-center text-center rotate-[-8deg] shadow-2xl animate-fade-in">
              <span className="text-sm font-semibold tracking-wide">{SLIDES[i].badge!.top}</span>
              <span className="text-2xl font-extrabold text-[#F2937A] leading-none my-1">{SLIDES[i].badge!.mid}</span>
              <span className="text-[11px] font-semibold tracking-wide">{SLIDES[i].badge!.bot}</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
          <button onClick={() => go(-1)} aria-label="Previous slide"
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-[#15356B] transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            {SLIDES.map((_, idx) => (
              <button key={idx} onClick={() => setI(idx)} aria-label={`Go to slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${idx === i ? 'w-7 bg-[#15356B]' : 'w-2.5 bg-white/80 hover:bg-white'}`} />
            ))}
          </div>
          <button onClick={() => go(1)} aria-label="Next slide"
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-[#15356B] transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  )
}
