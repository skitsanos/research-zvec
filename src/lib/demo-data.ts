export type DemoDoc = {
  id: string;
  title: string;
  tag: string;
  year: number;
  body: string;
};

export const demoDocs: DemoDoc[] = [
  {
    id: "redis-functions",
    title: "Redis Functions",
    tag: "redis",
    year: 2022,
    body:
      "Redis Functions persist named Lua logic inside Redis 7 and let clients call it with FCALL or FCALL_RO.",
  },
  {
    id: "zvec-embedded",
    title: "Zvec Embedded Search",
    tag: "zvec",
    year: 2026,
    body:
      "Zvec is an in-process vector database for local semantic search without running a separate vector service.",
  },
  {
    id: "bun-runtime",
    title: "Bun Runtime",
    tag: "bun",
    year: 2026,
    body:
      "Bun can run TypeScript directly and includes native APIs such as Redis, SQLite, shell commands, and package management.",
  },
  {
    id: "rag-pattern",
    title: "Local RAG Pattern",
    tag: "rag",
    year: 2025,
    body:
      "A lightweight RAG app can embed local notes, store vectors on disk, retrieve relevant chunks, and pass them to a model.",
  },
  {
    id: "redis-sidecar",
    title: "Redis Metadata Sidecar",
    tag: "redis",
    year: 2026,
    body:
      "Redis can enrich Zvec search results with metadata, counters, ingestion state, and server-side functions without owning vector search.",
  },
  {
    id: "hnsw-index",
    title: "HNSW Vector Index",
    tag: "zvec",
    year: 2026,
    body:
      "HNSW is an approximate graph index for low-latency nearest-neighbor search with recall and memory trade-offs.",
  },
];

export function textForEmbedding(doc: DemoDoc): string {
  return `${doc.title}\nTag: ${doc.tag}\nYear: ${doc.year}\n${doc.body}`;
}
