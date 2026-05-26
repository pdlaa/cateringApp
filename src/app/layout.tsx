import type { Metadata } from "next"
import { Lilita_One, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { Toaster } from "sonner"
import { SmoothScroll } from "@/components/layout/smooth-scroll"
import { cn } from "@/lib/utils"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import RootLayoutClient from "@/components/layout/root-layout-client"

const lilita = Lilita_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-lilita",
  display: "swap",
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: "eMAKAN - Comic Style Online Catering",
  description: "Pesan catering online premium bergaya komik untuk momen spesial Anda",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning className={cn(plusJakarta.variable, lilita.variable, "font-sans")}>
      <body className="antialiased min-h-screen bg-cream-100 dark:bg-charcoal-900">
        <SmoothScroll>
          <RootLayoutClient>
            {children}
          </RootLayoutClient>
        </SmoothScroll>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}