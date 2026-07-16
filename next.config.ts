import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/works", destination: "/research", permanent: true },
      { source: "/works/:slug", destination: "/research/:slug", permanent: true },
      { source: "/journal", destination: "/knowledge", permanent: true },
      { source: "/journal/:slug", destination: "/knowledge/:slug", permanent: true },
      { source: "/atlas-prototype", destination: "/atlas", permanent: true },
      { source: "/knowledge-graph-prototype", destination: "/knowledge", permanent: true },
    ];
  },
};

export default nextConfig;
