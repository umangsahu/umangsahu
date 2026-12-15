import "./resume.css";
import GoogleTagManager from "../components/google-tag-manager";
import PrintButton from "./print-button";
import { pageMetadata } from "../site";

export const metadata = pageMetadata(
  "/resume",
  "Umang Sahu | Software Developer Résumé",
  "Read Umang Sahu’s software engineering résumé, covering his work at Great Learning and MountBlue, backend performance, React interfaces, and release automation."
);

export default function ResumePage() {
  return (
    <>
      <GoogleTagManager />
      <span id="new-tab-note" hidden>Opens in a new tab.</span>
      <main className="page">
        <header>
          <div className="actions">
            <a href="/" target="_blank" rel="noopener" aria-describedby="new-tab-note">Open portfolio <span aria-hidden="true">↗</span></a>
            <PrintButton />
          </div>
          <h1>Umang Sahu</h1>
          <p className="meta">Full-stack Software Developer · Bengaluru, India</p>
          <p><a href="https://linkedin.com/in/umangsahu" target="_blank" rel="noopener" aria-describedby="new-tab-note">LinkedIn <span aria-hidden="true">↗</span></a> · <a href="https://github.com/umangsahu" target="_blank" rel="noopener" aria-describedby="new-tab-note">GitHub <span aria-hidden="true">↗</span></a></p>
          <p>Full-stack engineer with 2+ years of experience in React, Ruby on Rails, and Spring Boot. I build internal tools and work on backend performance, publishing workflows, and automated testing.</p>
        </header>

        <section aria-labelledby="experience">
          <h2 id="experience">Experience</h2>
          <article>
            <h3>Associate Software Development Engineer · Great Learning</h3>
            <p className="meta">Aug 2025–Present · Bengaluru, India</p>
            <ul>
              <li>Built a React UI for the Program Launch Management System, bringing program setup, fees, university data, and publishing into one internal tool. Teams used it to launch more than 50 programs.</li>
              <li>Improved API response times with caching and N+1 query fixes. Built browser-side image compression for pages with strict asset size limits.</li>
              <li>Added audit logs that record what changed at publication, who made the change, and why.</li>
              <li>Automated publish-time checks with Playwright and CI/CD, replacing 1.5–2 hours of manual verification.</li>
            </ul>
          </article>
          <article>
            <h3>Software Developer · MountBlue Technologies, deputed at Great Learning</h3>
            <p className="meta">Jul 2024–Aug 2025 · Bengaluru, India</p>
            <ul>
              <li>Built corporate lead flows and helped ship Connect Now, which lets prospective learners request an immediate callback.</li>
              <li>Collaborated with sales, product, and design to roll out Connect Now to more than five additional programs.</li>
            </ul>
          </article>
        </section>

        <section aria-labelledby="skills">
          <h2 id="skills">Skills</h2>
          <p><strong>Languages</strong> — Java, JavaScript, Ruby, Python, C++</p>
          <p><strong>Frameworks</strong> — Spring Boot, React, Ruby on Rails, Node.js</p>
          <p><strong>Engineering</strong> — System design, low-level design, API performance, caching, Playwright, CI/CD, AWS EC2 and ECS</p>
        </section>

        <section aria-labelledby="education">
          <h2 id="education">Education</h2>
          <h3>Bundelkhand Institute of Engineering and Technology</h3>
          <p>Bachelor of Technology · 2019–2023 · Jhansi, India</p>
        </section>
      </main>
    </>
  );
}
