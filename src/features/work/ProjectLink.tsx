import type { Project } from "@/content/types";

export function ProjectLink({ project, index }: { project: Project; index: number }) {
  const long = project.slug === "voca";
  return (
    <a className="project" id={project.slug} data-length={long ? "long" : undefined}
      data-tone={long ? "lilac" : project.slug === "scamshield" ? "gold" : "mint"}
      href={`/work/${project.slug}`}>
      <small>0{index + 1}</small>
      <strong>{project.title}{long && <i> Career Guidance</i>}</strong>
      <span>{project.summary}</span>
      <b aria-hidden="true">↗</b>
    </a>
  );
}
