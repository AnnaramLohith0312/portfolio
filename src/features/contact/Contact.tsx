"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { profiles } from "@/content/published";
import { FooterPrint } from "./FooterPrint";
import { topics, type Topic } from "./topics";
import "./contact.css";

const prompts = {
  hiring: "Tell me about the team, the role and what I’d work on.",
  website: "Who will use your website? Tell me what they need to do and when you’d like to launch.",
  ai: "What should your app help people decide? A fictional example is enough.",
  collaboration: "Send me the project name, one change you’d suggest and the result you’d expect.",
};

export function Contact() {
  const player = useRef<HTMLVideoElement>(null);
  const [enabled,setEnabled] = useState(false);
  const [topic,setTopic] = useState<Topic>("hiring");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  useEffect(()=>{
    function selectTopic() {
      const id = location.hash.slice("#contact-".length);
      if (location.hash.startsWith("#contact-") && Object.hasOwn(topics,id)) {
        setTopic(id as Topic);
        setNotice("");
      }
    }
    selectTopic();
    window.addEventListener("hashchange",selectTopic);
    const controller = new AbortController();
    fetch("/api/contact",{signal:controller.signal,cache:"no-store"})
      .then(async response=>response.ok && (await response.json()).enabled === true)
      .then(setEnabled).catch(()=>{});
    return ()=>{
      controller.abort();
      window.removeEventListener("hashchange",selectTopic);
    };
  },[]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const draft = Object.fromEntries(new FormData(form));
    setBusy(true);
    setNotice("Sending…");
    const uncertain = "I couldn’t confirm receipt. Your draft is here. Wait a minute before retrying or use LinkedIn.";
    try {
      const response = await fetch("/api/contact", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...draft,topic}),signal:AbortSignal.timeout(10000),
      });
      if (response.ok && (await response.json()).accepted === true) {
        form.reset();
        setNotice("Thanks! The email service accepted your message.");
      } else if (response.status === 429) {
        setNotice("Please wait one minute before trying again. You can also use LinkedIn.");
      } else if (response.status === 409) {
        setNotice("That message is already being processed or was accepted recently. No second copy was sent.");
      } else if (response.status === 400) {
        setNotice("Check your name and email address. Use a full email domain and include a message.");
      } else setNotice(uncertain);
    } catch { setNotice(uncertain); }
    finally { setBusy(false); }
  }

  return <>
    <div className="contact-copy">
      {Object.keys(topics).map(id=><span key={id} id={"contact-"+id} className="contact-anchor"/>)}
      <div className="label">03 / Contact</div>
      <h2>Let’s <em>talk.</em></h2>
      <div className="topics" role="group" aria-label="Inquiry type">
        {(Object.keys(topics) as Topic[]).map(id=>
          <button className="pill" type="button" key={id} disabled={busy} aria-pressed={topic===id}
            onClick={()=>{
              history.replaceState(history.state,"","#contact-"+id);
              // Mount the player within the activation gesture, including on mobile Safari.
              player.current?.pause();
              flushSync(()=>setTopic(id));
              if (id==="ai" && player.current) {
                player.current.currentTime = 0;
                void player.current.play().catch(()=>{ /* Native controls allow a manual retry. */ });
              }
              setNotice("");
            }}>{topics[id]}</button>)}
      </div>
      <FooterPrint key={topic} topic={topic} player={player}/>
      <p className="topic-hint" aria-live="polite">{prompts[topic]}</p>
      <noscript><style>{".topics,.topic-hint{display:none}"}</style>
        <p>For hiring, website development, AI projects or collaboration, message me on LinkedIn.</p>
      </noscript>
      <a className="pill primary" href={profiles[0].href}>Message me on LinkedIn ↗</a>
      <div><a className="text-link professional-email" href="mailto:annaramlohith4@gmail.com">annaramlohith4@gmail.com</a></div>
      {enabled && <form className="inquiry" onSubmit={submit} method="post" action="/api/contact"
        aria-label="Email inquiry" aria-describedby="privacy inquiry-help" onInput={()=>setNotice("")}>
        <p id="inquiry-help">All fields are required. Use up to 80 characters for your name and 2,000 for the message.</p>
        <label>Name<input name="name" autoComplete="name" required maxLength={80} readOnly={busy}/></label>
        <label>Reply email<input type="email" name="reply" autoComplete="email" required maxLength={254} readOnly={busy}/></label>
        <label>Message · {topics[topic]}<textarea name="message" rows={5} required maxLength={2000} readOnly={busy}/></label>
        <p id="privacy">Resend forwards these details to my inbox so I can reply. This site doesn’t save your message. Leave out sensitive information.</p>
        <button className="pill" aria-disabled={busy}>Send inquiry →</button>
        <p role="status" aria-atomic="true">{notice}</p>
      </form>}
    </div>
  </>;
}
