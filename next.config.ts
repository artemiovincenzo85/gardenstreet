import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel сам управляет сборкой — не используем standalone
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Картинки не оптимизируем (для совместимости с serverless)
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
