import Image from "next/image";
import { useState, type RefObject } from "react";
import type { Topic } from "./topics";

const prints = {
  hiring: ["green","Lohith in green standing beside a friend outdoors"],
  website: ["maroon","Lohith in a maroon shirt discussing work with a teammate over a laptop"],
  collaboration: ["thub","Lohith gesturing toward the T-Hub sign"],
} as const;

export function FooterPrint({topic,player}: {topic: Topic; player: RefObject<HTMLVideoElement | null>}) {
  const [failed,setFailed] = useState(false);
  return <figure className="contact-album">
    <div className="snapshot contact-photo" data-topic={topic}>
      {topic==="ai" ? <video ref={player} muted playsInline controls preload="none"
        src="/media/contact-talk.mp4" poster="/media/contact-talk.webp"
        aria-label="Silent clip of Lohith presenting Building Webpages with HTML"
        onError={()=>setFailed(true)} onPlaying={()=>setFailed(false)}/> :
        <Image src={"/media/contact-"+prints[topic][0]+".webp"} width={320} height={320}
          alt={prints[topic][1]} sizes="(max-width: 430px) 62vw, 300px" loading="lazy" fetchPriority="low"/>}
    </div>
    {failed && <figcaption role="status">Video unavailable. You can still reach me using the contact links.</figcaption>}
  </figure>;
}
