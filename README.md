# Zvec Redis Research

This is a Bun research project for exploring [Zvec](https://zvec.org/en/docs/db/) as an embedded vector database, with optional Redis integration for metadata and server-side coordination.

The core idea is deliberately simple:

```text
Bun process
  |-- OpenAI embeddings
  |-- Zvec collection on local disk
  `-- optional Redis sidecar
```

Zvec does not require Redis. It runs in-process inside the Bun app and persists collections under `.data/`. Redis is introduced only where it is useful as a metadata/cache/function sidecar.

## Requirements

- Bun 1.3+
- Docker, for Redis demos
- Task, optional but recommended
- `OPENAI_API_KEY`

Install dependencies:

```bash
bun install
```

Create a local `.env`:

```bash
OPENAI_API_KEY=...
```

Bun loads `.env` automatically.

## Quick Start

Run the basic standalone Zvec demo:

```bash
task demo-semantic
```

or without Task:

```bash
bun run demo:semantic
```

The demo embeds a small research corpus with OpenAI, writes it to a local Zvec collection, and runs a semantic query.

## Demos

| Task | Script | What it shows |
| --- | --- | --- |
| `task demo-semantic` | `src/demo-semantic-search.ts` | Basic OpenAI embeddings + Zvec vector search |
| `task demo-persistent` | `src/demo-persistent-collection.ts` | Reopen an existing Zvec collection and upsert records |
| `task demo-filtered` | `src/demo-filtered-search.ts` | Combine vector search with indexed scalar filters |
| `task demo-hnsw` | `src/demo-hnsw.ts` | Compare Flat and HNSW indexes on the same corpus |
| `task demo-redis` | `src/demo-redis-sidecar.ts` | Use Redis metadata next to Zvec search results |
| `task demo-rag` | `src/demo-rag.ts` | Retrieve Zvec context and generate an OpenAI answer |

Run all non-Redis demos:

```bash
task demo-all
```

The Redis sidecar demo starts Dockerized Redis automatically:

```bash
task demo-redis
```

You can also manage Redis directly:

```bash
task redis-start
task redis-stop
```

## Configuration

Environment variables:

```bash
OPENAI_API_KEY=...
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_EMBEDDING_DIMENSIONS=256
OPENAI_RESPONSE_MODEL=gpt-5.4
ZVEC_DEMO_QUERY="How do Redis Functions help app logic?"
ZVEC_COLLECTION_PATH=.data/zvec/openai-semantic-demo
REDIS_URL=redis://localhost:6379
```

Notes:

- `OPENAI_EMBEDDING_DIMENSIONS` must match the Zvec vector field dimension.
- `ZVEC_COLLECTION_PATH` overrides the collection path for whichever demo is running.
- Demo collections are local runtime state and are ignored by git.

## Project Layout

```text
src/
  demo-*.ts          runnable demos
  lib/               shared corpus, OpenAI, and Zvec helpers
docs/
  *.md               research notes and architecture boundaries
Taskfile.yaml        demo and Redis task runner
```

Start with [docs/README.md](docs/README.md) for the research notes.

## Development

Run TypeScript checks:

```bash
task check
```

or:

```bash
bun run check
```

There are no test files yet. When tests are added, use:

```bash
bun test
```

## Architecture Boundary

Zvec owns vector storage and search inside the Bun process.

Redis can own metadata, counters, queues, cache policy, and Redis Functions. Redis Functions cannot import `@zvec/zvec` or call OpenAI; they run inside Redis Lua. Bun is the orchestrator when both systems are used together.
