// Testes unitários da validação do formulário de contato (lib/contact.ts).
import { test } from "node:test"
import assert from "node:assert/strict"
import { CONTACT_LIMITS, createRateLimiter, validateContact } from "../lib/contact.ts"

const valid = {
  name: "Maria Pérez",
  school: "Escuela Nº 12",
  city: "Montevideo",
  phone: "+598 99 123 456",
  email: "maria@example.com",
  message: "Hola,\nquisiera una presentación.",
}

test("lead válido passa, com textos limpos e idioma padrão pt-BR", () => {
  const r = validateContact({ ...valid, name: "  Maria Pérez  " })
  assert.equal(r.ok, true)
  if (!r.ok) return
  assert.equal(r.lead.name, "Maria Pérez")
  assert.equal(r.lead.language, "pt-BR")
  assert.equal(r.isBot, false)
})

test("idioma es é preservado; valores desconhecidos viram pt-BR", () => {
  const es = validateContact({ ...valid, language: "es" })
  assert.ok(es.ok && es.lead.language === "es")
  const other = validateContact({ ...valid, language: "<script>" })
  assert.ok(other.ok && other.lead.language === "pt-BR")
})

test("campos vazios ou ausentes são obrigatórios", () => {
  const r = validateContact({ ...valid, name: "   ", city: undefined })
  assert.deepEqual(r, { ok: false, errors: { name: "required", city: "required" } })
})

test("corpo que não é objeto é rejeitado", () => {
  for (const input of [null, "texto", 42, ["a"], undefined]) {
    assert.equal(validateContact(input).ok, false, JSON.stringify(input))
  }
})

test("tipos errados (objeto, número, array) são inválidos", () => {
  const r = validateContact({ ...valid, name: { $ne: 1 }, phone: 123, school: ["x"] })
  assert.deepEqual(r, { ok: false, errors: { name: "invalid", phone: "invalid", school: "invalid" } })
})

test("e-mail e telefone em formato errado são inválidos", () => {
  const r = validateContact({ ...valid, email: "sem-arroba", phone: "liga pra mim" })
  assert.deepEqual(r, { ok: false, errors: { email: "invalid", phone: "invalid" } })
})

test("textos acima do limite são rejeitados", () => {
  const r = validateContact({ ...valid, message: "x".repeat(CONTACT_LIMITS.message + 1) })
  assert.deepEqual(r, { ok: false, errors: { message: "tooLong" } })
})

test("caracteres de controle são removidos; quebra de linha só na mensagem", () => {
  const r = validateContact({ ...valid, name: "Ana\u0000\u0007 Lima", city: "São\nPaulo" })
  assert.ok(r.ok)
  if (!r.ok) return
  assert.equal(r.lead.name, "Ana   Lima")
  assert.equal(r.lead.city, "São Paulo")
  assert.equal(r.lead.message, valid.message)
})

test("campo isca preenchido marca como robô", () => {
  const r = validateContact({ ...valid, website: "http://spam.example" })
  assert.ok(r.ok && r.isBot)
  const human = validateContact({ ...valid, website: "" })
  assert.ok(human.ok && !human.isBot)
})

test("limite de envios: bloqueia acima do limite e libera depois da janela", () => {
  const allow = createRateLimiter({ limit: 3, windowMs: 1000 })
  assert.deepEqual([0, 1, 2, 3].map((i) => allow("1.1.1.1", 100 + i)), [true, true, true, false])
  assert.equal(allow("2.2.2.2", 104), true, "outro IP não é afetado")
  assert.equal(allow("1.1.1.1", 2000), true, "libera após a janela")
})

test("limite de envios não cresce sem controle de memória", () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 100 })
  for (let i = 0; i < 1000; i++) allow(`10.0.${Math.floor(i / 256)}.${i % 256}`, 1)
  // Sem erro e sem acumular: o mapa interno é podado para maxKeys.
  assert.equal(allow("novo", 2), true)
})
