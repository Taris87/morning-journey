import type { NextConfig } from "next";

const securityHeaders = [
  // Only this site may embed its pages (the desk scene embeds /[lang]/monitor).
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Serves app/global-not-found.tsx for unmatched URLs (the app has two root layouts).
    globalNotFound: true,
  },
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // 92 is for the portrait: the usual 75 smooths away skin and hair.
    qualities: [75, 92],
  },
  async redirects() {
    return [{ source: "/", destination: "/de", permanent: false }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
