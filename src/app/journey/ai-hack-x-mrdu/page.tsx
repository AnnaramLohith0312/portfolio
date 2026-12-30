import { metadataFor } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { EventFilms } from "@/features/journey/EventFilms";
import "./event.css";

export const metadata = metadataFor("/journey/ai-hack-x-mrdu");

export default function EventPage() {
  return <>
    <section className="wrap page study event-story">
      <Link className="text-link" href="/journey?role=organized#journey">← Back to Journey</Link>
      <div className="label">3–4 October 2026 · Hyderabad</div>
      <h1>AI HACK <em>× MRDU</em></h1>
      <div className="split">
        <div>
          <h2>Sponsorship Lead</h2>
          <p>At my first hackathon, I worked with Team Azure on a rainwater recycling system. At AI HACK × MRDU, I helped run a 24-hour hackathon at my university.</p>
          <p>As Sponsorship Lead, I prioritized how well each potential sponsor fit the event over how many sponsors we could bring in.</p>
          <p><strong>Sponsorship Lead</strong> · Lohith Annaram<br/>
          <strong>Event team</strong> · MRDU CSE-AIML</p>
          <a className="pill primary" href="#films">Watch the clips ↓</a>
        </div>
        <figure className="stage-prints">
          <Image src="/media/mrdu-lectern.webp" alt="A speaker at the lectern with the blue event banner behind him" width={760} height={1351} sizes="(max-width:760px) 45vw, 290px"/>
          <Image src="/media/mrdu-portrait.webp" alt="A speaker in amber glasses holding the microphone with both hands" width={760} height={1351} sizes="(max-width:760px) 45vw, 290px"/>
          <figcaption>On stage · Major Auditorium</figcaption>
        </figure>
      </div>
    </section>
    <EventFilms/>
    <section className="wrap chapter event-team">
      <div className="label">AI HACK × MRDU / Team photo</div>
      <h2>Behind the <em>hackathon.</em></h2>
      <a href="/media/mrdu-class.webp" aria-label="Open the full team photograph">
        <Image className="event-photo" src="/media/mrdu-class.webp" alt="The event group in two rows beneath the AI HACK × MRDU banner" width={1600} height={900} sizes="(max-width: 1400px) 90vw, 1260px"/>
      </a>
      <div className="actions">
        <Link className="pill" href="/journey?role=organized#journey">More event photos →</Link>
        <Link className="text-link" href="/work">See the projects →</Link>
      </div>
    </section>
  </>;
}
