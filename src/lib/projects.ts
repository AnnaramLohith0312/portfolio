import { projects } from "../content/published.ts";
import type { Project } from "../content/types.ts";

export const allowedSlugs = ["cormetrics", "spotifyiq", "scamshield", "voca"] as const;

const publicFields = new Set(["slug","category","title","summary","question","role","decision","test","limitation","demo","source","tests"]);

export function validateProjects(entries: readonly Project[]) {
  const pending = new Set<string>(allowedSlugs);
  for (const entry of entries) {
    if (Object.keys(entry).some(key => !publicFields.has(key))) throw new Error("Unexpected project field");
    if (!pending.delete(entry.slug)) throw new Error("Unexpected or duplicate slug");
    for (const key of ["title", "summary", "question", "decision", "test", "limitation"] as const) {
      if (!entry[key].trim()) throw new Error("Empty project field: " + key);
    }
    if ((entry.title + " " + entry.summary).trim().split(/\s+/).length > 25) {
      throw new Error("Project card exceeds 25 words");
    }
    if (entry.demo && !["https://cardiopredictionalgorithm.vercel.app/", "https://spotify-algorthm.vercel.app/"].includes(entry.demo)) {
      throw new Error("Invalid demo URL");
    }
    for (const href of [entry.source, entry.tests]) {
      const url = new URL(href);
      if (url.origin !== "https://github.com" || url.username || url.password || url.search || url.hash ||
          !url.pathname.startsWith("/AnnaramLohith0312/")) {
        throw new Error("Invalid project evidence URL");
      }
    }
  }
  if (pending.size) throw new Error("Missing project");
}

validateProjects(projects);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
