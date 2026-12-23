import { profile } from "@/data/profile";

export default function About() {
  const { education } = profile;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <h2 id="about-title" data-reveal>
        About
      </h2>
      <div className="about-grid">
        <div className="about-text">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div>
          <h3>Education</h3>
          <p>
            <strong>{education.degree}</strong>
            <br />
            {education.school}
            <br />
            {education.period}, {education.grade}
          </p>
        </div>
      </div>
    </section>
  );
}
