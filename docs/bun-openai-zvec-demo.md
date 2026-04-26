# Bun, OpenAI, and Zvec Demo Flow

The first demo is implemented in [src/demo-semantic-search.ts](../src/demo-semantic-search.ts).

It proves the minimal standalone loop:

```text
text documents
  -> OpenAI embeddings
  -> Zvec collection
  -> OpenAI embedding for query
  -> Zvec similarity search
  -> ranked results
```

## Runtime

The project uses Bun as the TypeScript runtime.

Run:

```bash
bun run demo:semantic
```

Bun automatically loads `.env`, so a local `.env` with `OPENAI_API_KEY=...` is enough.

## Dependencies

The demo uses:

- `openai` for embeddings.
- `@zvec/zvec` for embedded vector storage and search.
- Bun for TypeScript execution and package management.

## Embedding Step

The demo embeds four short research notes and one query.

Defaults:

```text
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_EMBEDDING_DIMENSIONS=256
```

The `dimensions` parameter keeps the demo cheap and fast. It also makes the Zvec schema explicit, because the vector field dimension must equal the embedding length.

## Collection Creation

On each run, the demo deletes and recreates:

```text
.data/zvec/openai-semantic-demo
```

This is intentional. The first demo should be deterministic and easy to rerun.

The schema contains:

- `title`: string field.
- `tag`: string field.
- `body`: string field.
- `embedding`: `VECTOR_FP32` vector field.

The vector index is:

```text
FLAT + COSINE
```

Flat search is a good first index because it is exact and has little tuning surface. It is not the final production choice for large collections.

## Insert Step

The demo inserts a batch of documents:

```ts
collection.insertSync(records);
```

Each record includes scalar fields and one embedding vector.

If any insert status is not `ok`, the script fails immediately. This is deliberate because schema mismatch and vector dimension mismatch should be loud in demos.

## Query Step

The demo embeds a natural-language query and asks Zvec for the nearest documents:

```ts
collection.querySync({
  fieldName: "embedding",
  vector: queryEmbedding,
  topk: 3,
  outputFields: ["title", "tag", "body"],
});
```

Default query:

```text
How do I keep Redis server-side logic versioned and callable by name?
```

Expected behavior: the Redis Functions note should rank first.

## Configuration

Required:

```bash
OPENAI_API_KEY=...
```

Optional:

```bash
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_EMBEDDING_DIMENSIONS=256
ZVEC_DEMO_QUERY="How do Redis Functions help app logic?"
ZVEC_COLLECTION_PATH=.data/zvec/openai-semantic-demo
```

## Current Limitations

The first demo is intentionally small:

- No Redis.
- No HTTP API.
- No chunking pipeline.
- No incremental upsert mode.
- No persistent corpus file.
- No test fixture with mocked embeddings.

Those should be added one at a time so we can observe Zvec behavior clearly.
