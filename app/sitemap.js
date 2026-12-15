import { routes, siteUrl } from "./site";

import { knowledgePaths } from "./knowledge/topics";

export default function sitemap() {
  return [...routes, ...knowledgePaths].map(path => ({ url: new URL(path, siteUrl).href }));
}
