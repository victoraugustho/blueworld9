"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Heart, Star, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

// Cargo e texto de cada depoimento ficam em dictionaries/*.ts (impact.testimonials), na mesma ordem.
const people = [
  { name: "Fabiana Vieira", image: "/webp/depoimento-01-fabiana-vieira.webp" },
  { name: "Isabele Brum", image: "/webp/depoimento-02-att.webp" },
  { name: "Francis Mello", image: "/webp/depoimento-03.webp" },
]

type Props = {
  items: { role: string; text: string }[]
  labels: { previous: string; next: string }
}

export function TestimonialsCarousel({ items, labels }: Props) {
  const testimonials = people.map((person, i) => ({ ...person, ...items[i] }))
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const current = testimonials[currentTestimonial]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  return (
    <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl shadow-2xl p-8 md:p-12 backdrop-blur-xl">
      {/* Floating icons around testimonial */}
      <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center animate-bounce">
        <Heart className="w-6 h-6 text-white" />
      </div>
      <div className="absolute -top-2 -right-2 w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
        <Star className="w-5 h-5 text-white" />
      </div>
      <div
        className="absolute -bottom-3 left-1/4 w-8 h-8 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center animate-bounce"
        style={{ animationDelay: "0.2s" }}
      >
        <Sparkles className="w-4 h-4 text-white" />
      </div>

      <div className="flex flex-col items-center text-center">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 rounded-full blur-lg opacity-50 animate-pulse" />
          <img
            src={current.image || "/placeholder.svg"}
            alt={current.name}
            className="relative w-24 h-24 rounded-full object-cover border-4 border-slate-700"
          />
        </div>
        <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-6 italic">
          "{current.text}"
        </p>
        <div>
          <p className="font-heading font-bold text-xl bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            {current.name}
          </p>
          <p className="text-slate-300 font-medium">{current.role}</p>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Button
          variant="outline"
          size="icon"
          onClick={prevTestimonial}
          aria-label={labels.previous}
          className="rounded-full bg-slate-700/50 border-slate-600 hover:border-cyan-400 hover:bg-cyan-400/20 text-slate-300 hover:text-cyan-400 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={nextTestimonial}
          aria-label={labels.next}
          className="rounded-full bg-slate-700/50 border-slate-600 hover:border-cyan-400 hover:bg-cyan-400/20 text-slate-300 hover:text-cyan-400 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex justify-center gap-2 mt-4">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentTestimonial(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentTestimonial
                ? "bg-gradient-to-r from-cyan-400 to-blue-400 w-8"
                : "bg-slate-600 w-2"
            }`}
          />
        ))}
      </div>
    </div>
  )
}
