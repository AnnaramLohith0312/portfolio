import { metadataFor } from "@/lib/seo";
import { projects, profiles } from "@/content/published";

export const metadata = metadataFor("/contribute");

export default function Contribute() {
  return (
    <section className="wrap chapter page">
      <div className="label">Contribute</div>
      <h1>What would <em>you change?</em></h1>
      <p>Pick a project and show me one case you think it should handle. For ScamShield, you could write two fictional messages that use the same words in different ways. What should the checker say about each one?</p>
      <p>Send the project name, your example and the result you expected. Please leave out personal information.</p>
      <a className="pill primary" href={profiles[0].href}>Propose a change on LinkedIn ↗</a>
      <div><a className="text-link" href="#contact-collaboration">Discuss a collaboration ↓</a></div>
      <h2>Repository guides</h2>
      <p>Browse the tests and open issues first. Please check with me before reusing code or sending a pull request.</p>
      {projects.map(project => (
        <div className="guide" key={project.slug}>
          <h3>{project.title}</h3>
          <a className="text-link" href={project.source.split("/blob/")[0] + "#readme"}>{project.slug === "scamshield" ? "Read framework notes" : "Read setup"}<span className="sr-only"> for {project.title}</span> ↗</a>
          <a className="text-link" href={project.source.split("/blob/")[0] + "/issues"}>Browse issues<span className="sr-only"> for {project.title}</span> ↗</a>
          <a className="text-link" href={project.tests}>Read {project.title} tests ↗</a>
        </div>
      ))}
    </section>
  );
}
