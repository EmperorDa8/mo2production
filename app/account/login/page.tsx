'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sparkles, Mail, ArrowLeft, CheckCircle, Lock, ShieldCheck, Truck, Clock } from 'lucide-react'

type Tab = 'signin' | 'register'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [tab, setTab] = useState<Tab>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [sent, setSent] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [loading, setLoading] = useState<'' | 'demo' | 'password' | 'magic' | 'register'>('')
  const [error, setError] = useState('')

  const done = () => {
    const next = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('next') : null
    router.push(next || '/account'); router.refresh()
  }

  const signInDemo = async () => {
    setLoading('demo'); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: 'demo@client.test', password: 'pixorademo123' })
    if (error) { setError(error.message); setLoading(''); return }
    done()
  }

  const signInPassword = async () => {
    if (!email || !password) { setError('Enter your email and password'); return }
    setLoading('password'); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(''); return }
    done()
  }

  const register = async () => {
    if (!email || !password) { setError('Enter an email and password'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading('register'); setError('')
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/account` },
    })
    if (error) { setError(error.message); setLoading(''); return }
    if (data.session) { done(); return }   // auto-confirm on
    setRegistered(true); setLoading('')      // needs email confirmation
  }

  const sendMagicLink = async () => {
    if (!email) { setError('Enter your email first'); return }
    setLoading('magic'); setError('')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/account` } })
    if (error) { setError(error.message); setLoading(''); return }
    setSent(true); setLoading('')
  }

  return (
    <div className="min-h-[80vh] grid lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#15356B] text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #F2937A 0, transparent 40%), radial-gradient(circle at 10% 90%, #4d7cc7 0, transparent 45%)' }} />
        <Link href="/" className="relative flex items-center gap-2.5">
          <div className="bg-white text-[#15356B] rounded-full w-11 h-11 flex flex-col items-center justify-center leading-none">
            <span className="font-extrabold text-sm">Mo2</span>
            <span className="text-[6px] tracking-[0.18em] font-semibold">PROD</span>
          </div>
          <span className="font-extrabold text-xl">Mo2Production</span>
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight mb-4">Your account,<br /><span className="text-[#F2937A]">your memories.</span></h2>
          <p className="text-white/70 mb-8 max-w-sm">Track orders, save favourites and reorder your prints in seconds.</p>
          <ul className="space-y-3 text-sm">
            {[[ShieldCheck,'AI-checked passport photos'],[Truck,'Free Click & Collect in 20 minutes'],[Clock,'Reorder past prints in one tap']].map(([Icon, t], i) => (
              <li key={i} className="flex items-center gap-3"><span className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">{<Icon className="w-4 h-4 text-[#F2937A]" />}</span>{t as string}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/40">© 2026 Mo2Production Ltd</p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2 text-sm text-[#8a96a8] hover:text-[#15356B] mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to shop
          </Link>

          {/* Tabs */}
          <div className="flex gap-1 bg-[#eef3fa] p-1 rounded-xl mb-6">
            {(['signin','register'] as Tab[]).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(''); setSent(false); setRegistered(false) }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${tab === t ? 'bg-white text-[#15356B] shadow-sm' : 'text-[#8a96a8] hover:text-[#15356B]'}`}>
                {t === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          {/* Demo shortcut */}
          <div className="bg-[#FCEAE3] border border-[#f7c9b8] rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-1.5"><Sparkles className="w-4 h-4 text-[#F2937A]" /><p className="text-sm font-bold text-[#15356B]">Just exploring?</p></div>
            <p className="text-xs text-[#8a6a5a] mb-3">Jump straight in with a pre-loaded demo account (has order history & saved items).</p>
            <Button variant="coral" className="w-full" onClick={signInDemo} loading={loading === 'demo'}>Continue as demo user</Button>
          </div>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#e8edf5]" /><span className="text-xs text-[#8a96a8]">or with email</span><div className="flex-1 h-px bg-[#e8edf5]" />
          </div>

          {registered ? (
            <div className="text-center py-6">
              <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <p className="font-bold text-[#15356B] mb-1">Almost there!</p>
              <p className="text-sm text-[#8a96a8]">We sent a confirmation link to {email}. Click it to activate your account.</p>
            </div>
          ) : sent ? (
            <div className="text-center py-6">
              <Mail className="w-10 h-10 text-[#15356B] mx-auto mb-3" />
              <p className="font-bold text-[#15356B] mb-1">Check your inbox</p>
              <p className="text-sm text-[#8a96a8]">We sent a magic sign-in link to {email}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tab === 'register' && (
                <Input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              )}
              <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input type="password" placeholder={tab === 'register' ? 'Create a password (min 6 chars)' : 'Password'} value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (tab === 'signin' ? signInPassword() : register())} />

              {tab === 'signin' ? (
                <Button className="w-full" onClick={signInPassword} loading={loading === 'password'}><Lock className="w-4 h-4" /> Sign in</Button>
              ) : (
                <Button className="w-full" onClick={register} loading={loading === 'register'}>Create my account</Button>
              )}

              {tab === 'signin' && (
                <Button variant="secondary" className="w-full" onClick={sendMagicLink} loading={loading === 'magic'}>
                  <Mail className="w-4 h-4" /> Email me a magic link instead
                </Button>
              )}

              <p className="text-[11px] text-[#8a96a8] text-center pt-1">
                By continuing you agree to our <Link href="/legal/terms" className="underline hover:text-[#15356B]">Terms</Link> &amp; <Link href="/legal/privacy" className="underline hover:text-[#15356B]">Privacy Policy</Link>.
              </p>
            </div>
          )}

          {error && <p className="text-xs text-red-600 mt-3 text-center">{error}</p>}
        </div>
      </div>
    </div>
  )
}
