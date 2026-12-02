import { Inter, DM_Sans } from "next/font/google"

// Fontes declaradas uma única vez e reutilizadas pelo layout e pelo 404 global.
export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})

export const dm = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-heading",
  display: "swap",
})
