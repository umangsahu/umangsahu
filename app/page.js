import "./portfolio.css";
import Script from "next/script";
import GoogleTagManager from "./components/google-tag-manager";
import { pageMetadata } from "./site";

export const metadata = pageMetadata(
  "/",
  "Umang Sahu | Java & Spring Boot Developer in Bengaluru",
  "Explore Umang Sahu’s Java and Spring Boot catalog API and his work on the publishing platform teams used to launch 50+ programs at Great Learning."
);

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "url": "https://umang-sahu.com/",
  "mainEntity": {
    "@type": "Person",
    "name": "Umang Sahu",
    "givenName": "Umang",
    "familyName": "Sahu",
    "jobTitle": "Software Developer",
    "url": "https://umang-sahu.com/",
    "sameAs": [
      "https://github.com/umangsahu",
      "https://www.linkedin.com/in/umangsahu"
    ]
  }
};

export const viewport = { themeColor: "#f7f8f4" };

export default function HomePage() {
  return (
    <>
      <GoogleTagManager />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }} />
      <span id="new-tab-note" hidden>Opens in a new tab.</span>
      <a className="skip" href="#main">Skip to content</a>
      <header className="masthead wrap">
        <a className="brand" href="#intro"><span className="mark" aria-hidden="true">u.</span> Umang Sahu</a>
        <nav aria-label="Portfolio">
          <ul>
            <li><a href="#about">About</a></li>
            <li><a href="#work">Projects</a></li>
            <li><a href="#experience">Experience</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a className="nav-learning" href="/knowledge">Want to learn?</a></li>
          </ul>
        </nav>
      </header>

      <main className="wrap" id="main">
        <section className="hero" id="intro" aria-labelledby="name">
          <div className="bio" data-reveal>
            <p className="role">Full-stack developer <span> / </span> Bengaluru</p>
            <h1 id="name">Umang Sahu<span>.</span></h1>
          </div>
          <div className="hero-content" data-reveal>
            <p className="intro">I build REST APIs with Java and Spring Boot. At Great Learning, I helped build the publishing platform our teams used to launch 50+ programs.</p>
            <div className="links">
              <a className="primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a>
              <a href="/resume" target="_blank" rel="noopener" aria-describedby="new-tab-note">View résumé <span aria-hidden="true">↗</span></a>
              <a href="https://linkedin.com/in/umangsahu" target="_blank" rel="noopener" aria-describedby="new-tab-note">Contact on LinkedIn <span aria-hidden="true">↗</span></a>
            </div>
          </div>

        </section>

        <section className="section about" id="about" aria-labelledby="about-title">
          <div data-reveal>
            <h2 id="about-title">About me</h2>
            <p className="about-copy">I started by building web interfaces. At Great Learning, I moved into backend work alongside a senior developer. We sped up API responses with caching and fixed queries that fetched database records one at a time.</p>
          </div>
          <div className="skill-groups" id="skills" data-reveal>
            <div><h3>Backend</h3><ul className="tags"><li>Java</li><li>Spring Boot</li><li>REST APIs</li><li>Ruby on Rails</li><li>FastAPI</li></ul></div>
            <div><h3>Frontend</h3><ul className="tags"><li>TypeScript</li><li>React</li><li>Next.js</li></ul></div>
            <div><h3>Data &amp; delivery</h3><ul className="tags"><li>MySQL</li><li>PostgreSQL</li><li>Docker</li><li>GitHub Actions</li><li>Playwright</li></ul></div>
            <div>
              <h3>AI Fundamentals</h3>
              <ul className="tags">
                <li>Prompt engineering</li>
                <li>Model Context Protocol (MCP)</li>
                <li>Retrieval-augmented generation (RAG)</li>
                <li>AI guardrails</li>
                <li><a href="/knowledge/artificial-intelligence/tokenization">How AI generates a token <span aria-hidden="true">→</span></a></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section" id="work" aria-labelledby="work-title">
          <h2 id="work-title" data-reveal>Selected projects</h2>
          <div className="projects">
            <article className="project" data-reveal>
              <p className="meta">Backend · Personal project</p>
              <h3>Product Service</h3>
              <p>I built a product catalog API with Java, Spring Boot, and Spring Data JPA. Each product response includes its category from MySQL, so a client can fetch both in one request.</p>
              <div className="project-links">
                <a href="https://github.com/umangsahu/product-service/tree/feature" target="_blank" rel="noopener" aria-describedby="new-tab-note">Source code <span aria-hidden="true">↗</span></a>
                <a href="https://github.com/umangsahu/product-service/blob/feature/README.md" target="_blank" rel="noopener" aria-describedby="new-tab-note">Setup guide <span aria-hidden="true">↗</span></a>
              </div>
              <div className="api-demo">
                <p><strong>API demo</strong> · Fetch a sample product or create a sample category to see the JSON response.</p>
                <div className="demo-actions" hidden>
                  <button type="button" data-product>Fetch product</button>
                  <button type="button" data-category>Create category</button>
                </div>
                <p className="demo-status" role="status"></p>
                <div className="request" hidden>
                  <div className="route"><strong></strong><code></code></div>
                  <pre><code></code></pre>
                </div>
                <noscript><a href="/sample-product.json" target="_blank" rel="noopener" aria-describedby="new-tab-note">View sample product JSON <span aria-hidden="true">↗</span></a></noscript>
              </div>
            </article>
            <article className="project" data-reveal>
              <p className="meta">Internal tools · Great Learning</p>
              <h3>Program Launch Management</h3>
              <p>Our team brought program setup, fees, and publishing into one workspace for marketing. We cut launch time from 2–3 days to 1 day.</p>
              <details className="workflow">
                <summary>Explore the publishing workflow</summary>
                <ol>
                  <li><strong>Configure</strong> program details, fees, and themes.</li>
                  <li><strong>Preview</strong> page and asset changes.</li>
                  <li><strong>Verify</strong> forms, images, and SEO metadata with Playwright.</li>
                </ol>
              </details>
              <details className="contributions">
                <summary>Read my contributions</summary>
                <ul>
                  <li>Built the React interface for configuring programs and previewing pages.</li>
                  <li>Added an audit trail showing who published each change, what changed, and why.</li>
                  <li>Wrote Playwright checks that replaced 1.5–2 hours of manual testing per publish.</li>
                </ul>
              </details>
            </article>
          </div>
        </section>

        <section className="section" id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title" data-reveal>Experience</h2>
          <ol className="experience">
            <li data-reveal>
              <span className="dates">Aug 2025–Present</span>
              <div><h3>Associate Software Development Engineer · Great Learning</h3><p>Built browser-side image compression so the marketing team could upload smaller images. A 1 MB image could shrink to about 100 KB.</p></div>
            </li>
            <li data-reveal>
              <span className="dates">Jul 2024–Aug 2025</span>
              <div><h3>Software Developer · MountBlue at Great Learning</h3><p>Helped build Connect Now so learners could request an immediate callback. The team saw a 5% increase in enrollments over five months.</p></div>
            </li>
            <li data-reveal>
              <span className="dates">Jun 2023–Mar 2024</span>
              <div><h3>Frontend Developer · Time Wheel Online</h3><p>Built web interfaces.</p></div>
            </li>
          </ol>
        </section>



        <section className="section contact" data-reveal id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Let’s talk about backend roles</h2>
          <div className="links">
            <a className="primary" href="https://linkedin.com/in/umangsahu" target="_blank" rel="noopener" aria-describedby="new-tab-note">Message me on LinkedIn <span aria-hidden="true">↗</span></a>
            <a href="https://github.com/umangsahu?tab=repositories" target="_blank" rel="noopener" aria-describedby="new-tab-note">Browse my GitHub repositories <span aria-hidden="true">↗</span></a>
            </div>
        </section>
      </main>

      <footer className="wrap"><span>Umang Sahu · Bengaluru, India</span><a href="#intro">Back to top ↑</a></footer>
      <Script src="/reveals.js" />
      <Script src="/api-demo.js" />
    </>
  );
}
