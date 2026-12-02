import { notFound } from "next/navigation"

// Qualquer caminho desconhecido dentro de um idioma (ex.: /es/xyz) cai aqui
// e mostra a página 404 traduzida de app/[lang]/not-found.tsx.
export default function CatchAll() {
  notFound()
}
