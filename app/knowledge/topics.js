export const knowledgeName = "Learning Notes";
export const knowledgePath = "/knowledge";

export const categories = [
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    description: "Follow text through the vocabulary, vectors, and context that language models use.",
    topics: [
      { slug: "tokenization", title: "Understanding Tokenization", label: "Tokenization", description: "Learn how language models convert text to token IDs, then try byte-pair encoding and next-token sampling.", minutes: 8, keywords: "BPE byte pair encoding Karpathy GPT prompt vocabulary sampling" },
      { slug: "embeddings", title: "How Embeddings Represent Text", label: "Embeddings", description: "Learn how vectors represent tokens and how text embeddings make semantic search possible.", minutes: 2, keywords: "vectors similarity cosine semantic search" },
      { slug: "transformers", title: "How Transformers Use Attention", label: "Transformers", description: "Explore attention, token order, and how a transformer predicts the next token.", minutes: 2, keywords: "self attention query key value context positional encoding" },
      { slug: "rag", title: "Retrieval-Augmented Generation", label: "RAG", description: "Learn how RAG retrieves relevant documents and supplies them to a language model before it answers.", minutes: 2, keywords: "retrieval grounding chunking citations vector database" },
    ],
  },
  {
    slug: "java",
    name: "Java",
    description: "Choose data structures and understand how concurrent Java programs share work.",
    topics: [
      { slug: "collections", title: "Choosing Java Collections", label: "Collections", description: "Compare ArrayList, HashSet, and HashMap using examples from a product catalog.", minutes: 2, keywords: "List Set Map ArrayList HashSet HashMap complexity data structures" },
      { slug: "multithreading", title: "Java Multithreading", label: "Multithreading", description: "Learn when to use executor services and how to handle shared state and cancellation.", minutes: 2, keywords: "threads executors race conditions synchronization virtual threads" },
    ],
  },
  {
    slug: "spring-boot",
    name: "Spring Boot",
    description: "Understand how Spring assembles the dependencies behind a web service.",
    topics: [
      { slug: "dependency-injection", title: "Dependency Injection in Spring Boot", label: "Dependency Injection", description: "See how constructor injection connects controllers, services, and repositories in Spring Boot.", minutes: 2, keywords: "beans constructor controller service repository inversion of control testing" },
    ],
  },
  {
    slug: "system-design",
    name: "System Design",
    description: "See what happens to requests as they move through an application and its infrastructure.",
    topics: [
      { slug: "caching", title: "How Caching Reduces Latency", label: "Caching", description: "Learn how cache-aside, expiration, and invalidation affect API latency and data freshness.", minutes: 2, keywords: "TTL invalidation cache aside latency Redis freshness" },
      { slug: "load-balancing", title: "How Load Balancing Works", label: "Load Balancing", description: "Compare request routing strategies and understand what health checks protect.", minutes: 2, keywords: "round robin least connections proxy health checks" },
      { slug: "databases", title: "Database Indexes and Transactions", label: "Databases", description: "Understand how indexes speed up reads and how transactions keep related writes consistent.", minutes: 2, keywords: "SQL B-tree index transaction ACID isolation query plan" },
      { slug: "networking", title: "What Happens When You Open a URL?", label: "Networking", description: "Follow a browser request through DNS, the connection, TLS, and HTTP.", minutes: 2, keywords: "DNS TLS HTTPS HTTP TCP QUIC networking browser" },
    ],
  },
];

export const topics = categories.flatMap(category => category.topics.map(topic => ({
  ...topic,
  category,
  path: `${knowledgePath}/${category.slug}/${topic.slug}`,
})));

export const knowledgePaths = [
  knowledgePath,
  ...categories.map(category => `${knowledgePath}/${category.slug}`),
  ...topics.map(topic => topic.path),
];
