import type { MetadataRoute } from "next"
import { SITE_URL, localizeHref, locales } from "@/lib/i18n"

const paths = ["/", "/sobre", "/para-escolas", "/impacto", "/equipe", "/bio"]

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}${localizeHref(locale, path)}`,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${localizeHref(l, path)}`])),
      },
    })),
  )
}
