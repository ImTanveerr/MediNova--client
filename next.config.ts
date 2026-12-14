import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // `radix-ui` is one package that re-exports ~60 primitives. Next only rewrites imports for the
    // libraries on its built-in list (lucide-react, date-fns, recharts, ...), so without this every
    // file importing from "radix-ui" makes the dev server compile the whole library. Listing it
    // here means each page only compiles the primitives it actually uses.
    optimizePackageImports: ["radix-ui"],
    // Server actions accept 1 MB by default; medical and lab reports may be up to 10 MB.
    serverActions: { bodySizeLimit: "12mb" },
  },
  // The push service worker must never be cached, or users keep an old version. Headers follow
  // the Next.js PWA guide.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
