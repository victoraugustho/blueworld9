import { NextRequest, NextResponse } from "next/server"
import {
  LOCALE_COOKIE,
  LOCALE_QUERY_PARAM,
  defaultLocale,
  hasLocale,
  localeFromAcceptLanguage,
  localeFromCountry,
  localePrefix,
  localizeHref,
  locales,
  stripLocalePrefix,
  type Locale,
} from "@/lib/i18n"

const ONE_YEAR = 60 * 60 * 24 * 365

// Robôs de busca e de pré-visualização de links não são redirecionados:
// eles encontram as versões de cada idioma pelas tags hreflang.
const BOT_USER_AGENT =
  /bot|crawler|spider|crawling|slurp|facebookexternalhit|embedly|whatsapp|telegram|linkedin|pinterest|discord|skype|preview/i

// Headers de país que a infraestrutura pode enviar:
// - cf-ipcountry: Cloudflare (se o domínio passar a usar Cloudflare)
// - x-country-code: definido manualmente no Nginx/Traefik com GeoIP, se configurado
// - x-vercel-ip-country: Vercel
const COUNTRY_HEADERS = ["cf-ipcountry", "x-country-code", "x-vercel-ip-country"]

function detectLocale(request: NextRequest): Locale {
  const fromCookie = request.cookies.get(LOCALE_COOKIE)?.value
  if (hasLocale(fromCookie)) return fromCookie

  for (const header of COUNTRY_HEADERS) {
    const fromCountry = localeFromCountry(request.headers.get(header))
    if (fromCountry) return fromCountry
  }

  return localeFromAcceptLanguage(request.headers.get("accept-language")) ?? defaultLocale
}

function rememberLocale(response: NextResponse, locale: Locale) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: ONE_YEAR,
    sameSite: "lax",
  })
  return response
}

function withVary(response: NextResponse) {
  response.headers.set("Vary", "Accept-Language, Cookie")
  return response
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl

  // 1) Escolha manual pelo seletor (?lang=es | ?lang=pt-BR): grava e limpa a URL.
  const chosen = searchParams.get(LOCALE_QUERY_PARAM)
  if (hasLocale(chosen)) {
    const url = request.nextUrl.clone()
    url.searchParams.delete(LOCALE_QUERY_PARAM)
    url.pathname = localizeHref(chosen, stripLocalePrefix(pathname))
    return rememberLocale(NextResponse.redirect(url), chosen)
  }

  // 2) /pt-BR/... é o mesmo conteúdo da raiz: redireciona para a URL sem prefixo.
  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/"
    return NextResponse.redirect(url, 308)
  }

  // 3) URL já com prefixo de outro idioma (/es, /es/...): serve normalmente.
  const prefixed = locales
    .filter((l) => l !== defaultLocale)
    .some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (prefixed) return NextResponse.next()

  // 4) URL sem prefixo: decide o idioma do visitante.
  const isBot = BOT_USER_AGENT.test(request.headers.get("user-agent") ?? "")
  const locale = isBot ? defaultLocale : detectLocale(request)

  if (locale !== defaultLocale) {
    const url = request.nextUrl.clone()
    url.pathname = `${localePrefix(locale)}${pathname === "/" ? "" : pathname}`
    return withVary(NextResponse.redirect(url, 307))
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname}`
  return withVary(NextResponse.rewrite(url))
}

export const config = {
  // Ignora arquivos internos do Next, APIs e qualquer arquivo estático (com extensão).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
}
