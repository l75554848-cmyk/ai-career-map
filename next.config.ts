import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel 自动处理 SSR/API Routes，不需要 output 设置
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
