import createMDX from "@next/mdx";

const staticExport = process.env.PORTFOLIO_STATIC_EXPORT === "true";
const legacyRedirects = [
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/resume.html", destination: "/resume", permanent: true },
  { source: "/token-generation.html", destination: "/knowledge/artificial-intelligence/tokenization", permanent: true },
  { source: "/token-generation", destination: "/knowledge/artificial-intelligence/tokenization", permanent: true },
];

const nextConfig = {
  pageExtensions: ["js", "mdx"],
  poweredByHeader: false,
  ...(staticExport
    ? { output: "export", trailingSlash: true }
    : { redirects: async () => legacyRedirects }),
};

export default createMDX({ options: { remarkPlugins: ["remark-gfm"] } })(nextConfig);
