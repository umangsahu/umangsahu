export const siteName = "Umang Sahu";
export const siteUrl = "https://umang-sahu.com";
export const routes = ["/", "/resume"];

export function canonicalUrl(path) {
  const url = new URL(path, siteUrl);
  if (process.env.PORTFOLIO_STATIC_EXPORT === "true" && !url.pathname.endsWith("/")) {
    url.pathname += "/";
  }
  return url.href;
}

export function pageMetadata(path, title, description) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName,
      title,
      description,
      images: [{ url: "/favicon.png", width: 384, height: 384, alt: "Umang Sahu’s green u. monogram" }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: ["/favicon.png"],
    },
  };
}
