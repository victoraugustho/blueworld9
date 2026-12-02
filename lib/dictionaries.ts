import type { Metadata } from "next"
import { lang } from "next/root-params"
import ptBR, { type Dictionary } from "@/dictionaries/pt-BR"
import es from "@/dictionaries/es"
import { SITE_URL, defaultLocale, hasLocale, localizeHref, locales, ogLocales, type Locale } from "@/lib/i18n"

export type { Dictionary }
export { SITE_URL }

const dictionaries: Record<Locale, Dictionary> = {
  "pt-BR": ptBR,
  es,
}

/** Idioma da rota atual (segmento [lang]), lido em qualquer Server Component. */
export async function getLocale(): Promise<Locale> {
  const value = await lang()
  return hasLocale(value) ? value : defaultLocale
}

export function getDictionaryFor(locale: Locale): Dictionary {
  return dictionaries[locale]
}

export async function getDictionary(): Promise<Dictionary> {
  return getDictionaryFor(await getLocale())
}

/**
 * Metadados de uma página com canonical e hreflang apontando para as duas versões.
 * `path` é o caminho sem prefixo de idioma, por exemplo "/impacto".
 */
export function pageMetadata(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const dict = getDictionaryFor(locale)
  const languages = Object.fromEntries(locales.map((l) => [l, localizeHref(l, path)]))
  const fullTitle = title ? `${title} | Blue World 9` : dict.meta.title

  return {
    title: fullTitle,
    description: description ?? dict.meta.description,
    alternates: {
      canonical: localizeHref(locale, path),
      languages: { ...languages, "x-default": path },
    },
    openGraph: {
      title: fullTitle,
      description: description ?? dict.meta.description,
      url: localizeHref(locale, path),
      siteName: "Blue World 9",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Blue World 9" }],
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      type: "website",
    },
  }
}
