import type { NextConfig } from "next";
import { DEFAULT_API_URL } from "./next.config.constants";
import { API_PREFIX } from "./src/constants";

// Read when the server starts in dev and at build time for production.
const apiUrl = process.env.API_URL ?? DEFAULT_API_URL;

const nextConfig: NextConfig = {
  // Agent instructions live in the repository's root AGENTS.md; keep `next dev` from adding its own.
  agentRules: false,
  experimental: { agentUpgrade: false },

  // The browser calls same-origin /api/*, so the backend needs no CORS setup.
  async rewrites() {
    return [{ source: `${API_PREFIX}/:path*`, destination: `${apiUrl}/:path*` }];
  },
};

export default nextConfig;
