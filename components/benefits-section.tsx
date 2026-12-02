import { CheckCircle2, TrendingUp, Heart, Brain, Zap, Star, Sparkles } from "lucide-react"
import { AnimatedBackground } from "./animated-background"
import Image from "next/image"
import { PrinciplesGallery } from "@/components/secundary/benefits-gallery"
import { getDictionary } from "@/lib/dictionaries"

export async function BenefitsSection() {
  const t = (await getDictionary()).benefits

  return (
    <section className="relative py-20 overflow-hidden cv-auto">
      <AnimatedBackground variant="benefits" />
      <div className="container mx-auto px-6 relative z-10 max-w-300">
        <div data-aos="fade-down" className="text-center mb-16 space-y-4">
          <div className="inline-block px-4 py-2 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-400/50 rounded-full backdrop-blur">
            <p className="text-sm font-semibold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              {t.badge}
            </p>
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
            {t.titleStart}{" "}
            <br /><span className="text-white/80">
              {t.titleHighlight}
            </span>
          </h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            {t.subtitle}
          </p>
        </div>

        <div className="mb-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div data-aos="fade-right" className="relative w-full max-w-md mx-auto">
            {/* IMAGEM ARREDONDADA */}
            <div className="relative aspect-square rounded-2xl overflow-hidden z-[1]">
              <Image
                src="/webp/alunos-geral.webp"
                alt={t.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 
                      (max-width: 1200px) 50vw, 
                      33vw"
                className="object-cover object-center"
              />
            </div>

            {/* ÍCONES FLUTUANTES (FORA DO OVERFLOW) */}
            <div className="absolute inset-0 pointer-events-none z-[5]">

                <div className="absolute -top-6 left-1/4 w-16 h-16
                bg-gradient-to-br from-pink-500 to-rose-500
                rounded-full flex items-center justify-center
                shadow-lg animate-bounce">
                <Heart className="w-8 h-8 text-white" />
                </div>

                <div className="absolute top-1/3 -right-6 w-[72px] h-[72px]
                bg-gradient-to-br from-blue-500 to-cyan-500
                rounded-full flex items-center justify-center
                shadow-lg animate-pulse">
                <Brain className="w-9 h-9 text-white" />
                </div>

                <div
                className="absolute -bottom-4 -left-4 w-14 h-14
                    bg-gradient-to-br from-yellow-500 to-orange-500
                    rounded-full flex items-center justify-center
                    shadow-lg animate-bounce"
                style={{ animationDelay: "0.2s" }}
                >
                <Star className="w-7 h-7 text-white" />
                </div>

                <div
                className="absolute bottom-1/4 -right-4 w-12 h-12
                    bg-gradient-to-br from-purple-500 to-violet-500
                    rounded-full flex items-center justify-center
                    shadow-lg animate-pulse"
                style={{ animationDelay: "1s" }}
                >
                <Sparkles className="w-6 h-6 text-white" />
                </div>

            </div>

          </div>


          <div data-aos="fade-left" className="space-y-6">
            <h3 className="font-heading text-3xl font-bold text-pink-400">{t.impactTitle}</h3>
            <p className="text-lg text-slate-300 leading-relaxed">
              {t.impactText}
            </p>
            <div className="space-y-3">
              {t.points.map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-400 mt-1 flex-shrink-0" />
                  <span className="text-slate-300">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <PrinciplesGallery items={t.gallery} />
        
      </div>
    </section>
  )
}
