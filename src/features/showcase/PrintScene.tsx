"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import "./scene.css";

type Step = { label: string; caption: string; print: ReactNode };

export function PrintScene({ title, steps, eyebrow }: { eyebrow: string; title: string; steps: [Step, Step] }) {
  const root = useRef<HTMLFieldSetElement>(null);
  const group = useId();
  useEffect(() => {
    const element = root.current!;
    const nav = navigator as Navigator & {connection?: {saveData?: boolean}};
    if (!window.IntersectionObserver || !CSS.supports("transform-style","preserve-3d") ||
        nav.connection?.saveData || (nav.hardwareConcurrency || 8) <= 2) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let near = false, visible = false, disposed = false;
    let load: Promise<typeof import("./turn")> | undefined;
    let release: (() => void) | undefined;
    const suitable = () => !disposed && !motion.matches && !document.hidden;
    const update = () => {
      if (!suitable() || !visible) {
        release?.();
        release = undefined;
      }
      if (!near || !suitable()) return;
      load ??= import("./turn");
      void load.then(({ attach }) => {
        if (visible && suitable()) release ??= attach(element);
      }).catch(() => { /* Native inputs still switch prints. */ });
    };
    const preload = new IntersectionObserver(([entry]) => {
      near = !!entry?.isIntersecting;
      update();
    }, {rootMargin:"180px"});
    const viewport = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    preload.observe(element);
    viewport.observe(element);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      preload.disconnect();
      viewport.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      release?.();
    };
  }, []);

  return <fieldset className="print-scene" ref={root}>
    <legend className="sr-only">{title}</legend>
    <div className="scene-layout">
      <div>
        <div className="scene-tag">{eyebrow}</div>
        <h2>{title}</h2>
        <div className="scene-controls">
          {steps.map(({label},i)=><label key={label}>
            <input type="radio" name={group} value={i} defaultChecked={i===0}
              aria-describedby={group+"-"+i}/>
            <span>{label}</span>
          </label>)}
        </div>
        {steps.map(({caption},i)=><p key={i} id={group+"-"+i} className="scene-step">{caption}</p>)}
      </div>
      <div className="scene-stage" aria-hidden="true">
        <div className="scene-stack">
          {steps.map(({print},i)=><div key={i} className="scene-step scene-paper">{print}</div>)}
        </div>
      </div>
    </div>
  </fieldset>;
}
