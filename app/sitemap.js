import { canonicalUrl, routes } from "./site";

import { knowledgePaths } from "./knowledge/topics";

export const dynamic = "force-static";

export default function sitemap() {
  return [...routes, ...knowledgePaths].map(path => ({ url: canonicalUrl(path) }));
}
