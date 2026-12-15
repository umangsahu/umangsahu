import { notFound } from "next/navigation";
import { pageMetadata, siteUrl } from "../../../site";
import Breadcrumbs from "../../breadcrumbs";
import DocsShell from "../../docs-shell";
import { knowledgeName, knowledgePath, topics } from "../../topics";

const articles = {
  tokenization: () => import("../../../../content/knowledge/tokenization.mdx"),
  embeddings: () => import("../../../../content/knowledge/embeddings.mdx"),
  transformers: () => import("../../../../content/knowledge/transformers.mdx"),
  rag: () => import("../../../../content/knowledge/rag.mdx"),
  collections: () => import("../../../../content/knowledge/collections.mdx"),
  multithreading: () => import("../../../../content/knowledge/multithreading.mdx"),
  "dependency-injection": () => import("../../../../content/knowledge/dependency-injection.mdx"),
  caching: () => import("../../../../content/knowledge/caching.mdx"),
  "load-balancing": () => import("../../../../content/knowledge/load-balancing.mdx"),
  databases: () => import("../../../../content/knowledge/databases.mdx"),
  networking: () => import("../../../../content/knowledge/networking.mdx"),
};

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map(topic => ({ category: topic.category.slug, topic: topic.slug }));
}

async function findTopic(params) {
  const { category, topic } = await params;
  const match = topics.find(item => item.category.slug === category && item.slug === topic);
  if (!match) notFound();
  return match;
}

export async function generateMetadata({ params }) {
  const topic = await findTopic(params);
  return pageMetadata(topic.path, `${topic.title} | Umang Sahu`, topic.description);
}

export default async function TopicPage({ params }) {
  const topic = await findTopic(params);
  const { default: Article } = await articles[topic.slug]();
  const index = topics.indexOf(topic);
  const previous = topics[index - 1] ?? { path: knowledgePath, label: "Introduction" };
  const next = topics[index + 1];
  const related = topics.filter(item => item !== topic && item.category === topic.category).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    author: { "@type": "Person", name: "Umang Sahu", url: siteUrl },
    headline: topic.title,
    description: topic.description,
    url: new URL(topic.path, siteUrl).href,
    mainEntityOfPage: new URL(topic.path, siteUrl).href,
  };

  return (
    <DocsShell current={topic.path}>
      <Breadcrumbs items={[
        { name: knowledgeName, path: knowledgePath },
        { name: topic.category.name, path: `${knowledgePath}/${topic.category.slug}` },
        { name: topic.label, path: topic.path },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="article-header">
        <h1>{topic.title}</h1>
        <p className="docs-lead">{topic.description}</p>
        <p className="article-meta">{topic.minutes} min read · Beginner</p>
      </header>
      <article className="docs-article">
        <Article />
      </article>
      {related.length > 0 && (
        <section className="docs-related" aria-label="Related topics">
          <h2>Related topics</h2>
          <ul>{related.map(item => <li key={item.path}><a href={item.path}>{item.label}</a></li>)}</ul>
        </section>
      )}
      <nav className="article-pagination" aria-label="Article navigation">
        <a href={previous.path}><span>← Previous</span>{previous.label}</a>
        {next && <a href={next.path}><span>Next →</span>{next.label}</a>}
      </nav>
    </DocsShell>
  );
}
