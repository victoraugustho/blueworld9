import type { Metadata } from "next"
import { notFound } from "next/navigation"
import "../globals.css"
import { SITE_URL, getDictionaryFor, pageMetadata } from "@/lib/dictionaries"
import { dm, inter } from "@/lib/fonts"
import { hasLocale, locales } from "@/lib/i18n"

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const dict = getDictionaryFor(lang)

  return {
    ...pageMetadata(lang, "/"),
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
      apple: "/favicon.svg",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.twitterDescription,
      images: ["/og-image.png"],
    },
  }
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return (
    <html lang={lang}>
      <body className={`${inter.variable} ${dm.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
