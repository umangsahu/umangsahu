import createMDX from "@next/mdx";

const nextConfig = {
  pageExtensions: ["js", "mdx"],
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/resume.html", destination: "/resume", permanent: true },
      { source: "/token-generation.html", destination: "/knowledge/artificial-intelligence/tokenization", permanent: true },
      { source: "/token-generation", destination: "/knowledge/artificial-intelligence/tokenization", permanent: true },
    ];
  },
};

export default createMDX({ options: { remarkPlugins: ["remark-gfm"] } })(nextConfig);
