import type { NextConfig } from "next";

// STATIC_BASE=/adida/v3 npm run build -> a static export in out/ for GitHub Pages
const base = process.env.STATIC_BASE;

const nextConfig: NextConfig = {
  ...(base && {
    output: "export" as const,
    basePath: base,
    trailingSlash: true,
    images: { loader: "custom" as const, loaderFile: "./src/lib/imageLoader.ts" },
    env: { NEXT_PUBLIC_BASE: base },
  }),
  // not supported together with a static export
  cacheComponents: !base,
  partialPrefetching: !base,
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
