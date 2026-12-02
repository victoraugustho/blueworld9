import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy: o navegador só carrega o que está listado aqui.
// - Scripts e estilos só do próprio site ('unsafe-inline' é exigido pelo Next em páginas estáticas;
//   nonces obrigariam a renderizar cada página no servidor a cada acesso).
// - Iframes só do YouTube (vídeos das páginas Para Escolas e Impacto).
// - O formulário envia para /api/contact (mesmo site); o webhook do n8n fica só no servidor.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // HTTPS obrigatório por 2 anos. Não inclui subdomínios para não afetar outros serviços do domínio.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Bloqueia recursos que o site não usa. Autoplay, fullscreen e picture-in-picture
  // continuam liberados porque os vídeos do YouTube precisam deles.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()",
  },
  // Isola a janela do site; "allow-popups" mantém o WhatsApp abrindo em nova aba.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Gera um servidor enxuto em .next/standalone (imagem Docker menor, sem dependências de desenvolvimento).
  output: "standalone",
  // Não anuncia "X-Powered-By: Next.js".
  poweredByHeader: false,
  experimental: {
    // 404 para URLs fora dos idiomas (app/global-not-found.tsx), já que o layout raiz fica em app/[lang].
    globalNotFound: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
