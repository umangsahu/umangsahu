import { pageMetadata } from "../site";
import DocsShell from "./docs-shell";
import { categories, knowledgeName, knowledgePath, topics } from "./topics";

export const metadata = pageMetadata(
  knowledgePath,
  `${knowledgeName} | AI, Java, and System Design | Umang Sahu`,
  "Learn the fundamentals of AI, Java, Spring Boot, and system design through concise guides and interactive examples."
);

export default function KnowledgeHome() {
  const firstTopic = topics[0];

  return (
    <DocsShell current={knowledgePath}>
      <div className="docs-hero">
        <p className="docs-kicker">Introduction</p>
        <h1>{knowledgeName}</h1>
        <p className="docs-lead">Start with how AI reads a prompt, or explore the Java and system design concepts behind everyday software.</p>
        <a className="docs-action" href={firstTopic.path}>Start with tokenization <span aria-hidden="true">→</span></a>
      </div>
      <section className="docs-topics" aria-labelledby="topics-heading">
        <h2 id="topics-heading">Browse by topic</h2>
        <div className="docs-grid">
          {categories.map((category, index) => (
            <a className="docs-card" href={`${knowledgePath}/${category.slug}`} key={category.slug}>
              <span className={`subject-icon subject-icon-${index}`} aria-hidden="true">{["✧", "{ }", "↳", "⊞"][index]}</span>
              <span className="card-arrow" aria-hidden="true">↗</span>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </a>
          ))}
        </div>
      </section>
      <p className="docs-learning-note"><strong>Learning disclaimer.</strong> I share only what I’m currently learning. Writing about these topics helps me deepen my understanding, build my knowledge, and grow more confident. I may update these notes as I learn more.</p>
    </DocsShell>
  );
}
