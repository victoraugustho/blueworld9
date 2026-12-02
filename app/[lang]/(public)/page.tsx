import dynamic from "next/dynamic"
import { HeroSection } from "@/components/hero-section"
import { AboutHomeSection } from "@/components/about-home-section"
import { SolutionsSection } from "@/components/solutions-section"
import { BenefitsSection } from "@/components/benefits-section"
import { Footer } from "@/components/footer"
import { SectionDivider } from "@/components/section-divider"
import { getDictionaryFor, pageMetadata } from "@/lib/dictionaries"
import { hasLocale } from "@/lib/i18n"
import { notFound } from "next/navigation"

const SchoolsSectionUnits = dynamic(
  () => import("@/components/schools-section-units").then((mod) => mod.SchoolsSectionUnits),
  {
    loading: () => <SectionPlaceholder id="unidades" />,
  },
)

const ContactSection = dynamic(
  () => import("@/components/contact-section").then((mod) => mod.ContactSection),
  {
    loading: () => <SectionPlaceholder id="contato" />,
  },
)

function SectionPlaceholder({ id }: { id: string }) {
  return (
    <section id={id} className="relative py-20 md:py-32 cv-auto">
      <div className="container mx-auto px-6">
        <div className="h-40 rounded-2xl bg-white/5 border border-white/10 backdrop-blur animate-pulse" />
      </div>
    </section>
  )
}

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params
  return hasLocale(lang) ? pageMetadata(lang, "/") : {}
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = getDictionaryFor(lang)

  return (
    <main className="min-h-screen">
      <HeroSection />
      <AboutHomeSection />
      <SectionDivider variant="gradient" />
      <SchoolsSectionUnits t={dict.schoolsUnits} />
      <SectionDivider variant="default" />
      <SolutionsSection />
      <SectionDivider variant="gradient" />
      <BenefitsSection />
      <SectionDivider variant="default" />
      <ContactSection t={dict.contact} locale={lang} />
      <Footer />
    </main>
  )
}
