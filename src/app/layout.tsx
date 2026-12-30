import { connection } from "next/server";
import { Rope } from "@/features/rope/Rope";
import { Contact } from "@/features/contact/Contact";
import Link from "next/link";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { profiles } from "@/content/published";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover", interactiveWidget: "resizes-content" };
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: ReactNode }) {
  // Each HTML response needs fresh script nonces from the proxy.
  await connection();
  return (
    <html lang="en">
      <body id="top">
        <a className="skip" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="wrap chapter" id="contact" tabIndex={-1}>
          <div className="split">
            <Contact/>
          </div>

          <div className="bottom">
            <nav aria-label="Profiles">
              {profiles.map(({ label, href }) => <a key={label} href={href}>{label} ↗</a>)}
            </nav>
            <Link prefetch={false} href="/contribute">Contribute</Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
        <Rope showAsk={process.env.ASK_LOHITH_DISABLED !== "1"}/>
      </body>
    </html>
  );
}
