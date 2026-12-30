"use client";

import { MiniLohith } from "./MiniLohith";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function SiteHeader() {
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const home = path === "/";
  const links = [
    ["/work", "Work"], ["/journey", "Journey"], ["/contribute", "Contribute"],
  ] as const;
  useEffect(() => {
    const panel = menu.current!;
    function outside(event: Event) {
      if (!panel.contains(event.target as Node)) panel.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (panel.open && event.key === "Escape") {
        panel.open = false;
        panel.querySelector("summary")?.focus();
      }
    }
    function close() { panel.open = false; }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", close);
    };
  }, []);
  return (
    <header className="wrap">
      <Link prefetch={false} className="logo" href="/" aria-label="LA. Lohith Annaram home">
        LA<span>.</span>{home && <MiniLohith/>}
      </Link>
      <nav className="desktop" aria-label="Main">
        {links.map(([href, label]) => <Link prefetch={false} key={href}
          aria-current={path === href ? "page" : path.startsWith(href + "/") ? "true" : undefined}
          href={home && href !== "/contribute" ? "#" + href.slice(1) : href}>{label}</Link>)}
      </nav>
      <details ref={menu} className="mobile">
        <summary>Menu</summary>
        <nav aria-label="Mobile" onClick={() => { if (menu.current) menu.current.open = false; }}>
          {home && <><a href="#work">Selected work</a><a href="#journey">Journey gallery</a></>}
          {links.map(([href, label]) => <Link prefetch={false} key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      </details>
      <a className="pill" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
    </header>
  );
}
