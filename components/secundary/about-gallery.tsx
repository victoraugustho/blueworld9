import {
  Code,
  Users,
  Target,
  Zap,
} from "lucide-react"
import Image from "next/image"

const iconMap = { Code, Users, Target, Zap }

type PrincipleText = { title: string; description: string }

type PrincipleStyle = {
  icon: keyof typeof iconMap
  image?: string
  gradient: string
  borderColor: string
  hoverBorder: string
  iconBg: string
  iconColor: string
  hoverIconBg: string
  shadowColor: string
}

type Principle = PrincipleStyle & PrincipleText

// Textos em dictionaries/*.ts (aboutHome/solutions/benefits.gallery), na mesma ordem.
const principleStyles: PrincipleStyle[] = [
  {
    icon: "Code",
    image: "/webp/about-comp/01.webp",
    gradient: "from-cyan-400/20 to-cyan-600/30",
    borderColor: "border-cyan-600/50",
    hoverBorder: "hover:border-cyan-500",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    hoverIconBg: "group-hover:bg-cyan-500",
    shadowColor: "hover:shadow-cyan-500/20",
  },
  {
    icon: "Users",
    image: "/webp/about-comp/02.webp",
    gradient: "from-cyan-400/20 to-cyan-600/30",
    borderColor: "border-cyan-600/50",
    hoverBorder: "hover:border-cyan-500",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    hoverIconBg: "group-hover:bg-cyan-500",
    shadowColor: "hover:shadow-cyan-500/20",
  },
  {
    icon: "Target",
    image: "/webp/about-comp/03.webp",
    gradient: "from-cyan-400/20 to-cyan-600/30",
    borderColor: "border-cyan-600/50",
    hoverBorder: "hover:border-cyan-500",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    hoverIconBg: "group-hover:bg-cyan-500",
    shadowColor: "hover:shadow-cyan-500/20",
  },
  {
    icon: "Zap",
    image: "/webp/about-comp/04.webp",
    gradient: "from-cyan-400/20 to-cyan-600/30",
    borderColor: "border-cyan-600/50",
    hoverBorder: "hover:border-cyan-500",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    hoverIconBg: "group-hover:bg-cyan-500",
    shadowColor: "hover:shadow-cyan-500/20",
  },
]

function PrincipleCard({ principle }: { principle: Principle }) {
  const Icon = iconMap[principle.icon]

  return (
    <div
      data-aos="fade-up"
      className={`
        flex flex-col h-full
        relative overflow-hidden rounded-2xl
        bg-gradient-to-br ${principle.gradient}
        border ${principle.borderColor} ${principle.hoverBorder}
        backdrop-blur
        transition-all duration-300
        hover:-translate-y-1 ${principle.shadowColor}
      `}
    >
      {principle.image && (
        <div className="relative w-full aspect-[16/09]">
          <Image
            src={principle.image}
            alt={principle.title}
            fill
            sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 30vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
        </div>
      )}

      <div className="p-6 flex flex-col flex-1">
        <div
          className={`mb-4 p-3 ${principle.iconBg} rounded-lg w-fit ${principle.hoverIconBg} transition-all`}
        >
          <Icon className={`w-6 h-6 ${principle.iconColor}`} />
        </div>

        <h3 className="font-heading text-xl font-bold text-white mb-3">
          {principle.title}
        </h3>

        <p className="text-slate-200 leading-relaxed">
          {principle.description}
        </p>
      </div>
    </div>
  )
}

export function PrinciplesGallery({ items }: { items: PrincipleText[] }) {
  const principles: Principle[] = principleStyles.map((style, i) => ({ ...style, ...items[i] }))

  return (
    <>
      <div className="hidden md:grid grid-cols-2 gap-8 items-stretch">
        {principles.map((p, i) => (
          <PrincipleCard key={i} principle={p} />
        ))}
      </div>

      <div className="md:hidden overflow-x-auto pb-2">
        <div className="flex gap-4 snap-x snap-mandatory">
          {principles.map((p, i) => (
            <div key={i} className="min-w-[85%] snap-center">
              <PrincipleCard principle={p} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
