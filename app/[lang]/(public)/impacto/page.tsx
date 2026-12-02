import { MapPin, Users, School, Globe, Award } from "lucide-react"
import { AnimatedBackground } from "@/components/animated-background"
import { Footer } from "@/components/footer"
import { VideoTestimonialsCarousel } from "@/components/subpage/depoiments"
import { TestimonialsCarousel } from "@/components/impact/testimonials-carousel"
import { getDictionary, getDictionaryFor, pageMetadata } from "@/lib/dictionaries"
import { hasLocale } from "@/lib/i18n"

// Os rótulos ficam em dictionaries/*.ts (impact.metrics e impact.photos).
const metricStyles = [
  { key: "schools", icon: School, value: "20+", color: "from-purple-500 to-pink-500" },
  { key: "students", icon: Users, value: "15.000+", color: "from-cyan-500 to-blue-500" },
  { key: "countries", icon: Globe, value: "3", color: "from-orange-500 to-red-500" },
  { key: "projects", icon: Award, value: "100+", color: "from-green-500 to-emerald-500" },
] as const

const photoStyles = [
  { src: "/webp/impact-moments/t-01.webp", color: "from-purple-500 to-pink-500" },
  { src: "/webp/impact-moments/t-02.webp", color: "from-cyan-500 to-blue-500" },
  // t-03.webp ("Alunos apresentando projeto") está desativada.
  { src: "/webp/impact-moments/t-04.webp", color: "from-green-500 to-emerald-500" },
  { src: "/webp/impact-moments/t-05.webp", color: "from-pink-500 to-rose-500" },
]

export async function generateMetadata({ params }: PageProps<"/[lang]/impacto">) {
  const { lang } = await params
  return hasLocale(lang) ? pageMetadata(lang, "/impacto", getDictionaryFor(lang).meta.pages.impact) : {}
}

export default async function ImpactoPage() {
  const t = (await getDictionary()).impact
  const impactMetrics = metricStyles.map((metric) => ({ ...metric, label: t.metrics[metric.key] }))
  const photos = photoStyles.map((photo, i) => ({ ...photo, alt: t.photos[i] }))

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
        <AnimatedBackground variant="impact" />

        <div className="container mx-auto px-4 relative z-10 pt-20">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="font-heading font-bold text-4xl md:text-6xl text-white mb-6">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {t.titleA}
              </span>{" "}
              <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
                {t.titleB}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {impactMetrics.map((metric) => {
              const Icon = metric.icon
              return (
                <div
                  key={metric.key}
                  className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:border-slate-400/50"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity`}
                  />

                  {/* Ícone + número alinhados */}
                  <div className="flex items-center gap-4 mb-2">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${metric.color}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>

                    <p className="text-3xl font-heading font-bold text-white">{metric.value}</p>
                  </div>

                  <p className="text-sm text-slate-400">{metric.label}</p>
                </div>
              )
            })}
          </div>

          <div className="max-w-3xl mx-auto mb-20">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-center mb-12">
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                {t.voicesTitle}
              </span>
            </h2>
            <TestimonialsCarousel items={t.testimonials} labels={{ previous: t.previous, next: t.next }} />

            <VideoTestimonialsCarousel titles={t.videoTitles} />


          </div>

          <div className="mb-20">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-center mb-12">
              <span className="bg-gradient-to-r from-orange-400 via-yellow-400 to-green-400 bg-clip-text text-transparent">
                {t.momentsTitle}
              </span>
            </h2>
            <div className="relative overflow-hidden">
              <div className="flex gap-8 animate-scroll-left">
                {/* Duplicar array para criar loop infinito */}
                {[...photos, ...photos].map((photo, index) => (
                  <div key={index} className="flex-shrink-0 w-80 md:w-96 group">
                    <div
                      className={`relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700 hover:border-transparent transition-all group-hover:scale-105`}
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${photo.color} opacity-0 group-hover:opacity-20 transition-opacity z-10`}
                      />
                      <img
                        src={photo.src || "/placeholder.svg"}
                        alt={photo.alt}
                        className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900 to-transparent p-4">
                        <p className="text-white font-medium text-sm">{photo.alt}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur-xl overflow-hidden">
              {/* Floating icons around map */}
              <div className="absolute top-8 right-8 w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center animate-bounce">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div className="absolute bottom-8 left-8 w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center animate-pulse">
                <MapPin className="w-6 h-6 text-white" />
              </div>

              <h2 className="font-heading font-bold text-2xl md:text-3xl text-center mb-8">
                <span className="bg-gradient-to-r from-green-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  {t.presenceTitle}
                </span>
              </h2>
              <div className="relative h-96 bg-slate-700/30 rounded-xl flex items-center justify-center border-2 border-slate-700/50 overflow-hidden group">
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 group-hover:bg-slate-900/60 transition-colors">
                  <div className="text-center">
                    <div className="relative inline-block mb-4">
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full blur-xl opacity-50 animate-pulse" />
                      <MapPin className="relative w-16 h-16 text-cyan-400" />
                    </div>
                    <p className="text-2xl font-heading font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
                      {t.presenceCountries}
                    </p>
                    <p className="text-slate-300 text-lg">{t.presenceVision}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
