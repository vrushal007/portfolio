import HeroLayers from "@/components/HeroLayers";
import { profile } from "@/data/profile";

export default function Hero() {
  return (
    <>
      <section id="hero" className="hero" aria-labelledby="hero-title">
        <div className="hero-glow" aria-hidden />
        <p className="badge" data-intro>
          {profile.badge}
        </p>
        <h1 id="hero-title" data-intro>
          {profile.name}
        </h1>
        <p className="hero-role" data-intro>
          {profile.role}
        </p>
        <p className="hero-intro" data-intro>
          {profile.intro}
        </p>
        <ul className="hero-facts" data-intro>
          <li>Experience: {profile.experienceNote}</li>
          <li>{profile.location}</li>
        </ul>
        <div className="hero-actions" data-intro>
          <a className="btn" href={profile.resumes.general} download>
            Download resume
          </a>
          <a className="btn btn-outline" href="#projects">
            See my work
          </a>
        </div>
        <div className="link-row" data-intro>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <HeroLayers />
      </section>

      <section aria-label="Key numbers">
        <dl className="stats">
          {profile.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Decoration only. The same words are in the Skills section. */}
      <div className="marquee" aria-hidden>
        <div>
          {[0, 1, 2, 3].flatMap((n) =>
            profile.marquee.map((item) => <span key={`${n}-${item}`}>{item}</span>)
          )}
        </div>
      </div>
    </>
  );
}
