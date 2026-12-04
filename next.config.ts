import type { NextConfig } from "next";

const root = process.cwd();

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: root,
  serverExternalPackages: ["better-sqlite3"],
  turbopack: {
    root,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
