import type { Metadata } from "next";
import "./globals.css";
import { CookieConsent } from "@/components/storefront/CookieConsent";

export const metadata: Metadata = {
  title: "Mo2Production — Bring Your Photos to Life",
  description: "Professional photo prints, canvas, business printing & more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased bg-[#ffffff]">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
