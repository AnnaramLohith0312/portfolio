import { metadataFor } from "@/lib/seo";
import { MemoryWall } from "@/features/journey/MemoryWall";
import { Archive } from "@/features/journey/Archive";
import { connection } from "next/server";
import Image from "next/image";
import { Bio, Journey } from "@/features/journey/Journey";

export async function generateMetadata({ searchParams }: PageProps<"/journey">) {
  const params = await searchParams;
  return metadataFor("/journey", Object.keys(params).length > 0);
}

export default async function JourneyPage() {
  await connection();
  return <>
    <section className="wrap chapter page split">
      <div><div className="label">About me</div>
      <h1>My <em>journey.</em></h1>
      <p>I’m Lohith, a developer and student in Hyderabad. I build web apps and AI tools while working toward two degrees. At meetups, I got to know developers from outside my university.</p><a href="#archive" className="text-link">View my timeline ↓</a></div>
      <figure className="snapshot">
        <Image src="/media/dhanbad-campus.webp" width={620} height={416} alt="Lohith outside the entrance to IIT (ISM) Dhanbad" sizes="(max-width: 760px) 84vw, 420px"/>
        <figcaption>Visiting IIT (ISM) Dhanbad</figcaption>
      </figure>
    </section>
    <Journey><MemoryWall/></Journey>
    <Archive/>
    <Bio/>
  </>;
}
