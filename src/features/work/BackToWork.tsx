"use client";

import Link from "next/link";

export function BackToWork() {
  return (
    <Link prefetch={false} href="/#work" className="text-link" onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !document.referrer) return;
      const from = new URL(document.referrer);
      if (from.origin === location.origin && from.pathname === "/work") {
        event.preventDefault();
        if (history.length > 1) history.back();
        else location.assign(from.href);
      }
    }}>← Back to work</Link>
  );
}
