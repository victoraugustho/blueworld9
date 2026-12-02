import Link from "next/link"
import { Home, Mail, MapPin, Search } from "lucide-react"
import { AnimatedBackground } from "@/components/animated-background"
import { Button } from "@/components/ui/button"
import type { Dictionary } from "@/dictionaries/pt-BR"
import { localizeHref, type Locale } from "@/lib/i18n"

export function NotFoundContent({ t, locale }: { t: Dictionary["notFound"]; locale: Locale }) {
  const href = (path: string) => localizeHref(locale, path)

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <AnimatedBackground variant="default" />

      <div className="relative z-10 container mx-auto px-6 py-28">
        <div className="mx-auto max-w-3xl text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-400/50 bg-cyan-500/10 text-cyan-200 backdrop-blur">
            <Search className="w-4 h-4" />
            {t.badge}
          </div>

          <h1 className="text-glow font-heading text-6xl sm:text-7xl md:text-8xl font-bold text-white">
            404
          </h1>

          <p className="text-lg md:text-xl text-slate-200">
            {t.text}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white text-lg px-8"
            >
              <Link href={href("/")}>
                <Home className="w-4 h-4" />
                {t.home}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-cyan-500 hover:border-cyan-500 text-lg px-8 backdrop-blur"
            >
              <Link href={href("/#contato")}>
                <Mail className="w-4 h-4" />
                {t.talk}
              </Link>
            </Button>
          </div>
        </div>

        <div className="mx-auto mt-16 grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
          <Link
            href={href("/sobre")}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur transition hover:border-cyan-400/60 hover:bg-white/10"
          >
            <h2 className="font-heading text-xl font-semibold text-white">{t.cards.aboutTitle}</h2>
            <p className="mt-2 text-sm text-slate-300">
              {t.cards.aboutText}
            </p>
          </Link>

          <Link
            href={href("/para-escolas")}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur transition hover:border-orange-400/60 hover:bg-white/10"
          >
            <h2 className="font-heading text-xl font-semibold text-white">{t.cards.schoolsTitle}</h2>
            <p className="mt-2 text-sm text-slate-300">
              {t.cards.schoolsText}
            </p>
          </Link>

          <Link
            href={href("/impacto")}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur transition hover:border-purple-400/60 hover:bg-white/10"
          >
            <h2 className="font-heading text-xl font-semibold text-white">{t.cards.impactTitle}</h2>
            <p className="mt-2 text-sm text-slate-300">
              {t.cards.impactText}
            </p>
          </Link>
        </div>

        <div className="mx-auto mt-12 flex flex-col items-center gap-2 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400" />
            {t.location}
          </div>
          <span>{t.help}</span>
        </div>
      </div>
    </main>
  )
}
