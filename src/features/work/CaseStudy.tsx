import { SpotifyFlow } from "./SpotifyFlow";
import Link from "next/link";
import type { Project } from "@/content/types";
import { BackToWork } from "./BackToWork";

export function CaseStudy({ project }: { project: Project }) {
  return (
    <div className="wrap chapter page study">
      <BackToWork/>
      <div className="label">Case study / {project.title}</div>
      <h1>{project.question}</h1>
      <div className="actions">
        <a className="pill primary" href={project.source}>View on GitHub ↗</a>
        {project.demo && <a className="pill" href={project.demo}>Open {project.title} ↗</a>}
        <a className="text-link" href={project.tests}>Read the tests ↗</a>
      </div>
      {project.role && <section className="split"><h2>My role</h2><p>{project.role}</p></section>}
      {project.slug === "spotifyiq" && <SpotifyFlow/>}
      {[
        ["How it works",project.decision],
        ["What the tests check",project.test],
        ["What to keep in mind",project.limitation],
      ].map(([heading, text]) => <section className="split" key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
      <div className="actions"><BackToWork/><Link prefetch={false} className="pill" href="/contribute">Suggest a change →</Link></div>
    </div>
  );
}
