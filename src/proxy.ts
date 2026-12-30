import { allowedSlugs } from "./lib/projects";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const development = process.env.NODE_ENV === "development";
  const policy = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}'${development ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    // React motion styles and no-script layout fallbacks are inline.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "media-src 'self'",
    development ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  headers.set("x-nonce", nonce);
  // A missing dynamic case can stream an empty shell without JavaScript.
  // Resolve unpublished paths through the complete root 404 instead.
  const path = request.nextUrl.pathname;
  const unknown = path.startsWith("/work/") && !allowedSlugs.some(slug => path === "/work/" + slug);
  const options = { request: { headers } };
  const response = unknown
    ? NextResponse.rewrite(new URL("/page-not-found", request.url), options)
    : NextResponse.next(options);
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: ["/((?!_next/|api/|media/|share/|icon\\.svg$|robots\\.txt$|sitemap\\.xml$).*)"],
};
