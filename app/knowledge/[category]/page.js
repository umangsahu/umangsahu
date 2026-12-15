import { notFound } from "next/navigation";
import { pageMetadata } from "../../site";
import Breadcrumbs from "../breadcrumbs";
import DocsShell from "../docs-shell";
import { categories, knowledgeName, knowledgePath, topics } from "../topics";

export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ slug }) => ({ category: slug }));

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  const category = categories.find(item => item.slug === slug);
  if (!category) notFound();
  return pageMetadata(`${knowledgePath}/${slug}`, `${category.name} Fundamentals | Umang Sahu`, category.description);
}

export default async function CategoryPage({ params }) {
  const { category: slug } = await params;
  const category = categories.find(item => item.slug === slug);
  if (!category) notFound();
  const path = `${knowledgePath}/${slug}`;

  return (
    <DocsShell current={path}>
      <Breadcrumbs items={[{ name: knowledgeName, path: knowledgePath }, { name: category.name, path }]} />
      <h1>{category.name}</h1>
      <p className="docs-lead">{category.description}</p>
      <div className="docs-grid docs-category-grid">
        {topics.filter(topic => topic.category.slug === slug).map(topic => (
          <a className="docs-card" key={topic.slug} href={topic.path}>
            <span className="card-arrow" aria-hidden="true">↗</span>
            <h2>{topic.label}</h2>
            <p>{topic.description}</p>
          </a>
        ))}
      </div>
    </DocsShell>
  );
}
