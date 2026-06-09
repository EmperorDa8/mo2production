import { Header } from '@/components/storefront/Header'
import { Footer } from '@/components/storefront/Footer'
import { OrderHelper } from '@/components/storefront/OrderHelper'

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <OrderHelper />
    </>
  )
}
