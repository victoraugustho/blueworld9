import { AnimatedBackground } from "@/components/animated-background"
import Image from "next/image"
import { Footer } from "@/components/footer"
import { getDictionary, getDictionaryFor, pageMetadata } from "@/lib/dictionaries"
import { hasLocale } from "@/lib/i18n"

// Cargo, formação e bio de cada pessoa ficam em dictionaries/*.ts (team.members).
const teamMembers = [
  {
    id: "cleomar",
    name: "Cleomar di Castro",
    image: "/webp/cleomar-att.webp",
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: "diogo",
    name: "Diogo Oliveira",
    image: "/webp/Diogo-att.webp",
    color: "from-purple-500 to-pink-600",
  },
  {
    id: "ricardo",
    name: "Ricardo Oliveira",
    image: "/webp/ricardo.webp",
    color: "from-orange-500 to-rose-600",
  },
  {
    id: "alexandra",
    name: "Alexandra Castro",
    image: "/webp/Alexandra-att.webp",
    color: "from-green-500 to-emerald-600",
  },
  // Daniella Alquimim (Coordenadora Pedagógica Internacional) foi retirada do site.
  {
    id: "renato",
    name: "Renato Borges",
    image: "/webp/renato.webp",
    color: "from-yellow-500 to-orange-600",
  },
  {
    id: "augustho",
    name: "Augustho",
    image: "/webp/augustho-att-2.webp",
    color: "from-cyan-500 to-orange-600",
  },
] as const

export async function generateMetadata({ params }: PageProps<"/[lang]/equipe">) {
  const { lang } = await params
  return hasLocale(lang) ? pageMetadata(lang, "/equipe", getDictionaryFor(lang).meta.pages.team) : {}
}

export default async function EquipePage() {
  const t = (await getDictionary()).team

  return (
    <main className="min-h-screen">
      <section className="relative py-20 md:py-42 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
        <AnimatedBackground variant="impact" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div data-aos="fade-up" className="text-center mb-16">
              <h1 className="font-heading font-bold text-4xl md:text-6xl bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-6">
                {t.title}
              </h1>
              <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-3xl mx-auto">
                {t.intro}
              </p>
            </div>

            {/* Team Grid */}
            <div data-aos="fade-down" className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 px-10 sm:px-0">
              {teamMembers.map((member) => {
                const text = t.members[member.id]
                return (
                <div
                  key={member.id}
                  className="group relative bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-white/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                >
                  {/* Gradient overlay on hover */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                  />

                  {/* Image */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-20`} />

                    <Image
                        src={member.image || "/placeholder.svg"}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 100vw,
                            (max-width: 1200px) 50vw,
                            33vw"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-110"
                    />
                </div>


                  {/* Content */}
                  <div className="p-6">
                    <h3 className="font-heading font-bold text-xl text-white mb-1">{member.name}</h3>
                    <p
                      className={`text-sm font-semibold bg-gradient-to-r ${member.color} bg-clip-text text-transparent mb-3`}
                    >
                      {text.role}
                    </p>
                    <p className="text-white/70 text-sm leading-relaxed mb-4">{text.education}</p>
                    <p className="text-white/70 text-sm leading-relaxed mb-4">{text.bio}</p>
                  </div>
                </div>
                )
              })}
            </div>

            {/* CTA Section */}
            <div data-aos="fade-up" className="mt-20 text-center">
              <div className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 md:p-12">
                <h2 className="font-heading font-bold text-2xl md:text-4xl text-white mb-4">
                  {t.ctaTitle}
                </h2>
                <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
                  {t.ctaText}
                </p>
                <a
                  href="mailto:contato@bw9global.com"
                  className="inline-block px-8 py-4 rounded-full font-semibold text-white 
                    bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600
                    hover:from-cyan-600 hover:via-blue-600 hover:to-purple-700
                    transition-all duration-500 hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  {t.ctaButton}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
