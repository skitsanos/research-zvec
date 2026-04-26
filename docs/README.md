# Zvec Research Notes

This folder documents the research direction for this project. The current code is a Bun-based demo that uses OpenAI embeddings and Zvec as an embedded vector database.

Start here:

- [Original Redis and Zvec background brief](./redis-and-zvec.md)
- [Zvec standalone model](./zvec-standalone.md)
- [Bun, OpenAI, and Zvec demo flow](./bun-openai-zvec-demo.md)
- [Redis integration boundary](./redis-integration.md)
- [Incremental demo plan](./incremental-demos.md)
- [Terms and concepts](./terms.md)

## Current Position

Zvec does not need Redis. It runs in-process inside the application and persists collections on local disk. Redis is useful as a separate system for metadata, coordination, caching, function-backed server logic, queues, counters, or audit trails.

For this project, the first architecture is:

```text
Bun process
  |-- OpenAI embeddings API
  |-- Zvec embedded collection on disk
  `-- optional Redis backend later
```

The first runnable demo is:

```bash
bun run demo:semantic
```

## Source Material

- Zvec overview: https://zvec.org/en/docs/db/
- Zvec quickstart: https://zvec.org/en/docs/db/quickstart/
- Zvec data modeling: https://zvec.org/en/docs/db/concepts/data-modeling/
- Zvec data operations: https://zvec.org/en/docs/db/data-operations/
- Zvec create collection: https://zvec.org/en/docs/collections/create/
- Zvec vector indexes: https://zvec.org/en/docs/concepts/vector-index/
- Bun Redis docs: https://bun.com/docs/runtime/redis
- Redis Functions docs: https://redis.io/docs/latest/develop/programmability/functions-intro/
