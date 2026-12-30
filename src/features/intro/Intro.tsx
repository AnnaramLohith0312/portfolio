"use client";

import { useEffect, useRef } from "react";
import { installIntro } from "./install";
import "./intro.css";

function Photo({ art }: { art: string }) {
  const src = `/media/${art}.webp`;
  return <div className={`intro-shot ${art}`} data-src={src} style={{backgroundImage:`url(${src})`}} />;
}

function Headline({ text }: { text: string }) {
  return <svg viewBox="0 0 460 150" className="poster-title">
    <text x="230" y="135" textAnchor="middle" textLength="448" lengthAdjust="spacingAndGlyphs">{text}</text>
  </svg>;
}

const scenes = [
  ["BUILD", "Hackathon participant", "yellow-checks"],
  ["AFTER HOURS", "Off the clock", "night-9"],
  ["LEAD", "Sponsorship Lead", "ai-hack-group"],
] as const;

function Wall() {
  return <div className="intro-wall" aria-hidden="true">
    <div className="intro-backdrop">
    <div className="intro-track">
      {scenes.map(([title,caption,photo],i) =>
        <div key={title} className={`poster poster-${i}`}>
          <div className="poster-index">LOHITH ANNARAM　✦　{["HACKATHONS","NIGHTS OUT","AI HACK X MRDU"][i]}</div>
          <Headline text={title}/>
          <div className="poster-sun">{i===2 && <video data-clip="applause" muted playsInline preload="none" disablePictureInPicture/>}</div>
          {i===0 && <>
            <div className="study-print"><Photo art="presentation"/><video data-clip="study" muted playsInline preload="none" disablePictureInPicture/></div>
            <Photo art="team-print"/>
          </>}
          {i===1 && <><Photo art="lights"/><Photo art="night-4"/></>}
          <div className="cutout"><Photo art={photo}/></div>
          <div className="burst">0{i+1}</div>
          <svg className="scribble" viewBox="0 0 500 660">
            <path pathLength="1" d={i===0 ? "M317 237 C312 141 184 165 182 243 S318 333 328 226" :
              i===1 ? "M-10 434 Q90 330 110 360 L136 399 158 321 184 432 212 387 Q224 370 265 375" :
              "M374 201 l32 -64 M393 215 l60 -33 M400 238 l70 5"} />
          </svg>
          <div className="poster-label">{caption}</div>
        </div>)}
      <div className="bridge"><Photo art="team-azure"/>Hackathon</div>
    </div>
    </div>
    <div className="final-cover">
      {["left","right"].map(side=><div key={side} className={`cover-half ${side}`}>
        <div className="poster finale">
          <div className="poster-index">HYDERABAD　✦　A PHOTO STORY</div>
          <Headline text="IN THE"/>
          <Headline text="MAKING"/>
          <div className="final-print hub"><Photo art="cinematica-expo"/></div>
          <svg className="final-ink" viewBox="0 0 500 660" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="6">
            <path pathLength="1" d="M407 346l13 -32m1 44 27 -21m-23 39 29 -4M115 636q105 -22 270 -11q-75 2 -154 14"/>
          </svg>
          <div className="poster-label">Lohith Annaram</div>
        </div>
      </div>)}
    </div>
  </div>;
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => installIntro(root.current!), []);
  return (
    <div className="intro" ref={root}>
      <span className="sr-only" id="intro-description">The silent ten-second introduction moves from a hackathon team and a study session to a night out and the AI HACK × MRDU stage, where Lohith served as Sponsorship Lead. A taped photograph at the Cinematica Expo entrance closes the story. Press Escape to skip.</span>
      <button aria-describedby="intro-description" className="intro-play" hidden type="button">Play intro</button>
      <div className="intro-layer" hidden>
        <div className="intro-frame" aria-hidden="true"/>
        <Wall/>
        <button className="pill intro-skip" type="button">Skip intro</button>
      </div>
    </div>
  );
}
