import Link from "next/link";
import { certificates, photos, wallURL, type Entry } from "@/content/wall";
import "./archive.css";

function RecordLink({ item, children }: { item: Entry; children: string }) {
  return <Link href={wallURL(item.category, item.id)} className="text-link">{children}<span className="sr-only"> for {item.title}</span> ↗</Link>;
}

function record(id: string) {
  const item = [...photos, ...certificates].find(entry => entry.id === id);
  if (!item) throw new Error("Missing archive record " + id);
  return item;
}

export function Archive() {
  const team = record("team-azure"), campus = record("iit-dhanbad"), event = record("ai-hack-x-mrdu");
  const finalist = record("venturex"), ai = record("corizo-ai"), ml = record("corizo-ml");
  return <section id="archive" className="wrap chapter archive" aria-labelledby="archive-title">
    <div className="label">Field notes / 2025–26</div>
    <h2 id="archive-title">My <em>timeline.</em></h2>
    <ol>
      <li id={team.id}>
        <small>{team.date}</small>
        <div><h3>Sustainovation</h3><p>I joined Team Azure for my first hackathon. We worked on a way to recycle rainwater.</p></div>
        <RecordLink item={team}>Meet the team</RecordLink>
      </li>
      <li id={ml.id}>
        <small>{ml.date}</small>
        <div><h3>Machine learning</h3><p>I spent a month as a machine learning intern at Corizo.</p></div>
        <RecordLink item={ml}>Read the certificate</RecordLink>
      </li>
      <li id={ai.id}>
        <small>{ai.date}</small>
        <div><h3>Applied AI at Corizo</h3><p>During my AI internship, I combined five models in <Link href="/work/cormetrics">CorMetrics</Link> and ranked similar songs in <Link href="/work/spotifyiq">SpotifyIQ</Link>.</p></div>
        <RecordLink item={ai}>Read the certificate</RecordLink>
      </li>
      <li id="sponsorship-lead">
        <small>{event.date}</small>
        <div><h3>AI HACK × MRDU</h3><p>As Sponsorship Lead, I chose to focus on how well each sponsor fit our hackathon.</p></div>
        <Link href={event.story!} className="text-link">Read the story →</Link>
      </li>
    </ol>
    <div className="archive-note" id={finalist.id}>
      <small>Also in {finalist.date}</small>
      <div><h3>VentureX finalist</h3><p>I represented Code Titans at E-Summit, hosted by <Link href={wallURL(campus.category,campus.id)}>IIT (ISM) Dhanbad</Link>.</p></div>
      <RecordLink item={finalist}>View certificate of merit</RecordLink>
    </div>
    <div className="archive-note" id="student-forge">
      <small>Other experience</small>
      <div><h3>Student Forge</h3><p>I worked as an intern at Student Forge.</p></div>
    </div>
  </section>;
}
