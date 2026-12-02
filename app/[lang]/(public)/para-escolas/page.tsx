import { GraduationCap, Wrench, Heart, FileText, Sparkles } from 'lucide-react'
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Footer } from "@/components/footer"
import { AnimatedBackground } from '@/components/animated-background'
import { YoutubeHeroEmbed } from "@/components/subpage/youtube"
import { SchoolsSectionUnits } from "@/components/schools-section-units"
import { getDictionary, getDictionaryFor, getLocale, pageMetadata } from "@/lib/dictionaries"
import { hasLocale, localizeHref } from "@/lib/i18n"

// Textos em dictionaries/*.ts (schoolsPage.features), na mesma ordem.
const featureIcons = [GraduationCap, FileText, Wrench, Heart, FileText, Sparkles]

export async function generateMetadata({ params }: PageProps<"/[lang]/para-escolas">) {
  const { lang } = await params
  return hasLocale(lang) ? pageMetadata(lang, "/para-escolas", getDictionaryFor(lang).meta.pages.schools) : {}
}

export default async function ParaEscolasPage() {
  const locale = await getLocale()
  const dict = await getDictionary()
  const t = dict.schoolsPage
  const features = t.features.map((feature, i) => ({ ...feature, icon: featureIcons[i] }))

  return (
    <main className="pt-20 bg-primary">
      <section className="relative py-20 md:py-32"><AnimatedBackground />
        
        <div className="container mx-auto px-4">
          <div  data-aos="fade-up" className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="font-heading font-bold text-4xl md:text-6xl text-white mb-6">{t.title}</h1>
            <p className="text-lg md:text-xl text-white/80 leading-relaxed">
              {t.intro}
            </p>
          </div>

          <YoutubeHeroEmbed
            videoId="JG0G_lxcqYM"
            title={t.videoTitle}
          />


          <div data-aos="fade-up" className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={index}
                  className="bg-white/20 rounded-2xl border-white/60 border-1 p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h2 className="font-heading font-bold text-xl text-white mb-3">{feature.title}</h2>
                  <p className="text-white/70 leading-relaxed">{feature.description}</p>
                </div>
              )
            })}
          </div>

          {/* CTA Banner */}
          <div data-aos="fade-down" className="max-w-4xl mx-auto">
            <div className="border-white border bg-gradient-to-r from-primary via-cyan-600 to-purple-800 rounded-2xl p-8 md:p-12 text-center shadow-2xl">
              <h2 className="font-heading font-bold text-2xl md:text-4xl text-white mb-4">
                {t.ctaTitle}
              </h2>
              <p className="text-white/90 text-lg mb-8">{t.ctaText}</p>
              <Link href={localizeHref(locale, "/#contato")}>
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8">
                  {t.ctaButton}
                </Button>
              </Link>
            </div>
          </div>
          {/* SECTION DE TODAS AS ESCOLAS*/ }
          <div>
            <SchoolsSectionUnits t={dict.schoolsUnits} variant="page" />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
