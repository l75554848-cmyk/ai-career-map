import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 启用 standalone 输出模式，便于容器化部署
  output: "standalone",
};

export default nextConfig;
