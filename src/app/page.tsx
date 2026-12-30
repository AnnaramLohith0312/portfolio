import { headers } from "next/headers";
import { metadataFor, person } from "@/lib/seo";
import { Ask } from "@/features/ask/Ask";
import { questions } from "@/features/ask/questions";
import { Intro } from "@/features/intro/Intro";
import Link from "next/link";
import { ProjectLink } from "@/features/work/ProjectLink";
import { MemoryStack } from "@/features/journey/MemoryStack";
import { Bio, Journey } from "@/features/journey/Journey";
import { projects } from "@/content/published";

export const metadata = metadataFor("/");

export default async function Home() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <section className="hero wrap" aria-labelledby="name">
        <div className="copy">
          <div className="label">Hyderabad, India</div>
          <h1 id="name">Lohith<br/><em>Annaram<svg viewBox="0 0 540 42" aria-hidden="true">
            <path pathLength="1" d="M4 31 Q209 -7 529 17 Q349 12 224 34" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg></em></h1>
          <p>I build web apps and AI tools. I went from hackathons and meetups to serving as <strong>Sponsorship Lead</strong> for AI HACK X MRDU 2026.</p>
          <div className="actions"><a className="pill primary" href="#work">Explore my work <span>↓</span></a><Intro/></div>
        </div>
        <MemoryStack />
      </section>
      <div className="band"><div className="wrap">
        <i>Developer</i><b aria-hidden="true">✳</b><i>AI &amp; ML student</i><b aria-hidden="true">✳</b><i>Sponsorship Lead</i><b aria-hidden="true">✳</b><i>Hyderabad</i>
      </div></div>
      <section className="wrap chapter" id="work" aria-labelledby="selected" tabIndex={-1}>
        <div className="label">01 / Project index</div>
        <h2 id="selected">Selected <em>work.</em></h2>
        {projects.map((project, index) => <ProjectLink key={project.slug} project={project} index={index}/>)}
        <div className="actions"><Link className="pill" href="/work">All projects →</Link><Link className="text-link" href="/contribute">Contribute ↗</Link></div>
      </section>
      <Journey/>
      <Bio/>
      <section className="services" id="services">
        <div className="wrap chapter split">
          <div><div className="label">Services</div><h2>What are you <em>trying to build?</em></h2></div>
          <div>
            <details open><summary>Website development</summary>
              <p>I build web interfaces that help people explore data. In SpotifyIQ, you can start with a song and discover similar tracks.</p>
              <Link prefetch={false} className="text-link" href="/work/spotifyiq">Explore SpotifyIQ →</Link>
              <a className="text-link" href="#contact-website">Discuss a website ↓</a>
            </details>
            <details><summary>AI integration</summary>
              <p>I connect model predictions to web apps. CorMetrics shows how five models contribute to one score.</p>
              <Link prefetch={false} className="text-link" href="/work/cormetrics">Explore CorMetrics →</Link>
              <a className="text-link" href="#contact-ai">Discuss an AI project ↓</a>
            </details>
          </div>
        </div>
      </section>
      {process.env.ASK_LOHITH_DISABLED !== "1" && <Ask items={questions}/>}
    </>
  );
}
