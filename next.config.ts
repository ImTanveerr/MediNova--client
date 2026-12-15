import type { NextConfig } from "next";

/*
 * Security headers for every page (see the Next.js "Content Security Policy" guide).
 * The policy lists where the browser may load things from:
 *   - scripts and styles: only this site (inline allowed: Next.js and the theme script need it);
 *   - images: this site, Cloudinary (uploaded photos) and Google (Google sign-in avatars);
 *   - network calls: this site and the backend API (live queue stream, browser alerts);
 *   - no plugins, no <base> tricks, and no other site may show MediNova inside a frame.
 */
const isDev = process.env.NODE_ENV !== "production";
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_BASE_URL ?? "").origin;
  } catch {
    return "";
  }
})();

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin}${isDev ? " ws: wss:" : ""}`.trim(),
  "worker-src 'self'",
  "manifest-src 'self'",
  "media-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Older browsers that don't read frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Tell browsers to use HTTPS only; skipped locally, where the site runs on plain http.
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in every response.
  poweredByHeader: false,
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
      { source: "/:path*", headers: securityHeaders },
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
