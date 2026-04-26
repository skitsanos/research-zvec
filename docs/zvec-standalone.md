# Zvec Standalone Model

Zvec is an embedded vector database. "Embedded" means the application loads the Zvec library directly and calls it in-process. There is no Zvec server, daemon, network protocol, cluster, or Redis backend required.

In this project, Bun imports the Node.js binding from `@zvec/zvec`, creates or opens a collection path on disk, and calls synchronous collection methods such as `insertSync`, `querySync`, and `closeSync`.

## What Zvec Owns

Zvec owns:

- Collection storage on disk.
- Document IDs.
- Scalar fields such as `title`, `tag`, or `body`.
- Vector fields such as `embedding`.
- Vector index configuration.
- Similarity queries.
- Optional scalar filtering when fields are indexed appropriately.

The official docs describe Zvec collections as self-contained directories. A collection can be moved as a directory and reopened by path. This makes Zvec closer to SQLite-style local storage than to a remote vector service.

## Collections

A collection is the top-level storage unit. It is similar to a table: every document in that collection conforms to the collection schema.

The schema has:

- `name`: collection identifier.
- `fields`: scalar columns, for example strings, booleans, integers, floats, and arrays.
- `vectors`: vector columns, for example `VECTOR_FP32` or sparse vector types.

Our first demo creates one collection:

```text
.data/zvec/openai-semantic-demo
```

and one vector field:

```text
embedding: VECTOR_FP32, dimension 256, metric COSINE
```

The dimension must match the embedding length returned by OpenAI. If the model returns 256 values, the Zvec vector schema must declare dimension `256`.

## Documents

A Zvec document has three parts:

- `id`: unique string key.
- `fields`: scalar data.
- `vectors`: one or more vectors by field name.

Example shape:

```ts
{
  id: "redis-functions",
  fields: {
    title: "Redis Functions",
    tag: "redis",
    body: "Redis Functions persist named Lua logic inside Redis 7..."
  },
  vectors: {
    embedding: [0.0123, -0.0456, ...]
  }
}
```

The document ID is stable. The fields and vectors must match the collection schema.

## Querying

Vector search takes a query vector and returns the nearest documents.

In the demo:

1. We embed the user query with OpenAI.
2. We call `collection.querySync`.
3. Zvec compares that query vector against stored document vectors.
4. Zvec returns ranked documents with scores.

The current query uses:

```ts
collection.querySync({
  fieldName: "embedding",
  vector: queryEmbedding,
  topk: 3,
  outputFields: ["title", "tag", "body"],
});
```

## Indexes

Every vector field needs a vector index for similarity search. Zvec supports multiple index strategies.

For early demos, use `FLAT`:

- Exact brute-force search.
- Simple configuration.
- Good baseline for small datasets.
- Search cost grows linearly with data size.

For larger demos, evaluate `HNSW`:

- Approximate nearest neighbor search.
- Better latency at larger scale.
- More parameters and memory usage.
- Useful once the demo has enough vectors for performance to matter.

IVF and quantized indexes are later-stage experiments. They matter when memory, scale, and latency trade-offs become important.

## Persistence and Access

Zvec persists each collection on disk in its own directory. The docs also call out durable storage through write-ahead logging and concurrent read access, with writes being single-process exclusive.

That implies a practical rule for this project:

- One writer process should own ingestion or mutation.
- Multiple read-only processes can open a collection for search.
- Do not treat Zvec as a networked multi-writer database.

## What Zvec Does Not Do

Zvec does not generate embeddings. It stores and searches vectors. Embeddings come from a model, such as OpenAI `text-embedding-3-small`.

Zvec also does not replace every backend concern. It does not provide Redis Functions, distributed locks, pub/sub, durable job queues, HTTP APIs, authentication, or cross-service coordination. Those remain application or backend concerns.
