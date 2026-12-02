"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Mail, MapPin, Instagram, Linkedin, Youtube, Phone, Send, Sparkles, Rocket, Star, Heart } from "lucide-react"
import type { Dictionary } from "@/dictionaries/pt-BR"
import type { Locale } from "@/lib/i18n"
import { CONTACT_LIMITS, type ContactErrorCode, type ContactField } from "@/lib/contact"

type Props = {
  t: Dictionary["contact"]
  locale: Locale
}

function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "")
}

export function ContactSection({ t, locale }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    school: "",
    city: "",
    phone: "",
    email: "",
    message: "",
  })

  // Campo isca para robôs de spam (fica invisível para pessoas).
  const [website, setWebsite] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = t.errors.name
    if (!formData.school.trim()) newErrors.school = t.errors.school
    if (!formData.city.trim()) newErrors.city = t.errors.city
    if (!formData.phone.trim()) newErrors.phone = t.errors.phone
    if (!formData.email.trim()) {
      newErrors.email = t.errors.email
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t.errors.emailInvalid
    }
    if (!formData.message.trim()) newErrors.message = t.errors.message

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      // O servidor valida e repassa ao n8n; a URL do webhook não fica exposta no navegador.
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, website, language: locale }),
      })

      if (response.status === 429) {
        alert(t.errors.rateLimit)
        return
      }

      if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as {
          errors?: Partial<Record<ContactField, ContactErrorCode>>
        }
        if (body.errors && Object.keys(body.errors).length > 0) {
          setErrors(serverErrorMessages(body.errors))
          return
        }
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      // Abre o WhatsApp com a mensagem preenchida
      const whatsappNumber = "556292752970"
      const whatsappMessage = encodeURIComponent(fillTemplate(t.whatsappMessage, formData))
      window.open(`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`, "_blank", "noopener,noreferrer")

      // Reset form
      setFormData({ name: "", school: "", city: "", phone: "", email: "", message: "" })
      setErrors({})
    } catch (error) {
      console.error("Error submitting form:", error)
      alert(t.errors.submit)
    } finally {
      setIsLoading(false)
    }
  }

  const serverErrorMessages = (codes: Partial<Record<ContactField, ContactErrorCode>>) => {
    const messages: Record<string, string> = {}
    for (const [field, code] of Object.entries(codes) as [ContactField, ContactErrorCode][]) {
      if (code === "tooLong") messages[field] = t.errors.tooLong
      else if (code === "invalid") messages[field] = field === "email" ? t.errors.emailInvalid : t.errors.invalid
      else messages[field] = t.errors[field]
    }
    return messages
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" })
    }
  }

  return (
    <section
      id="contato"
      className="relative py-20 md:py-32 overflow-hidden cv-auto"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Icons */}
        <Send
          className="absolute top-20 left-[10%] w-8 h-8 text-cyan-400/30 animate-bounce"
          style={{ animationDelay: "0s", animationDuration: "3s" }}
        />
        <Mail
          className="absolute top-40 right-[15%] w-10 h-10 text-orange-400/30 animate-bounce"
          style={{ animationDelay: "0.5s", animationDuration: "3.5s" }}
        />
        <Heart
          className="absolute bottom-32 left-[20%] w-6 h-6 text-pink-400/30 animate-bounce"
          style={{ animationDelay: "1s", animationDuration: "2.5s" }}
        />
        <Star
          className="absolute top-[30%] right-[25%] w-7 h-7 text-yellow-400/30 animate-bounce"
          style={{ animationDelay: "1.5s", animationDuration: "3s" }}
        />
        <Sparkles
          className="absolute bottom-40 right-[10%] w-8 h-8 text-purple-400/30 animate-bounce"
          style={{ animationDelay: "2s", animationDuration: "2.8s" }}
        />
        <Rocket
          className="absolute top-[60%] left-[15%] w-9 h-9 text-blue-400/30 animate-bounce"
          style={{ animationDelay: "0.8s", animationDuration: "3.2s" }}
        />

        {/* Gradient Orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div data-aos="fade-up" className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="font-heading font-bold text-4xl md:text-6xl bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-6">
            {t.title}
          </h2>
          <p className="text-lg md:text-xl text-white/80 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div data-aos="fade-right" className="bg-slate-800/50 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Isca anti-spam: escondida de pessoas e leitores de tela. */}
              <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.name}
                </label>
                <Input
                  id="name"
                  name="name"
                  maxLength={CONTACT_LIMITS.name}
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.placeholders.name}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="school" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.school}
                </label>
                <Input
                  id="school"
                  name="school"
                  maxLength={CONTACT_LIMITS.school}
                  type="text"
                  value={formData.school}
                  onChange={handleChange}
                  placeholder={t.placeholders.school}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.school && <p className="text-red-400 text-sm mt-1">{errors.school}</p>}
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.city}
                </label>
                <Input
                  id="city"
                  name="city"
                  maxLength={CONTACT_LIMITS.city}
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder={t.placeholders.city}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.city && <p className="text-red-400 text-sm mt-1">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.phone}
                </label>
                <Input
                  id="phone"
                  name="phone"
                  maxLength={CONTACT_LIMITS.phone}
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t.placeholders.phone}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.email}
                </label>
                <Input
                  id="email"
                  name="email"
                  maxLength={CONTACT_LIMITS.email}
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t.placeholders.email}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-white/90 mb-2">
                  {t.fields.message}
                </label>
                <Textarea
                  id="message"
                  name="message"
                  maxLength={CONTACT_LIMITS.message}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t.placeholders.message}
                  rows={4}
                  className="bg-slate-900/50 border-white/10 text-white placeholder:text-white/40"
                />
                {errors.message && <p className="text-red-400 text-sm mt-1">{errors.message}</p>}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold"
                size="lg"
              >
                {isLoading ? t.sending : t.submit}
              </Button>
            </form>
          </div>

          <div data-aos="fade-left" className="space-y-8">
            <div className="bg-slate-800/50 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-8">
              <h3 className="font-heading font-bold text-2xl text-cyan-400 mb-6">{t.infoTitle}</h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">{t.email}</p>
                    <a
                      href="mailto:contato@bw9global.com"
                      className="text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      contato@bw9global.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">{t.whatsapp}</p>
                    <a
                      href="https://wa.me/556292752970"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-400 hover:text-orange-300 transition-colors"
                    >
                      +55 (62) 99275-2970
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">{t.locationLabel}</p>
                    <p className="text-white/70">{t.location}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-8">
              <h3 className="font-heading font-bold text-2xl text-purple-400 mb-6">{t.social}</h3>

              <div className="flex gap-4">
                <a
                  href="https://www.instagram.com/blueworld9_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                  <Instagram className="w-7 h-7 text-white" />
                </a>
                <a
                  href="https://www.youtube.com/@BW9Global"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                  <Youtube className="w-7 h-7 text-white" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
