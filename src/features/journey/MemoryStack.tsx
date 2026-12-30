"use client";

import { useEffect, useRef, useState } from "react";
import { MemoryPhoto } from "./MemoryPhoto";
import { memories } from "@/content/memories";

export function MemoryStack() {
  const [current, setCurrent] = useState<number>(memories.length - 1);
  useEffect(() => {
    const hero = document.querySelector(".hero")!;
    const reset = () => setCurrent(memories.length - 1);
    hero.addEventListener("introstart", reset);
    return () => hero.removeEventListener("introstart", reset);
  }, []);
  const start = useRef<{x: number; y: number} | null>(null);
  const move = (by: number) => setCurrent(i => (i + by + memories.length) % memories.length);
  const item = memories[current]!;
  return (
    <div className="memory" role="group" aria-label="Photo memories"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className="stack"
        onTouchStart={e => {
          const point = e.touches[0];
          start.current = e.touches.length === 1 && point ? {x: point.clientX, y: point.clientY} : null;
        }}
        onTouchCancel={() => {start.current = null;}}
        onTouchEnd={e => {
          const origin = start.current, point = e.changedTouches[0];
          start.current = null;
          if (!origin || !point) return;
          const dx = point.clientX - origin.x;
          if (Math.abs(dx) > Math.max(44, Math.abs(point.clientY - origin.y) * 1.5)) move(dx < 0 ? 1 : -1);
        }}>
        {["far", "near"].map((layer, n) => (
          <div className={`print ${layer}`} aria-hidden="true" key={layer}>
            <MemoryPhoto backing item={memories[(current + n + 1) % memories.length]!} />
          </div>
        ))}
        <figure className="print front">
          <MemoryPhoto item={item} front />
          <figcaption>{item.caption}</figcaption>
        </figure>
        <div className="tape" />
        <svg className="rays" viewBox="0 0 90 90" aria-hidden="true"><path d="M12 43L17 9M32 52L64 18M44 72L82 63" stroke="currentColor" fill="none" strokeWidth="7" strokeLinecap="round"/></svg>
        <div className="seal" aria-hidden="true"><span>In the<br/>Making</span></div>
      </div>
      <div className="controls">
        <button aria-label="Previous memory" onClick={() => move(-1)}><span aria-hidden="true">←</span></button>
        <output aria-live="polite" aria-atomic="true">0{current+1} / 03 · {item.role}<span className="sr-only"> · {item.caption}</span></output>
        <button aria-label="Next memory" onClick={() => move(1)}><span aria-hidden="true">→</span></button>
      </div>
      <noscript><style>{".controls{display:none}"}</style></noscript>
    </div>
  );
}
