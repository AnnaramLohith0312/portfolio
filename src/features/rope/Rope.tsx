"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { mountClimber } from "./climber";
import "./rope.css";

const pages = [
  ["Home","/"], ["Selected work","/#work"], ["All projects","/work"],
  ["CorMetrics","/work/cormetrics",true], ["SpotifyIQ","/work/spotifyiq",true],
  ["ScamShield","/work/scamshield",true], ["Voca","/work/voca",true],
  ["Journey","/#journey"], ["Memory wall","/journey",true],
  ["Certificates","/journey?role=certificates#journey",true],
  ["AI HACK × MRDU","/journey/ai-hack-x-mrdu",true],
  ["Auditorium","/journey/ai-hack-x-mrdu#films",true],
  ["Services","/#services"], ["Ask Lohith","/#ask"],
  ["Contribute","/contribute"], ["Contact","/#contact"],
] as const;

export function Rope({showAsk}: {showAsk: boolean}) {
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);
  const path = usePathname();
  useEffect(() => mountClimber(root.current!), []);
  useEffect(() => { menu.current?.hidePopover?.(); }, [path]);
  return <div ref={root} className="rope-layer" hidden>
    <canvas aria-hidden="true" />
    <svg aria-hidden="true"><path /></svg>
    <button className="climber" aria-label="Mini Lohith navigation" aria-controls="rope-menu"
      aria-expanded="false">
      <span aria-hidden="true" hidden />
    </button>
    <nav id="rope-menu" ref={menu} popover="auto" aria-label="Portfolio shortcuts">
      <div className="rope-tools">
        <strong>Portfolio</strong>
        <button className="rope-sound" aria-pressed="true">Sound on</button>
        <button className="rope-close" aria-label="Close navigation" popoverTarget="rope-menu" popoverTargetAction="hide">×</button>
      </div>
      {pages.map(([label,href,sub]) => {
        if (href==="/#ask" && !showAsk) return null;
        return <Link key={href} href={href} prefetch={false} data-sub={sub}
          onClick={()=>menu.current?.hidePopover()}>{label}<span aria-hidden="true">↗</span></Link>;
      })}
    </nav>
  </div>;
}
