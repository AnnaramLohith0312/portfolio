"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { certificates, clips, photos, roles, wallURL, type Entry, type Role } from "@/content/wall";
import "./wall.css";

function intercept(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  event.preventDefault();
  return true;
}

function Still({ item, full = false }: { item: Entry; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="unavailable">Image unavailable · {item.alt}</span>;
  return <Image unoptimized={full} sizes={full ? undefined : item.clip ? "160px" : "(max-width: 760px) 88vw, 410px"} fill src={`/media/${item.art}.webp`} alt={item.alt}
    onError={()=>setFailed(true)}/>;
}

function Media({ item }: { item: Entry }) {
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  if (item.category === "certificates") return <>
    <button className="text-link zoom-control" aria-controls="document-view" onClick={()=>setZoom(!zoom)}>{zoom?"Fit certificate":"Enlarge certificate"}</button>
    <div id="document-view" className="certificate" role="region" tabIndex={zoom ? 0 : -1} aria-label={item.title+" certificate. Use arrow keys to pan when enlarged."}>
      <div className="viewer-image" data-zoom={zoom}><Still item={item} full/></div>
    </div>
  </>;
  if (item.clip && !failed) return <video key={item.id} controls playsInline muted preload="none"
    poster={`/media/${item.art}.webp`} aria-label={item.title+" · silent clip"} aria-describedby="memory-caption"
    onError={()=>setFailed(true)} src={`/media/${item.clip}.mp4`}/>;
  return <>
    {failed && <p role="status">Clip unavailable. Showing the still.</p>}
    <div className="viewer-image"><Still item={item} full/></div>
  </>;
}

function Viewer({items, index, role}: {items: Entry[]; index: number; role: Role}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{x:number;y:number}|null>(null);
  const item = items[index]!;
  const initial = useRef(item.id);
  useLayoutEffect(()=>{
    const el = dialog.current!;
    const trigger = document.getElementById("open-"+(history.state?.wallOrigin || initial.current));
    const direct = !history.state?.wallOrigin;
    el.showModal();
    return ()=>{
      el.close();
      // Wait for history traversal to finish restoring the page.
      requestAnimationFrame(()=>{
        if (trigger?.isConnected && !document.querySelector("dialog[open]"))
          trigger.focus({preventScroll:!direct});
      });
    };
  },[]);
  useLayoutEffect(()=>{
    const el=dialog.current!;
    if (!el.contains(document.activeElement)) el.querySelector("a")?.focus({preventScroll:true});
  },[item.id]);
  function close() {
    if (history.state?.wallOrigin) history.back();
    else history.replaceState(null,"",wallURL(role));
  }
  function move(by:number) {
    if (items.length<2) return;
    const next = items[(index+by+items.length)%items.length]!;
    history.replaceState({wallOrigin:history.state?.wallOrigin},"",wallURL(role,next.id));
    if (!dialog.current?.querySelector(".viewer-nav")?.contains(document.activeElement)) dialog.current?.scrollTo(0,0);
  }
  return <dialog className="viewer" ref={dialog} aria-labelledby="viewer-title" aria-describedby="memory-caption"
    onCancel={event=>{event.preventDefault();close();}}
    onKeyDown={event=>{
      if (event.key==="Tab") {
        const stops=event.currentTarget.querySelectorAll<HTMLElement>('a[href],button,video[controls],[tabindex="0"]');
        const first=stops[0], last=stops[stops.length-1];
        if(first && last && event.target===(event.shiftKey?first:last)){
          event.preventDefault();
          (event.shiftKey?last:first).focus();
        }
        return;
      }
      if (event.target instanceof HTMLVideoElement || (event.target instanceof Element && event.target.closest(".certificate")) ||
        event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key==="ArrowLeft" || event.key==="ArrowRight") {
        event.preventDefault();
        move(event.key==="ArrowLeft"?-1:1);
      }
    }}>
    <div className="viewer-bar">
      <span>{index+1} / {items.length}</span>
      <a className="text-link" href={wallURL(role)} onClick={event=>{if(intercept(event))close();}}>Close ×</a>
    </div>
    <div className="viewer-content" data-document={item.category==="certificates"} onTouchStart={event=>{
      const point=event.touches[0];
      start.current=point && event.touches.length===1 && item.category!=="certificates" && !(event.target instanceof HTMLVideoElement)
        ? {x:point.clientX,y:point.clientY}:null;
    }} onTouchCancel={()=>{start.current=null;}} onTouchEnd={event=>{
      const point=event.changedTouches[0], origin=start.current;
      start.current=null;
      if(!point || !origin)return;
      const dx=point.clientX-origin.x;
      if(Math.abs(dx)>Math.max(44,Math.abs(point.clientY-origin.y)*1.5))move(dx<0?1:-1);
    }}>
      <Media key={item.id} item={item}/>
      <div aria-live="polite" aria-atomic="true">
        <small>{[item.date,item.role].filter(Boolean).join(" · ")}</small>
        <h3 id="viewer-title">{item.title}</h3>
        <p id="memory-caption">{item.description}</p>
      </div>
    </div>
    <div className="viewer-nav">
      {items.length>1 && <button className="pill" onClick={()=>move(-1)}>← Previous</button>}
      {item.story && <a className="text-link" href={item.story}>Event story ↗</a>}
      {items.length>1 && <button className="pill" onClick={()=>move(1)}>Next →</button>}
    </div>
  </dialog>;
}

export function MemoryWall() {
  const params=useSearchParams();
  const value=params.get("role") ?? "all";
  const role=Object.hasOwn(roles,value)?value as Role:"all";
  const matches=(entry:Entry)=>role==="all" || role===entry.category;
  const prints=[...photos,...certificates].filter(matches);
  const strip=clips.filter(matches);
  const items=[...prints,...strip];
  const id=params.get("memory");
  const index=items.findIndex(item=>item.id===id);
  function card(item:Entry) {
    return <article key={item.id} data-tone={item.tone}>
      <a id={"open-"+item.id} href={wallURL(role,item.id)} aria-haspopup="dialog"
        onClick={event=>{
          if(!intercept(event))return;
          event.currentTarget.focus({preventScroll:true});
          history.pushState({wallOrigin:item.id},"",wallURL(role,item.id));
        }}>
        <div className={`art ${item.art}`}><Still item={item}/></div>
        <small>{[item.date,item.role].filter(Boolean).join(" · ")}</small>
        <h3>{item.title} <span aria-hidden="true">↗</span></h3>
        {item.clip && <span>View silent clip</span>}
      </a>
      {!item.clip && <p>{item.description}</p>}
    </article>;
  }
  return <div className="wall">
    <nav className="wall-filters" aria-label="Filter memories">
      {(Object.keys(roles) as Role[]).map(key=><a key={key} className="pill" href={wallURL(key)}
        aria-current={role===key?"true":undefined} onClick={event=>{
          if (intercept(event) && (role!==key || id)) history.pushState(null,"",wallURL(key));
        }}>{roles[key]}</a>)}
    </nav>
    <div role="status" className="wall-status">
      {id && index<0 ? "Memory unavailable in this selection." :
        items.length ? <span className="sr-only">{items.length} {items.length===1?"memory":"memories"}</span> :
        "No certificates to display yet."}
      {(!items.length || (id && index<0)) && <a className="text-link" href={wallURL("all")}>Show all memories →</a>}
    </div>
    {prints.some(item=>item.category!=="certificates") && <div className="gallery">{prints.filter(item=>item.category!=="certificates").map(card)}</div>}
    {prints.some(item=>item.category==="certificates") && <section className="documents" aria-label="Certificates">
      {role==="all" && <div className="label">Certificates</div>}
      <div className="gallery">{prints.filter(item=>item.category==="certificates").map(card)}</div>
    </section>}
    {!!strip.length && <section className="filmstrip" aria-label="Event clips">
      <div className="label">AI HACK × MRDU / Filmstrip</div>
      <div className="strip-grid">{strip.map(card)}</div>
    </section>}
    {index>=0 && <Viewer items={items} role={role} index={index}/>}
    <noscript><style>{".viewer:not([open]){display:block;position:relative}.viewer-nav button,.zoom-control{display:none}"}</style></noscript>
  </div>;
}
