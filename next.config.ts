import type { NextConfig } from "next";

// Freeze the same release decision into static pages, dynamic pages and headers.
const live = process.env.PORTFOLIO_INDEXING === "production" &&
  process.env.NODE_ENV === "production" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
const origin = live ? process.env.PORTFOLIO_ORIGIN?.trim().replace(/\/$/, "") || "" : "";
if (origin && (!/^https:\/\/([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(origin)
    || /\.(localhost|local|internal|test|invalid)$/.test(origin) || new URL(origin).origin !== origin)) {
  throw new Error("Use a bare public HTTPS domain for PORTFOLIO_ORIGIN");
}

const config: NextConfig = {
  poweredByHeader: false,
  env: { SITE_RELEASE_ORIGIN: origin },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "same-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ],
    }, {
      source: origin ? "/api/:path*" : "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
};
export default config;
