import { metadataFor } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/features/work/CaseStudy";
import { allowedSlugs, getProject } from "@/lib/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return allowedSlugs.map(slug => ({ slug }));
}

async function resolveProject({ params }: PageProps<"/work/[slug]">) {
  return getProject((await params).slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await resolveProject(props);
  return metadataFor(`/work/${project.slug}`);
}

export default async function ProjectPage(props: PageProps<"/work/[slug]">) {
  return <CaseStudy project={await resolveProject(props)} />;
}
