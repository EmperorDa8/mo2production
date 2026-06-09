'use client'
import { useState } from 'react'
import { Send, CheckCircle } from 'lucide-react'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const submit = () => {
    if (!email || !/.+@.+\..+/.test(email)) return
    // demo: store locally; in production this would POST to a list provider
    setDone(true)
  }

  return (
    <div className="bg-[#eef3fa] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
      <div className="text-center md:text-left">
        <h3 className="font-extrabold text-[#15356B] text-lg">Get £6 off your first order</h3>
        <p className="text-sm text-[#5a6b85]">Join our newsletter for offers, tips and new product drops.</p>
      </div>
      {done ? (
        <div className="flex items-center gap-2 text-green-600 font-semibold text-sm">
          <CheckCircle className="w-5 h-5" /> You&apos;re in! Check your inbox for your code.
        </div>
      ) : (
        <div className="flex gap-2 w-full md:w-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Enter your email"
            className="flex-1 md:w-64 px-4 py-3 rounded-lg border border-[#dbe6f5] bg-white text-[#15356B] placeholder:text-[#8a96a8] focus:outline-none focus:ring-2 focus:ring-[#15356B]/20 focus:border-[#15356B]"
          />
          <button onClick={submit} className="bg-[#15356B] text-white px-5 py-3 rounded-lg font-semibold hover:bg-[#0f2549] transition-colors inline-flex items-center gap-2 whitespace-nowrap">
            Subscribe <Send className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
