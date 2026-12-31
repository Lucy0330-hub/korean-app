import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // `import text from "./file.md?raw"` returns the file as a string, bundled at build time.
      // Vitest (Vite) supports `?raw` natively, so tests use the same import.
      "*.md": {
        condition: { query: "?raw" },
        type: "text",
      },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
