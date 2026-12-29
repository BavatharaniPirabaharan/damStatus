import type React from "react"
import type { Metadata, Viewport } from "next"
import { Atkinson_Hyperlegible_Next, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { getI18n } from "@/lib/i18n/server"
import "./globals.css"

const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap" })
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", display: "swap" })
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-sinhala", display: "swap" })

export const metadata: Metadata = {
  title: {
    default: "Northern Province Dam Status",
    template: "%s · Northern Province Dam Status",
  },
  description: "Water levels and status of irrigation tanks in Sri Lanka's Northern Province.",
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#1f5f9e",
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { dict } = await getI18n()
  return (
    <html lang={dict.htmlLang} className={`${atkinson.variable} ${tamil.variable} ${sinhala.variable}`}>
      <body className="min-h-screen font-sans">
        {children}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
