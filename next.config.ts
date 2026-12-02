import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // 404 para URLs fora dos idiomas (app/global-not-found.tsx), já que o layout raiz fica em app/[lang].
    globalNotFound: true,
  },
};

export default nextConfig;
