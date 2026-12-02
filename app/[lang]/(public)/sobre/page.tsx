import { Target, Eye, Award } from "lucide-react"
import { Footer } from "@/components/footer"
import { AnimatedBackground } from "@/components/animated-background"
import { SouthAmericaInteractiveMap } from "@/components/map-interativo"
import { getDictionary, getDictionaryFor, pageMetadata } from "@/lib/dictionaries"
import { hasLocale } from "@/lib/i18n"

export async function generateMetadata({ params }: PageProps<"/[lang]/sobre">) {
  const { lang } = await params
  return hasLocale(lang) ? pageMetadata(lang, "/sobre", getDictionaryFor(lang).meta.pages.about) : {}
}

export default async function SobrePage() {
  const t = (await getDictionary()).about
  const [foundation, expansion, today] = t.timeline

  return (
    <main className="min-h-screen">
      <section className="relative py-30 md:py-42 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950"><AnimatedBackground />
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div data-aos="fade-up">
              <h1 className="font-heading font-bold text-4xl md:text-6xl text-cyan-400 text-center mb-6">{t.title}</h1>

              <p className="text-lg md:text-xl text-white/80 leading-relaxed text-center mb-12">
                {t.intro}
              </p>
            </div>

            <div data-aos="fade-up" className="grid md:grid-cols-3 gap-8 mt-16">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-8 shadow-lg hover:shadow-xl hover:border-cyan-400/50 transition-all">
                <div className="w-14 h-14 bg-cyan-500/20 rounded-xl flex items-center justify-center mb-4">
                  <Target className="w-7 h-7 text-cyan-400" />
                </div>
                <h2 className="font-heading font-bold text-xl text-cyan-400 mb-3">{t.mission}</h2>
                <p className="text-white/70 leading-relaxed">
                  {t.missionText}
                </p>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-8 shadow-lg hover:shadow-xl hover:border-blue-400/50 transition-all">
                <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4">
                  <Eye className="w-7 h-7 text-blue-400" />
                </div>
                <h2 className="font-heading font-bold text-xl text-blue-400 mb-3">{t.vision}</h2>
                <p className="text-white/70 leading-relaxed">
                  {t.visionText}
                </p>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8 shadow-lg hover:shadow-xl hover:border-purple-400/50 transition-all">
                <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4">
                  <Award className="w-7 h-7 text-purple-400" />
                </div>
                <h2 className="font-heading font-bold text-xl text-purple-400 mb-3">{t.values}</h2>
                <p className="text-white/70 leading-relaxed">
                  {t.valuesText}
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div data-aos="fade-up" className="mt-20">
              <h2 className="font-heading font-bold text-2xl md:text-3xl text-cyan-400 text-center mb-12">
                {t.timelineTitle}
              </h2>
              <div className="relative">
                <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-cyan-500/50 via-blue-500/30 to-transparent" />

                <div className="space-y-12">
                  <div className="flex items-center gap-8">
                    <div className="flex-1 text-right">
                      <div className="bg-slate-800/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-6 shadow-md inline-block">
                        <h3 className="font-heading font-bold text-lg text-cyan-400 mb-2">{foundation.title}</h3>
                        <p className="text-white/70">{foundation.text}</p>
                      </div>
                    </div>
                    <div className="w-4 h-4 bg-cyan-400 rounded-full relative z-10" />
                    <div className="flex-1" />
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="flex-1" />
                    <div className="w-4 h-4 bg-blue-400 rounded-full relative z-10" />
                    <div className="flex-1">
                      <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6 shadow-md inline-block">
                        <h3 className="font-heading font-bold text-lg text-blue-400 mb-2">{expansion.title}</h3>
                        <p className="text-white/70">{expansion.text}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="flex-1 text-right">
                      <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6 shadow-md inline-block">
                        <h3 className="font-heading font-bold text-lg text-purple-400 mb-2">{today.title}</h3>
                        <p className="text-white/70">{today.text}</p>
                      </div>
                    </div>
                    <div className="w-4 h-4 bg-purple-400 rounded-full relative z-10" />
                    <div className="flex-1" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/*<div>
            <SouthAmericaInteractiveMap />
          </div>*/}
        </div>
      </section>
      <Footer />
    </main>
    
  )
}
