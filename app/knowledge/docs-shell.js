import TopicSearch from "./search";
import { categories, knowledgeName, knowledgePath, topics } from "./topics";
import "./knowledge.css";

const searchTopics = topics.map(({ path, title, category, label, description, keywords }) => ({
  path,
  title,
  category: category.name,
  searchText: [title, category.name, label, description, keywords].join(" ").toLowerCase(),
}));

function TopicNav({ current }) {
  return (
    <nav className="docs-nav" aria-label="Knowledge topics">
      <div className="nav-group">
        <p className="nav-group-title">Get started</p>
        <a href={knowledgePath} aria-current={current === knowledgePath ? "page" : undefined}>Introduction</a>
      </div>
      {categories.map(category => {
        const path = `${knowledgePath}/${category.slug}`;
        return (
          <div className="nav-group" key={category.slug}>
            <a className="nav-group-title" href={path} aria-current={current === path ? "page" : undefined}>{category.name}</a>
            {category.topics.map(topic => {
              const topicPath = `${path}/${topic.slug}`;
              return <a href={topicPath} key={topic.slug} aria-current={current === topicPath ? "page" : undefined}>{topic.label}</a>;
            })}
          </div>
        );
      })}
    </nav>
  );
}

export default function DocsShell({ current, children }) {
  return (
    <div className="knowledge">
      <a className="docs-skip" href="#content">Skip to content</a>
      <header className="docs-top">
        <div className="docs-header-inner">
          <div className="docs-brand">
            <a className="docs-home-link" href="/" aria-label="Back to portfolio"><span aria-hidden="true">←</span> Portfolio</a>
            <span aria-hidden="true">/</span>
            <a href={knowledgePath} className="docs-brand-name">{knowledgeName}</a>
          </div>
          <TopicSearch topics={searchTopics} />
        </div>
      </header>
      <div className="docs-layout">
        <aside className="docs-sidebar"><TopicNav current={current} /></aside>
        <details className="docs-mobile-nav">
          <summary>Browse topics</summary>
          <TopicNav current={current} />
        </details>
        <main id="content" className="docs-main">{children}</main>
      </div>
    </div>
  );
}
