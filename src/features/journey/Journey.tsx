import type { ReactNode } from "react";
import Link from "next/link";
import { MemoryPhoto } from "./MemoryPhoto";
import { memories } from "@/content/memories";

export function Journey({ children }: { children?: ReactNode }) {
  return (
    <section id="journey" className="dark" aria-labelledby="story">
      <div className="wrap chapter">
        <div className="label">02 / Photo memories</div>
        <h2 id="story">From the table <em>to the stage.</em></h2>
        {children ?? <div className="gallery">
          {memories.map((item, index) => (
            <article key={item.art} data-tone={item.tone}>
              <MemoryPhoto item={item} />
              <small>0{index+1} / {item.role}</small>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>}
        <div className="actions" id="ai-hack-x-mrdu">
          {!children && <Link className="pill" href="/journey#journey">Read my journey →</Link>}
          <Link className="text-link" href="/journey/ai-hack-x-mrdu">Inside AI HACK X MRDU ↗</Link>
        </div>
      </div>
    </section>
  );
}

export function Bio() {
  return (
    <section className="wrap chapter split">
      <div><div className="label">About me</div><h2>Studies &amp; <em>experience.</em></h2></div>
      <div>
        <p>I’m pursuing a B.Tech in Computer Science and Engineering with a focus on AI and machine learning at Malla Reddy Deemed to Be University.</p>
        <p>I’m also pursuing a BS in Data Science and Applications at IIT Madras.</p>
        <p>At Corizo, I completed internships in Machine Learning and Artificial Intelligence.</p>
        <p>For <Link className="text-link" href="/work/spotifyiq">SpotifyIQ</Link>, I used K-means to group songs and cosine similarity to rank them. In <Link className="text-link" href="/work/cormetrics">CorMetrics</Link>, I connected five classifiers to a FastAPI service.</p>
        <Link className="text-link" href="/journey?role=certificates#journey">View certificates →</Link>
      </div>
    </section>
  );
}
