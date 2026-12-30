import { metadataFor } from "@/lib/seo";
import Link from "next/link";
import { projects } from "@/content/published";
import { ProjectLink } from "@/features/work/ProjectLink";

export async function generateMetadata({ searchParams }: PageProps<"/work">) {
  const params = await searchParams;
  return metadataFor("/work", Object.keys(params).length > 0);
}

export default async function Work({ searchParams }: PageProps<"/work">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0,80) : "";
  const type = params.type === "AI" || params.type === "Web" ? params.type : "All";
  const matches = projects.filter(p =>
    (type === "All" || p.category === type) &&
    (p.title + " " + p.summary).toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="wrap chapter page">
      <div className="label">01 / Project index</div><h1>Work<em>.</em></h1>
      <form role="search" method="get" action="/work">
        <label>Find a project<input name="q" type="search" maxLength={80} defaultValue={q} placeholder="Try VOCA"/></label>
        <label>Category<select name="type" defaultValue={type}><option>All</option><option>Web</option><option>AI</option></select></label>
        <button className="pill primary">Search</button>
        <Link className="text-link" href="/work">Reset</Link>
      </form>
      <p role="status">{matches.length} {matches.length === 1 ? "project" : "projects"}</p>
      {matches.map(project => <ProjectLink key={project.slug} project={project} index={projects.indexOf(project)}/>)}
      {!matches.length && <div><h2>No matching projects</h2><Link className="text-link" href="/work">Show all projects →</Link></div>}
    </section>
  );
}
