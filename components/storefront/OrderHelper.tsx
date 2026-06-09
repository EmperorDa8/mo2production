'use client'
import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User } from 'lucide-react'

interface Message { role: 'user' | 'assistant'; content: string }

export function OrderHelper() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "👋 Hi! I'm the Mo2Production order helper. I can help you find the right product, configure your order, or answer any questions. What are you looking to print today?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    const newMessages: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const res = await fetch('/api/ai/helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })
      const data = await res.json()
      setMessages([...newMessages, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  // Parse markdown-style links
  function parseContent(text: string) {
    return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) =>
      `<a href="${href}" class="text-[#15356B] underline">${label}</a>`
    )
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#15356B] text-white rounded-full shadow-[0_8px_32px_-8px_rgba(228,0,43,0.5)] flex items-center justify-center hover:bg-[#0f2549] transition-all duration-200 hover:scale-110"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white rounded-3xl shadow-[0_24px_64px_-12px_rgba(26,22,18,0.24)] border border-[#e8edf5] flex flex-col animate-fade-up" style={{ maxHeight: 480 }}>
          {/* Header */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#e8edf5] bg-[#eef3fa] rounded-t-3xl">
            <div className="w-9 h-9 bg-[#15356B] rounded-xl flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-[#15356B]">Order Helper</p>
              <p className="text-xs text-[#8a96a8]">Powered by Claude AI</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 bg-[#eef3fa] rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-[#15356B]" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#15356B] text-white rounded-tr-sm'
                      : 'bg-[#eef3fa] text-[#15356B] rounded-tl-sm'
                  }`}
                  dangerouslySetInnerHTML={{ __html: m.role === 'assistant' ? parseContent(m.content) : m.content }}
                />
                {m.role === 'user' && (
                  <div className="w-7 h-7 bg-[#15356B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-3.5 h-3.5 text-[#15356B]" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 bg-[#eef3fa] rounded-full flex items-center justify-center"><Bot className="w-3.5 h-3.5 text-[#15356B]" /></div>
                <div className="bg-[#eef3fa] rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                  <div className="w-1.5 h-1.5 bg-[#8a96a8] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#8a96a8] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#8a96a8] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-[#e8edf5] flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask me anything..."
              className="flex-1 px-4 py-2.5 rounded-2xl border border-[#e8edf5] text-sm focus:outline-none focus:border-[#15356B] bg-[#ffffff]"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="w-10 h-10 bg-[#15356B] text-white rounded-xl flex items-center justify-center hover:bg-[#0f2549] disabled:opacity-40 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Quick prompts */}
          <div className="px-3 pb-3 flex flex-wrap gap-1.5">
            {['I need business cards', 'Passport photo prices?', '500 leaflets — how much?'].map((p) => (
              <button
                key={p}
                onClick={() => { setInput(p); }}
                className="text-xs bg-[#eef3fa] text-[#15356B] px-3 py-1 rounded-full hover:bg-[#c2d3ec] transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
