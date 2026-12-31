import type { NextConfig } from "next";

// This branch runs as a Node.js server (next start) on the VPS, with a
// PostgreSQL database behind it. The GitHub Pages static export lives on main.
const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: "",
  },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
