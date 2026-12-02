import { NextRequest, NextResponse } from "next/server"
import { MAX_BODY_BYTES, createRateLimiter, validateContact } from "@/lib/contact"

// Recebe o formulário de contato e repassa para o n8n pelo servidor.
// A URL do webhook nunca vai para o navegador e é lida em tempo de execução,
// então funciona com a variável passada pelo docker-compose.

const isAllowed = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })

const SITE_HOSTS = new Set(["bw9global.com", "www.bw9global.com"])

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

/**
 * IP do visitante, usado no limite de envios.
 * - TRUSTED_IP_HEADER (ex.: "cf-connecting-ip" com Cloudflare): usa esse cabeçalho.
 * - Padrão: último item do X-Forwarded-For, que é o IP visto pelo proxy reverso do VPS
 *   (itens anteriores podem ter sido inventados pelo próprio visitante).
 */
function clientIp(request: NextRequest) {
  const trustedHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase()
  const trusted = trustedHeader ? request.headers.get(trustedHeader)?.trim() : undefined
  if (trusted) return trusted

  const forwarded = request.headers.get("x-forwarded-for")
  const last = forwarded?.split(",").map((ip) => ip.trim()).filter(Boolean).at(-1)
  return last || request.headers.get("x-real-ip") || "unknown"
}

/** Aceita só envios feitos a partir do próprio site (bloqueia formulários de outros domínios). */
function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin")
  if (!origin) return true // requisições sem Origin não vêm de páginas de outros sites
  let originHost: string
  try {
    originHost = new URL(origin).host
  } catch {
    return false
  }
  const allowed = new Set(SITE_HOSTS)
  for (const header of ["host", "x-forwarded-host"]) {
    const value = request.headers.get(header)?.split(",")[0]?.trim()
    if (value) allowed.add(value)
  }
  return allowed.has(originHost)
}

function webhookUrl() {
  // N8N_WEBHOOK_URL é o nome recomendado. NEXT_PUBLIC_N8N_WEBHOOK_URL continua aceito
  // para não exigir mudança no .env atual do servidor (lido em tempo de execução).
  const env = process.env
  const raw = env.N8N_WEBHOOK_URL || env["NEXT_PUBLIC_N8N_WEBHOOK_URL"]
  if (!raw) return null
  try {
    const url = new URL(raw)
    return url.protocol === "https:" ? url : null
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403)

  const contentType = request.headers.get("content-type") ?? ""
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return json({ ok: false, error: "unsupportedMediaType" }, 415)
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0)
  if (declaredLength > MAX_BODY_BYTES) return json({ ok: false, error: "payloadTooLarge" }, 413)

  if (!isAllowed(clientIp(request))) return json({ ok: false, error: "rateLimited" }, 429)

  const text = await request.text()
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    return json({ ok: false, error: "payloadTooLarge" }, 413)
  }

  let payload: unknown
  try {
    payload = JSON.parse(text)
  } catch {
    return json({ ok: false, error: "invalidJson" }, 400)
  }

  const result = validateContact(payload)
  if (!result.ok) return json({ ok: false, errors: result.errors }, 400)

  // Robô de spam: responde como sucesso, mas não repassa nada.
  if (result.isBot) return json({ ok: true, forwarded: false })

  const url = webhookUrl()
  if (!url) {
    console.warn("[contact] N8N_WEBHOOK_URL não configurada (ou não é https); lead não foi enviado ao n8n.")
    return json({ ok: true, forwarded: false })
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...result.lead, timestamp: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw new Error(`n8n respondeu ${response.status}`)
    return json({ ok: true, forwarded: true })
  } catch (error) {
    // Não registra dados pessoais no log. O visitante ainda segue para o WhatsApp.
    console.error("[contact] Falha ao enviar lead ao n8n:", error instanceof Error ? error.message : error)
    return json({ ok: true, forwarded: false })
  }
}
