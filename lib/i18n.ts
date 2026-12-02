// Configuração de idiomas compartilhada entre proxy, servidor e cliente.
// Não importe nada exclusivo de servidor aqui.

export const locales = ["pt-BR", "es"] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "pt-BR"

export const SITE_URL = "https://bw9global.com"

/** Cookie com a escolha manual de idioma feita no seletor. */
export const LOCALE_COOKIE = "NEXT_LOCALE"

/** Parâmetro de URL usado pelo seletor de idioma para gravar a escolha. */
export const LOCALE_QUERY_PARAM = "lang"

export function hasLocale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale)
}

/** Países de língua espanhola (ISO 3166-1 alpha-2). */
export const SPANISH_SPEAKING_COUNTRIES = new Set([
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GQ", "GT",
  "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
])

const PORTUGUESE_SPEAKING_COUNTRIES = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"])

export function localeFromCountry(country: string | null | undefined): Locale | null {
  const code = country?.trim().toUpperCase()
  if (!code) return null
  if (SPANISH_SPEAKING_COUNTRIES.has(code)) return "es"
  if (PORTUGUESE_SPEAKING_COUNTRIES.has(code)) return "pt-BR"
  return null
}

/**
 * Lê o header Accept-Language e devolve o primeiro idioma suportado,
 * respeitando a ordem de preferência (q) do navegador.
 */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";")
      const qParam = params.find((p) => p.trim().startsWith("q="))
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1
      return { tag: tag.trim().toLowerCase(), q }
    })
    .filter((entry) => entry.tag && Number.isFinite(entry.q) && entry.q > 0)
    .sort((a, b) => b.q - a.q)

  for (const { tag } of ranked) {
    if (tag === "es" || tag.startsWith("es-")) return "es"
    if (tag === "pt" || tag.startsWith("pt-")) return "pt-BR"
  }

  return null
}

/** Prefixo de URL do idioma: português fica na raiz, espanhol em /es. */
export function localePrefix(locale: Locale) {
  return locale === defaultLocale ? "" : `/${locale}`
}

/**
 * Converte um link interno ("/impacto", "/#contato", "/") para o idioma atual.
 * Links externos (http, mailto, wa.me) são devolvidos sem alteração.
 */
export function localizeHref(locale: Locale, href: string) {
  if (!href.startsWith("/")) return href
  const prefix = localePrefix(locale)
  if (!prefix) return href
  if (href === "/") return prefix
  if (href.startsWith("/#") || href.startsWith("/?")) return `${prefix}${href.slice(1)}`
  return `${prefix}${href}`
}

/** Remove o prefixo de idioma de um caminho ("/es/impacto" -> "/impacto"). */
export function stripLocalePrefix(pathname: string) {
  for (const locale of locales) {
    if (pathname === `/${locale}`) return "/"
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1)
  }
  return pathname
}

export const ogLocales: Record<Locale, string> = {
  "pt-BR": "pt_BR",
  es: "es_LA",
}
