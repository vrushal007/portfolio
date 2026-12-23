import Bold from "@/components/Bold";
import { profile } from "@/data/profile";

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <h2 id="experience-title" data-reveal>
        Experience
      </h2>
      <p className="section-note">{profile.experienceNote}</p>
      <div className="jobs">
        <span className="jobs-line" aria-hidden />
        <ol>
        {profile.experience.map((job) => (
          <li key={job.company} data-reveal>
            <div>
              <h3>{job.company}</h3>
              <p className="job-role">{job.role}</p>
              <p className="job-when">
                {job.period}
                {job.place && <span>{job.place}</span>}
              </p>
            </div>
            <ul className="bullets">
              {job.bullets.map((b) => (
                <li key={b}>
                  <Bold text={b} />
                </li>
              ))}
            </ul>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
