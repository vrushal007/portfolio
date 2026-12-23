import { profile } from "@/data/profile";

export default function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <h2 id="skills-title" data-reveal>
        Skills
      </h2>
      <p className="section-note">The filled tags are the tools I use most.</p>
      <div className="skill-groups">
        {profile.skillGroups.map((g) => (
          <div key={g.title}>
            <h3>{g.title}</h3>
            <ul className="tags">
              {g.skills.map((s) => (
                <li key={s} className={profile.mainStack.includes(s) ? "tag-main" : undefined}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
