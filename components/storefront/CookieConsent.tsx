'use client'
import { useState, useEffect } from 'react'
import { Cookie } from 'lucide-react'

export function CookieConsent() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('cookie-consent')) {
      const t = setTimeout(() => setShow(true), 800)
      return () => clearTimeout(t)
    }
  }, [])

  const decide = (choice: 'all' | 'essential') => {
    localStorage.setItem('cookie-consent', choice)
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="fixed bottom-0 inset-x-0 z-[60] p-3 sm:p-4 animate-fade-up">
      <div className="max-w-4xl mx-auto bg-white border border-[#e8edf5] rounded-2xl shadow-[0_12px_48px_-12px_rgba(21,53,107,0.3)] p-5 sm:flex items-center gap-5">
        <div className="flex items-start gap-3 flex-1 mb-4 sm:mb-0">
          <div className="w-10 h-10 bg-[#FCEAE3] rounded-xl flex items-center justify-center flex-shrink-0">
            <Cookie className="w-5 h-5 text-[#F2937A]" />
          </div>
          <div>
            <p className="font-bold text-[#15356B] text-sm mb-0.5">We value your privacy</p>
            <p className="text-xs text-[#8a96a8] leading-relaxed">
              We use cookies to power your basket, improve our site and personalise content. You can accept all, or keep only the essentials.
              {' '}<a href="/legal/privacy" className="underline hover:text-[#15356B]">Privacy Policy</a>.
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={() => decide('essential')} className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg border border-[#e8edf5] text-sm font-semibold text-[#15356B] hover:bg-[#eef3fa] transition-colors">
            Reject all
          </button>
          <button onClick={() => decide('all')} className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-[#15356B] text-white text-sm font-semibold hover:bg-[#0f2549] transition-colors">
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}
