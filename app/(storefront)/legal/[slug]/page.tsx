import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

type Section = { h: string; p: string }
type Doc = { title: string; intro: string; sections: Section[] }

const DOCS: Record<string, Doc> = {
  terms: {
    title: 'Terms & Conditions',
    intro: 'These terms govern your use of Mo2Production and any orders you place with us.',
    sections: [
      { h: '1. About us', p: 'Mo2Production Ltd is a company registered in England & Wales. By placing an order you agree to these terms.' },
      { h: '2. Orders & pricing', p: 'All prices are shown in GBP and include VAT where applicable. We reserve the right to correct pricing errors before dispatch. A contract is formed once we confirm your order.' },
      { h: '3. Personalised products', p: 'Photo prints, canvas and passport photos are made to order from the files you supply. You confirm you own the rights to any images uploaded.' },
      { h: '4. Cancellations & returns', p: 'Under the Consumer Contracts Regulations, personalised goods are exempt from the standard 14-day cooling-off period unless faulty. Faulty items will be reprinted or refunded.' },
      { h: '5. Liability', p: 'Nothing in these terms limits your statutory rights under the Consumer Rights Act 2015.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'How Mo2Production collects, uses and protects your personal data, in line with UK GDPR.',
    sections: [
      { h: 'What we collect', p: 'Account details (name, email), order history, delivery addresses, and uploaded images needed to fulfil your order.' },
      { h: 'How we use it', p: 'To process orders, provide your account, prevent fraud, and (with consent) send marketing. We never sell your data.' },
      { h: 'Cookies', p: 'We use strictly necessary cookies for your basket and session, plus optional analytics cookies you can decline via our cookie banner.' },
      { h: 'Image retention', p: 'Uploaded files are stored securely and automatically deleted shortly after your order is fulfilled.' },
      { h: 'Your rights', p: 'You can request access, correction or deletion of your data at any time by contacting us. You may also lodge a complaint with the ICO.' },
    ],
  },
  delivery: {
    title: 'Delivery & Returns',
    intro: 'Fast, flexible options to get your prints to you.',
    sections: [
      { h: 'Click & Collect', p: 'Most photo prints are ready to collect in 20 minutes at your chosen store. Larger items may take longer.' },
      { h: 'Home delivery', p: 'Standard delivery (3–5 working days) from £2.99. Next-day delivery available when you order by 5pm.' },
      { h: 'Tracking', p: 'You can track every order from your account under "My orders".' },
      { h: 'Returns', p: 'If an item arrives faulty or damaged, contact us within 30 days for a free reprint or full refund.' },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    intro: 'Answers to the questions we hear most often.',
    sections: [
      { h: 'What file types can I upload?', p: 'JPG and PNG up to 20MB per image. For documents we accept PDF, Word and PowerPoint.' },
      { h: 'Will my passport photo be accepted?', p: 'Our AI checks your photo against the official biometric standard before you pay, so you can order with confidence.' },
      { h: 'Can I order without an account?', p: 'Yes — guest checkout is available. Creating an account lets you track orders and save favourites.' },
      { h: 'How do bulk discounts work?', p: 'Prices drop automatically as your quantity increases — e.g. 6x4" prints fall from 9p to 4p each at 500+.' },
    ],
  },
  contact: {
    title: 'Contact Us',
    intro: 'We are here to help, seven days a week.',
    sections: [
      { h: 'Email', p: 'hello@mo2production.co.uk — we aim to reply within a few hours.' },
      { h: 'Phone', p: '0800 123 4567, Mon–Sat 9am–6pm.' },
      { h: 'Live chat', p: 'Use the chat bubble at the bottom-right of any page to talk to our order helper instantly.' },
      { h: 'Post', p: 'Mo2Production Ltd, 215 Oxford Street, London W1D 2LF.' },
    ],
  },
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = DOCS[slug]
  if (!doc) notFound()

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#8a96a8] hover:text-[#15356B] mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to shop
      </Link>
      <div className="animate-fade-up">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#15356B] tracking-tight mb-3">{doc.title}</h1>
        <p className="text-[#5a6b85] mb-8">{doc.intro}</p>
        <div className="space-y-6">
          {doc.sections.map((s) => (
            <div key={s.h} className="bg-white rounded-2xl border border-[#e8edf5] p-6">
              <h2 className="font-bold text-[#15356B] mb-2">{s.h}</h2>
              <p className="text-sm text-[#5a6b85] leading-relaxed">{s.p}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#8a96a8] mt-8">Last updated June 2026. This is demo content for illustration.</p>
      </div>
    </div>
  )
}

export function generateStaticParams() {
  return Object.keys(DOCS).map((slug) => ({ slug }))
}
