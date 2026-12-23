import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Bold from "@/components/Bold";
import { Diagram, ExternalLink, Tags } from "@/components/ProjectParts";
import ProjectScene from "@/components/ProjectScene";
import StreamDemo from "@/components/StreamDemo";
import { profile } from "@/data/profile";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => profile.projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = profile.projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title}, ${profile.name}`;
  const description = p.problem;
  const images = ["/opengraph-image.png"];
  return {
    title,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", url: `/projects/${slug}`, siteName: profile.name, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = profile.projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = profile.projects[index];
  const next = profile.projects[(index + 1) % profile.projects.length];

  return (
    <main id="main" tabIndex={-1} className="section project-page">
      <a href="/#projects" className="back-link">
        <span aria-hidden>←</span> All projects
      </a>
      <p className="card-meta">
        <span>{p.context}</span>
        {p.label && <span className="pill">{p.label}</span>}
      </p>
      <h1>{p.title}</h1>
      <Tags items={p.tech} />

      <div className="project-top">
        <div>
          <h2>Problem</h2>
          <p>{p.problem}</p>
          {p.built && (
            <>
              <h2>What I built</h2>
              <ul className="bullets">
                {p.built.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          )}
          <h2>Result</h2>
          <p>
            <Bold text={p.result} />
          </p>
          {(p.npm || p.github) && (
            <div className="link-row">
              <ExternalLink href={p.npm} name={p.title}>
                npm
              </ExternalLink>
              <ExternalLink href={p.github} name={p.title}>
                GitHub
              </ExternalLink>
            </div>
          )}
        </div>
        <div className="project-side">
          <ProjectScene slug={p.slug} />
          <Diagram steps={p.diagram} title={p.title} />
        </div>
      </div>

      {p.streamDemo && (
        <section className="stream-section">
          <h2>Feel the difference, in real time</h2>
          <StreamDemo />
        </section>
      )}

      <div className="project-details">
        {p.details.map((d) => (
          <section key={d.title}>
            <h2>{d.title}</h2>
            <p>
              <Bold text={d.text} />
            </p>
          </section>
        ))}
      </div>

      {p.code && (
        <pre className="project-code" tabIndex={0} role="region" aria-label="Code example">
          <code>{p.code}</code>
        </pre>
      )}

      <div className="project-next">
        <a href={`/projects/${next.slug}`}>
          Next project: {next.title} <span aria-hidden>→</span>
        </a>
        <a className="btn" href="/#contact">
          Contact me
        </a>
      </div>
    </main>
  );
}
