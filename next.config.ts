import type { NextConfig } from "next";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/verification", destination: `${apiBaseUrl}/api/v1/verify` },
      { source: "/api/verification/:id", destination: `${apiBaseUrl}/api/v1/jobs/:id` },
      { source: "/api/verification/:id/vote", destination: `${apiBaseUrl}/api/v1/jobs/:id/vote` },
      { source: "/api/recent-verifications", destination: `${apiBaseUrl}/api/v1/jobs` },
    ];
  },
};

export default nextConfig;
