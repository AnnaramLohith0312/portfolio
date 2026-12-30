"use client";

import { useRef, useState } from "react";
import type { Question } from "./questions";
import { search } from "./search";
import "./ask.css";

export function Ask({items}: {items: Question[]}) {
  const [query,setQuery] = useState("");
  const toggle = useRef<HTMLElement>(null);
  const matches = search(items,query);
  return <details id="ask" className="wrap ask"
    onToggle={event=>{if (!event.currentTarget.open) setQuery("")}}
    onKeyDown={event=>{
      if (event.key !== "Escape") return;
      event.preventDefault();
      setQuery("");
      event.currentTarget.open=false;
      toggle.current?.focus();
    }}>
    <summary ref={toggle}>Ask <em>Lohith</em><span aria-hidden="true"/></summary>
    <div className="ask-body">
      <div>
        <p>Browse prepared answers from the portfolio. Search runs on this page.</p>
        <noscript><style>{".ask-filter{display:none}"}</style></noscript>
        <label className="ask-filter">Search questions
          <input type="search" autoComplete="off" spellCheck={false} maxLength={120}
            placeholder="Try hackathon or SpotifyIQ" value={query}
            onChange={event=>setQuery(event.target.value)}/>
        </label>
        <span className="sr-only" role="status" aria-atomic="true">{matches.length ? matches.length+" matching "+(matches.length === 1 ? "question" : "questions") : "No published answer. Contact Lohith using the next link."}</span>
      </div>
      <div className="answers">
        {matches.map(item=><details key={item.href}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
          <a className="text-link" href={item.href}>{item.label} →</a>
        </details>)}
        {!matches.length && <p>No published answer covers that. <a className="text-link" href="#contact">Contact Lohith ↓</a></p>}
      </div>
    </div>
  </details>;
}
