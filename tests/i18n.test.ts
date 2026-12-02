// Testes unitários das regras de idioma (lib/i18n.ts).
// Rodar: npm test   (Node 22.6+ executa TypeScript direto com --experimental-strip-types)
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  localeFromAcceptLanguage,
  localeFromCountry,
  localizeHref,
  stripLocalePrefix,
} from "../lib/i18n.ts"

test("Accept-Language: espanhol de qualquer país vira es", () => {
  assert.equal(localeFromAcceptLanguage("es-UY,es;q=0.9"), "es")
  assert.equal(localeFromAcceptLanguage("es-PE"), "es")
  assert.equal(localeFromAcceptLanguage("es"), "es")
})

test("Accept-Language: respeita a ordem de preferência (q)", () => {
  assert.equal(localeFromAcceptLanguage("pt-BR,pt;q=0.9,es;q=0.8"), "pt-BR")
  assert.equal(localeFromAcceptLanguage("en-US,en;q=0.9,es;q=0.8"), "es")
  assert.equal(localeFromAcceptLanguage("es;q=0.5,pt;q=0.9"), "pt-BR")
})

test("Accept-Language: sem pt/es, vazio ou inválido não decide", () => {
  assert.equal(localeFromAcceptLanguage("en-US,en;q=0.9"), null)
  assert.equal(localeFromAcceptLanguage(""), null)
  assert.equal(localeFromAcceptLanguage(null), null)
  assert.equal(localeFromAcceptLanguage("es;q=0"), null)
  assert.equal(localeFromAcceptLanguage(";;;,,,"), null)
})

test("País: hispânicos viram es, lusófonos pt-BR, outros null", () => {
  for (const c of ["UY", "PY", "PE", "AR", "MX", "es", " cl "]) assert.equal(localeFromCountry(c), "es", c)
  for (const c of ["BR", "PT"]) assert.equal(localeFromCountry(c), "pt-BR", c)
  for (const c of ["US", "FR", "", null, "XX"]) assert.equal(localeFromCountry(c), null, String(c))
})

test("localizeHref: prefixa /es só em links internos", () => {
  assert.equal(localizeHref("pt-BR", "/impacto"), "/impacto")
  assert.equal(localizeHref("es", "/"), "/es")
  assert.equal(localizeHref("es", "/impacto"), "/es/impacto")
  assert.equal(localizeHref("es", "/#contato"), "/es#contato")
  assert.equal(localizeHref("es", "https://wa.me/55"), "https://wa.me/55")
  assert.equal(localizeHref("es", "mailto:a@b.com"), "mailto:a@b.com")
})

test("stripLocalePrefix: remove só prefixos de idioma", () => {
  assert.equal(stripLocalePrefix("/es"), "/")
  assert.equal(stripLocalePrefix("/es/impacto"), "/impacto")
  assert.equal(stripLocalePrefix("/pt-BR/sobre"), "/sobre")
  assert.equal(stripLocalePrefix("/escolas"), "/escolas")
  assert.equal(stripLocalePrefix("/impacto"), "/impacto")
})
