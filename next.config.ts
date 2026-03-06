import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "abs.twimg.com" },
      { protocol: "https", hostname: "media.licdn.com" },
    ],
  },
  // Playwright runs server-side only; exclude from client bundle
  serverExternalPackages: ["playwright", "playwright-core"],
};

export default nextConfig;
