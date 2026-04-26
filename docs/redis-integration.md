# Redis Integration Boundary

Redis is optional for Zvec. Zvec works on its own as an embedded vector database. Redis becomes useful when we want server-side coordination, shared state, caching, counters, pub/sub, or deployable Redis Functions.

## What Redis Can Do

Redis can own:

- Metadata lookup tables.
- Cache entries.
- Rate limits.
- Session state.
- Ingestion queues.
- Pub/sub notifications.
- Counters and statistics.
- Redis Functions for server-side logic.

With Bun's native Redis client, we can call Redis commands directly and use `send` for commands that do not have convenience wrappers, including `FUNCTION LOAD` and `FCALL`.

## What Redis Functions Can Do

Redis Functions are persistent, named functions loaded into Redis and invoked by name. They are useful for logic that should live near Redis data.

Example responsibilities:

- Atomically update metadata records.
- Enforce cache invalidation rules.
- Maintain counters when documents are indexed.
- Record ingestion state transitions.
- Normalize Redis-side keys and hash structures.

## What Redis Functions Cannot Do Here

Redis Functions run inside Redis's Lua engine. They cannot import Bun packages, call `@zvec/zvec`, or run OpenAI SDK code.

So this is not the architecture:

```text
Redis Function
  -> import @zvec/zvec
  -> query local Zvec collection
```

That boundary matters. Zvec lives in the Bun process. Redis Functions live in Redis.

## Practical Architecture

Use Bun as the orchestrator:

```text
Bun process
  |-- generates embeddings with OpenAI
  |-- writes/searches Zvec on local disk
  |-- calls Redis for metadata and coordination
  `-- calls Redis Functions for Redis-side atomic logic
```

The Redis-backed version of a search request could look like:

```text
1. Bun receives query text.
2. Bun creates an OpenAI query embedding.
3. Bun searches Zvec.
4. Bun asks Redis for metadata or policy data for result IDs.
5. Bun returns merged results.
```

The Redis-backed version of ingestion could look like:

```text
1. Bun reads source documents.
2. Bun chunks and embeds text.
3. Bun writes vectors into Zvec.
4. Bun calls Redis Function to record document/index state.
5. Bun publishes an event or updates counters in Redis.
```

## Docker Redis

For local Redis experiments:

```bash
docker run --rm -p 6379:6379 redis:7.2
```

For this project, Redis should be introduced after the standalone Zvec demos are clear. Otherwise it will obscure which behavior belongs to Zvec and which behavior belongs to Redis.
