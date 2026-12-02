// 404 para URLs que não chegam a nenhum idioma (o layout raiz fica em app/[lang]).
import "./globals.css"
import type { Metadata } from "next"
import { NotFoundContent } from "@/components/not-found-content"
import ptBR from "@/dictionaries/pt-BR"
import { dm, inter } from "@/lib/fonts"
import { defaultLocale } from "@/lib/i18n"

export const metadata: Metadata = {
  title: `${ptBR.meta.pages.notFound} | Blue World 9`,
}

export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale}>
      <body className={`${inter.variable} ${dm.variable} font-sans antialiased`}>
        <NotFoundContent t={ptBR.notFound} locale={defaultLocale} />
      </body>
    </html>
  )
}
