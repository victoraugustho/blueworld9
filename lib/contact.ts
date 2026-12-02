// Validação do formulário de contato, compartilhada pela API e pelos testes.
// Não importe nada do Next aqui.

export const CONTACT_FIELDS = ["name", "school", "city", "phone", "email", "message"] as const
export type ContactField = (typeof CONTACT_FIELDS)[number]

export const CONTACT_LIMITS: Record<ContactField, number> = {
  name: 120,
  school: 160,
  city: 120,
  phone: 40,
  email: 254,
  message: 2000,
}

/** Tamanho máximo do corpo da requisição, em bytes. */
export const MAX_BODY_BYTES = 16 * 1024

export type ContactErrorCode = "required" | "invalid" | "tooLong"

export type ContactLead = Record<ContactField, string> & { language: "pt-BR" | "es" }

export type ContactValidation =
  | { ok: true; lead: ContactLead; isBot: boolean }
  | { ok: false; errors: Partial<Record<ContactField, ContactErrorCode>> }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9+()\-.\s]{6,40}$/
// Remove caracteres de controle (mantém quebras de linha só na mensagem).
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const CONTROL_CHARS_AND_NEWLINES = /[\u0000-\u001F\u007F]/g

function clean(value: string, allowNewlines: boolean) {
  return value.replace(allowNewlines ? CONTROL_CHARS : CONTROL_CHARS_AND_NEWLINES, " ").trim()
}

export function validateContact(input: unknown): ContactValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: Object.fromEntries(CONTACT_FIELDS.map((f) => [f, "required"])) }
  }

  const data = input as Record<string, unknown>
  const errors: Partial<Record<ContactField, ContactErrorCode>> = {}
  const lead = {} as Record<ContactField, string>

  for (const field of CONTACT_FIELDS) {
    const raw = data[field]
    if (raw !== undefined && raw !== null && typeof raw !== "string") {
      errors[field] = "invalid"
      continue
    }
    const value = clean(raw ?? "", field === "message")
    if (!value) errors[field] = "required"
    else if (value.length > CONTACT_LIMITS[field]) errors[field] = "tooLong"
    lead[field] = value
  }

  if (!errors.email && !EMAIL_RE.test(lead.email)) errors.email = "invalid"
  if (!errors.phone && !PHONE_RE.test(lead.phone)) errors.phone = "invalid"

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  // Campo "website" fica escondido no formulário: pessoas não preenchem, robôs de spam sim.
  const honeypot = data.website
  const isBot = typeof honeypot === "string" ? honeypot.trim() !== "" : honeypot != null

  return {
    ok: true,
    isBot,
    lead: { ...lead, language: data.language === "es" ? "es" : "pt-BR" },
  }
}

/** Limite simples de envios por IP (em memória, por instância do servidor). */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>()

  return function isAllowed(key: string, now = Date.now()) {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    recent.push(now)
    hits.set(key, recent)

    if (hits.size > maxKeys) {
      for (const [k, times] of hits) {
        if (times.every((t) => now - t >= windowMs)) hits.delete(k)
      }
      // Se ainda estiver cheio (ataque com muitos IPs), descarta os mais antigos.
      while (hits.size > maxKeys) hits.delete(hits.keys().next().value as string)
    }

    return recent.length <= limit
  }
}
