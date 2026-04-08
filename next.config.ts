import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow embedding in iframes (needed for GHL custom tab)
  async headers() {
    return [
      {
        // Allow the shared dashboard pages to be embedded in iframes
        source: "/share/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "ALLOWALL",
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors *",
          },
        ],
      },
      {
        // Allow API routes to be called from GHL
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, x-sync-secret",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
