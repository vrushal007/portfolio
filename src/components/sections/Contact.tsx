import ContactForm from "./ContactForm";
import CopyEmail from "./CopyEmail";
import { profile } from "@/data/profile";

export default function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <h2 id="contact-title" data-reveal>
        Contact
      </h2>
      <div className="contact-grid">
        <div>
          <p className="section-note">I can join immediately. I am open to relocation and remote work.</p>
          <h3>Email</h3>
          <CopyEmail email={profile.email} />
          <h3>LinkedIn</h3>
          <p>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              linkedin.com/in/vrushalpatel <span aria-hidden>↗</span>
            </a>
          </p>
          <h3>Resume</h3>
          <div className="resume-row">
            <a className="btn" href={profile.resumes.general} download>
              General resume
            </a>
            <a className="btn btn-outline" href={profile.resumes.backend} download>
              Backend resume
            </a>
            <a className="btn btn-outline" href={profile.resumes.frontend} download>
              Frontend resume
            </a>
          </div>
        </div>
        <div>
          <h3>Send a message</h3>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
