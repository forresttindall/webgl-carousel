import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // a package-lock.json higher up the disk otherwise confuses root detection
  turbopack: { root: __dirname },
  // don't write AGENTS.md into the repo on every `next dev`
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
