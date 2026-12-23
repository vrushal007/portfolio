import Bold from "@/components/Bold";
import { Diagram, ExternalLink, Tags } from "@/components/ProjectParts";
import StreamDemo from "@/components/StreamDemo";
import { profile, type Project } from "@/data/profile";

function ProjectRow({ project: p }: { project: Project }) {
  const href = `/projects/${p.slug}`;
  return (
    <article className="project-row" data-reveal>
      <div className="project-text">
        <p className="card-meta">
          <span>{p.tag}</span>
          {p.label && <span className="pill">{p.label}</span>}
        </p>
        <h3>
          <a href={href}>{p.title}</a>
        </h3>
        <p className="project-summary">{p.summary}</p>
        <p className="project-highlight">
          <Bold text={p.highlight} />
        </p>
        <Tags items={p.tech} />
        <div className="link-row">
          <a href={href} className="details-link" aria-label={`Project details: ${p.title}`}>
            Project details <span aria-hidden>→</span>
          </a>
          <ExternalLink href={p.npm} name={p.title}>
            npm
          </ExternalLink>
          <ExternalLink href={p.github} name={p.title}>
            GitHub
          </ExternalLink>
        </div>
      </div>
      <div className="project-visual">
        {p.streamDemo ? <StreamDemo /> : <Diagram steps={p.diagram} title={p.title} />}
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <h2 id="projects-title" data-reveal>
        Projects
      </h2>
      {profile.projects.map((p) => (
        <ProjectRow key={p.slug} project={p} />
      ))}

      <h3 className="earlier-title">Earlier work</h3>
      <ul className="earlier-list">
        {profile.earlierProjects.map((p) => (
          <li key={p.title}>
            <h4>{p.title}</h4>
            <p>{p.description}</p>
            <div className="link-row">
              <ExternalLink href={p.github} name={p.title}>
                GitHub
              </ExternalLink>
              <ExternalLink href={p.live} name={p.title}>
                {p.liveLabel ?? "Live site"}
              </ExternalLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
