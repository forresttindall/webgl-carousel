import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // a package-lock.json higher up the disk otherwise confuses root detection
  turbopack: { root: __dirname },
  // don't write AGENTS.md into the repo on every `next dev`
  agentRules: false,
  experimental: { agentUpgrade: false },
  // URLs the current zaxlabs.com (Webflow) has in its sitemap, so search results and old links keep working after the move
  async redirects() {
    return [
      { source: "/for-business", destination: "/business", permanent: true },
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/projects/:slug*", destination: "/#work", permanent: true },
    ];
  },
};

export default nextConfig;
