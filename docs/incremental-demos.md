# Incremental Demo Plan

The goal is to learn Zvec behavior step by step. Each demo should isolate one concept.

## Demo 1: Semantic Search

Status: implemented.

File:

```text
src/demo-semantic-search.ts
```

Demonstrates:

- OpenAI text embeddings.
- Zvec collection creation.
- Scalar fields plus vector field.
- Batch insert.
- Basic vector query.
- Deterministic local collection reset.

Run:

```bash
bun run demo:semantic
```

## Demo 2: Persistent Collection

Status: implemented.

Goal: stop deleting the collection on every run.

Demonstrates:

- `ZVecOpen` for existing collections.
- `upsertSync` instead of always inserting.
- Reusing local vector storage across process restarts.
- Basic inspection through `collection.schema` and `collection.stats`.

Script:

```text
src/demo-persistent-collection.ts
```

## Demo 3: Filtering

Status: implemented.

Goal: combine vector search with scalar filters.

Demonstrates:

- Indexed scalar fields.
- Filter expressions such as `tag = "redis"` or numeric ranges.
- Difference between metadata filtering and semantic ranking.

Script:

```text
src/demo-filtered-search.ts
```

## Demo 4: HNSW Index

Status: implemented.

Goal: move beyond Flat index.

Demonstrates:

- `HNSW` index configuration.
- Query-time tuning with `ef`.
- Accuracy and latency trade-offs compared with Flat.

Script:

```text
src/demo-hnsw.ts
```

## Demo 5: Redis Metadata Sidecar

Status: implemented.

Goal: keep Zvec standalone for vector search, but enrich results from Redis.

Demonstrates:

- Bun native Redis client.
- Redis hashes keyed by Zvec document ID.
- Redis Functions for atomic metadata updates.
- Result merge in Bun after Zvec query.

Script:

```text
src/demo-redis-sidecar.ts
```

## Demo 6: Mini RAG Loop

Status: implemented.

Goal: query Zvec and use the retrieved context with a model response.

Demonstrates:

- Retrieval.
- Context assembly.
- Model answer generation.
- Clear source attribution from retrieved docs.

Script:

```text
src/demo-rag.ts
```

## Guardrails

- Keep each demo runnable with `bun run`.
- Prefer small local data until behavior is clear.
- Add tests once we introduce reusable modules.
- Keep Redis out of demos until the standalone Zvec flow is well understood.
- Keep OpenAI model and dimensions configurable through environment variables.
