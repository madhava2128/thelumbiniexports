import type { NextConfig } from "next";
import { permanentRedirects } from "./src/content/redirects";

const nextConfig: NextConfig = {
  /* config options here */
  trailingSlash: false,
  skipTrailingSlashRedirect: true,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 31536000,
  },
  outputFileTracingIncludes: {
    "/verify/**": ["./data/**/*"],
    "/api/verify/**": ["./data/**/*"],
  },
  async redirects() {
    return permanentRedirects;
  },
  async headers() {
    return [
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/icon",
        destination: "/brand/favicon.png",
      },
    ];
  },
};

export default nextConfig;
