"use client";

import { useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { eventFilms, wallURL } from "@/content/wall";

export function EventFilms() {
  const [index,setIndex] = useState(0);
  const [failed,setFailed] = useState(false);
  const film = eventFilms[index]!;
  const player = useRef<HTMLVideoElement>(null);
  const hovered = useRef<EventTarget | null>(null);

  function playClip(i: number) {
    if (i !== index) player.current?.pause();
    flushSync(() => {
      setIndex(i);
      setFailed(false);
    });
    // Native controls remain available if autoplay is blocked.
    void player.current?.play().catch(() => {});
  }

  function preview(event: PointerEvent, i: number) {
    if (event.pointerType !== "mouse" || hovered.current === event.currentTarget) return;
    hovered.current = event.currentTarget;
    playClip(i);
  }

  return <section id="films" className="dark event-films" aria-labelledby="film-heading">
    <div className="wrap chapter film-layout">
      <div>
        <div className="label">Filmstrip / Silent clips</div>
        <h2 id="film-heading">Inside the <em>auditorium.</em></h2>
        <div className="film-choices" role="group" aria-label="Select a clip">
          {eventFilms.map((entry,i)=>
            <button key={entry.id} aria-pressed={index===i} aria-controls="event-player"
              onPointerMove={event=>preview(event,i)}
              onPointerLeave={()=>{hovered.current=null}}
              onClick={()=>playClip(i)}>
              <small>0{i+1}</small>{entry.title}<span aria-hidden="true">{i===index?"▶":"↗"}</span>
            </button>)}
        </div>
        <noscript>
          <style>{".film-choices{display:none}"}</style>
          {eventFilms.map(entry=><div key={entry.id}><a className="text-link" href={wallURL("organized",entry.id)}>{entry.title} →</a></div>)}
        </noscript>
      </div>
      <figure id="event-player">
        <video key={film.id} ref={player} src={"/media/"+film.clip+".mp4"} poster={"/media/"+film.art+".webp"}
          onPointerMove={event=>preview(event,index)}
          onPointerLeave={()=>{hovered.current=null}}
          controls muted playsInline preload="none" aria-label={film.title+" · silent video"}
          aria-describedby="film-description" onError={()=>setFailed(true)}/>
        <figcaption id="film-description" aria-live="polite" aria-atomic="true">
          {failed && <strong>Clip unavailable. Choose another clip. </strong>}
          {film.description}
        </figcaption>
      </figure>
    </div>
  </section>;
}
