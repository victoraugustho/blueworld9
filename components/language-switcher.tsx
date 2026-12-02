"use client"

import { usePathname } from "next/navigation"
import { Languages } from "lucide-react"
import { LOCALE_QUERY_PARAM, localizeHref, locales, stripLocalePrefix, type Locale } from "@/lib/i18n"

type Props = {
  locale: Locale
  label: string
  names: Record<Locale, string>
  /** Compacto: um único botão com o outro idioma (usado no cabeçalho desktop). */
  compact?: boolean
  className?: string
}

const shortNames: Record<Locale, string> = { "pt-BR": "PT", es: "ES" }

// Usa <a> (navegação completa) e não <Link>: o proxy precisa receber ?lang=
// para gravar a escolha, e o <Link> faria prefetch e gravaria o cookie sozinho.
export function LanguageSwitcher({ locale, label, names, compact = false, className = "" }: Props) {
  const pathname = usePathname() ?? "/"
  const basePath = stripLocalePrefix(pathname)
  const hrefFor = (option: Locale) => `${localizeHref(option, basePath)}?${LOCALE_QUERY_PARAM}=${option}`

  if (compact) {
    const other = locales.find((option) => option !== locale) ?? locale
    return (
      <a
        href={hrefFor(other)}
        hrefLang={other}
        lang={other}
        title={`${label}: ${names[other]}`}
        aria-label={`${label}: ${names[other]}`}
        className={`flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-blue-600 ${className}`}
      >
        <Languages className="h-4 w-4" aria-hidden="true" />
        {shortNames[other]}
      </a>
    )
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1 ${className}`}
    >
      <Languages className="ml-1.5 h-4 w-4 text-white/70" aria-hidden="true" />
      {locales.map((option) => {
        const active = option === locale
        const href = hrefFor(option)

        return (
          <a
            key={option}
            href={href}
            hrefLang={option}
            lang={option}
            title={names[option]}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
              active ? "bg-white text-blue-600" : "text-white hover:bg-white/20"
            }`}
          >
            {shortNames[option]}
          </a>
        )
      })}
    </div>
  )
}
