// Testes de ponta a ponta contra o site rodando (next start ou container Docker).
// Rodar: BASE_URL=http://localhost:3000 npm run test:e2e
import { test, describe } from "node:test"
import assert from "node:assert/strict"

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "")
const PAGES = ["/", "/sobre", "/para-escolas", "/impacto", "/equipe", "/bio"]

// IPs fictícios (faixa de documentação IPv6) únicos por execução, para o limite de envios
// do servidor não carregar estado de uma execução para a outra.
const RUN_ID = Math.floor(Math.random() * 0xffff).toString(16)
const ip = (n) => ({ "x-forwarded-for": `2001:db8:${RUN_ID}::${n}` })

// Toda resposta tem o corpo lido aqui: corpos não consumidos prendem conexões do
// cliente HTTP do Node (undici) e podem travar os testes seguintes.
async function request(url, init) {
  const res = await fetch(url, { redirect: "manual", ...init })
  const text = await res.text()
  return {
    status: res.status,
    headers: res.headers,
    text: async () => text,
    json: async () => JSON.parse(text),
  }
}

function get(path, headers = {}) {
  return request(BASE + path, { headers })
}

function postContact(body, headers = {}) {
  return request(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  })
}

const validLead = {
  name: "Teste Automatizado",
  school: "Escola Teste",
  city: "Montevideo",
  phone: "+598 99 123 456",
  email: "teste@example.com",
  message: "Mensagem de teste automatizado.",
  website: "",
}

describe("Idioma e redirecionamento", () => {
  const cases = [
    ["navegador pt-BR fica em português", "/", { "accept-language": "pt-BR,pt;q=0.9" }, 200, null],
    ["navegador es-UY vai para /es", "/", { "accept-language": "es-UY,es;q=0.9" }, 307, "/es"],
    ["navegador es-PE mantém a página", "/impacto", { "accept-language": "es-PE" }, 307, "/es/impacto"],
    ["inglês com espanhol em 2º vai para /es", "/", { "accept-language": "en-US,en;q=0.9,es;q=0.8" }, 307, "/es"],
    ["só inglês fica em português", "/", { "accept-language": "en-US" }, 200, null],
    ["país PY (Cloudflare) vai para /es", "/sobre", { "cf-ipcountry": "PY", "accept-language": "en" }, 307, "/es/sobre"],
    ["país BR com navegador es fica em pt", "/", { "cf-ipcountry": "BR", "accept-language": "es" }, 200, null],
    ["cookie pt-BR vence o navegador", "/", { cookie: "NEXT_LOCALE=pt-BR", "accept-language": "es" }, 200, null],
    ["cookie es vence o navegador", "/equipe", { cookie: "NEXT_LOCALE=es", "accept-language": "pt-BR" }, 307, "/es/equipe"],
    ["Googlebot não é redirecionado", "/", { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)", "accept-language": "es" }, 200, null],
    ["/pt-BR/... redireciona para a raiz", "/pt-BR/impacto", {}, 308, "/impacto"],
    ["seletor ?lang=es", "/impacto?lang=es", {}, 307, "/es/impacto"],
    ["seletor ?lang=pt-BR a partir de /es", "/es/impacto?lang=pt-BR", {}, 307, "/impacto"],
  ]

  for (const [name, path, headers, status, location] of cases) {
    test(name, async () => {
      const res = await get(path, headers)
      assert.equal(res.status, status)
      if (location) assert.equal(new URL(res.headers.get("location"), BASE).pathname, location)
    })
  }

  test("seletor grava o cookie NEXT_LOCALE", async () => {
    const res = await get("/?lang=es")
    assert.match(res.headers.get("set-cookie") ?? "", /NEXT_LOCALE=es/)
  })

  test("valor de idioma inválido no seletor é ignorado", async () => {
    const res = await get("/?lang=<script>", { "accept-language": "pt-BR" })
    assert.equal(res.status, 200)
    assert.doesNotMatch(res.headers.get("set-cookie") ?? "", /NEXT_LOCALE/)
  })
})

describe("Páginas nos dois idiomas", () => {
  for (const page of PAGES) {
    test(`pt-BR ${page}`, async () => {
      const res = await get(page, { "accept-language": "pt-BR" })
      assert.equal(res.status, 200)
      assert.match(await res.text(), /<html lang="pt-BR"/)
    })
    test(`es ${page}`, async () => {
      const res = await get(page === "/" ? "/es" : `/es${page}`)
      assert.equal(res.status, 200)
      const html = await res.text()
      assert.match(html, /<html lang="es"/)
      assert.match(html, /hrefLang="es"/)
    })
  }

  test("página inexistente devolve 404 nos dois idiomas", async () => {
    assert.equal((await get("/nao-existe", { "accept-language": "pt-BR" })).status, 404)
    assert.equal((await get("/es/no-existe")).status, 404)
  })

  test("sitemap.xml lista as duas versões", async () => {
    const xml = await (await get("/sitemap.xml")).text()
    assert.match(xml, /https:\/\/bw9global\.com\/es\/impacto/)
    assert.match(xml, /https:\/\/bw9global\.com\/impacto/)
  })
})

describe("Cabeçalhos de segurança", () => {
  for (const path of ["/", "/es", "/sitemap.xml", "/favicon.svg"]) {
    test(`presentes em ${path}`, async () => {
      const res = await get(path, { "accept-language": "pt-BR" })
      const h = res.headers
      assert.equal(h.get("x-powered-by"), null, "não deve expor x-powered-by")
      assert.equal(h.get("x-content-type-options"), "nosniff")
      assert.equal(h.get("x-frame-options"), "DENY")
      assert.equal(h.get("referrer-policy"), "strict-origin-when-cross-origin")
      assert.match(h.get("strict-transport-security") ?? "", /max-age=\d{7,}/)
      assert.match(h.get("permissions-policy") ?? "", /camera=\(\)/)
      assert.equal(h.get("cross-origin-opener-policy"), "same-origin-allow-popups")
      const csp = h.get("content-security-policy") ?? ""
      for (const directive of [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
      ]) {
        assert.ok(csp.includes(directive), `CSP sem: ${directive}`)
      }
      assert.ok(!/script-src[^;]*'unsafe-eval'/.test(csp), "CSP de produção não pode ter unsafe-eval")
    })
  }
})

describe("Formulário de contato (/api/contact)", () => {
  test("lead válido é aceito", async () => {
    const res = await postContact(validLead, ip(10))
    assert.equal(res.status, 200)
    assert.equal((await res.json()).ok, true)
  })

  test("campos obrigatórios vazios devolvem 400 com os erros", async () => {
    const res = await postContact({ ...validLead, name: " ", email: "" }, ip(11))
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.deepEqual(Object.keys(body.errors).sort(), ["email", "name"])
  })

  test("e-mail inválido devolve 400", async () => {
    const res = await postContact({ ...validLead, email: "nao-e-email" }, ip(12))
    assert.equal(res.status, 400)
  })

  test("texto acima do limite devolve 400", async () => {
    const res = await postContact({ ...validLead, message: "x".repeat(5000) }, ip(13))
    assert.equal(res.status, 400)
  })

  test("campos extras e tipos errados não passam", async () => {
    const res = await postContact({ ...validLead, name: { $ne: 1 } }, ip(14))
    assert.equal(res.status, 400)
  })

  test("JSON malformado devolve 400", async () => {
    const res = await postContact("{nao-json", ip(15))
    assert.equal(res.status, 400)
  })

  test("corpo muito grande devolve 413", async () => {
    const res = await postContact(JSON.stringify({ ...validLead, pad: "x".repeat(40_000) }), {
      ...ip(16),
    })
    assert.equal(res.status, 413)
  })

  test("robô que preenche o campo oculto recebe ok, mas nada é enviado", async () => {
    const res = await postContact({ ...validLead, website: "http://spam.example" }, ip(17))
    assert.equal(res.status, 200)
    assert.equal((await res.json()).forwarded, false)
  })

  test("Content-Type diferente de JSON devolve 415", async () => {
    const res = await request(`${BASE}/api/contact`, {
      method: "POST",
      headers: { "content-type": "text/plain", ...ip(18) },
      body: JSON.stringify(validLead),
    })
    assert.equal(res.status, 415)
  })

  test("POST de outro site (Origin diferente) é bloqueado", async () => {
    const res = await postContact(validLead, { origin: "https://site-malicioso.example", ...ip(19) })
    assert.equal(res.status, 403)
  })

  test("GET não é permitido", async () => {
    const res = await get("/api/contact")
    assert.equal(res.status, 405)
  })

  test("limite de envios por IP devolve 429", async () => {
    const statuses = []
    for (let i = 0; i < 8; i++) statuses.push((await postContact(validLead, ip(99))).status)
    assert.ok(statuses.slice(0, 5).every((s) => s === 200), `primeiros envios: ${statuses}`)
    assert.equal(statuses.at(-1), 429)
  })
})

describe("Código enviado ao navegador", () => {
  test("não contém o webhook de exemplo nem a URL do n8n", async () => {
    const html = await (await get("/", { "accept-language": "pt-BR" })).text()
    const chunks = [...new Set(html.match(/\/_next\/static\/chunks\/[^"]+\.js/g) ?? [])]
    assert.ok(chunks.length > 0)
    for (const chunk of chunks) {
      const js = await (await get(chunk)).text()
      assert.ok(!js.includes("your-n8n-instance"), `${chunk} contém o webhook de exemplo`)
      assert.ok(!/webhook\/contact/.test(js), `${chunk} contém URL de webhook`)
    }
  })
})
