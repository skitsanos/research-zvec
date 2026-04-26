import { RedisClient } from "bun";
import {
  createResetDemoCollection,
  demoCollectionPath,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";

const collectionPath = demoCollectionPath("redis-sidecar-demo");
const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
const query = process.env.ZVEC_DEMO_QUERY ?? "How can Redis help around an embedded vector database?";

const library = `#!lua name=zvec_meta
redis.register_function('record_indexed', function(keys, args)
  local key = keys[1]
  redis.call('HSET', key, 'doc_id', args[1], 'title', args[2], 'tag', args[3], 'indexed_at', args[4])
  redis.call('INCR', 'zvec:stats:indexed_count')
  return redis.call('HGETALL', key)
end)
`;

function hashToObject(values: unknown): Record<string, string> {
  if (values && typeof values === "object" && !Array.isArray(values)) {
    return Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, String(value)]),
    );
  }

  if (!Array.isArray(values)) {
    return {};
  }

  const result: Record<string, string> = {};
  for (let index = 0; index < values.length; index += 2) {
    const key = String(values[index]);
    const value = String(values[index + 1] ?? "");
    result[key] = value;
  }
  return result;
}

async function main(): Promise<void> {
  printSettings(collectionPath);
  console.log(`Redis URL: ${redisUrl}`);
  console.log("");

  const redis = new RedisClient(redisUrl, {
    connectionTimeout: 1_000,
    autoReconnect: false,
    maxRetries: 1,
    enableOfflineQueue: false,
  });

  try {
    await redis.connect();
  } catch (error) {
    redis.close();
    throw new Error(
      `Could not connect to Redis at ${redisUrl}. Start Redis first, for example: docker run --rm -p 6379:6379 redis:7.2\n${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const { collection } = await createResetDemoCollection(collectionPath, {
    name: "redis_sidecar_demo",
  });

  try {
    await redis.send("FUNCTION", ["LOAD", "REPLACE", library]);

    for (const id of ["redis-functions", "zvec-embedded", "redis-sidecar"]) {
      const doc = collection.fetchSync(id)[id];
      if (!doc) {
        continue;
      }

      await redis.send("FCALL", [
        "record_indexed",
        "1",
        `zvec:doc:${id}`,
        id,
        String(doc.fields.title),
        String(doc.fields.tag),
        new Date().toISOString(),
      ]);
    }

    const results = collection.querySync({
      fieldName: "embedding",
      vector: await queryEmbedding(query),
      topk: 3,
      outputFields: ["title", "tag", "year", "body"],
    });

    console.log(`Query: ${query}`);
    console.log("");

    for (const [index, result] of results.entries()) {
      const metadata = hashToObject(await redis.send("HGETALL", [`zvec:doc:${result.id}`]));

      console.log(`${index + 1}. ${String(result.fields.title)} [${String(result.fields.tag)}]`);
      console.log(`   zvec score: ${result.score.toFixed(6)}`);
      console.log(`   redis metadata: ${JSON.stringify(metadata)}`);
    }

    const indexedCount = await redis.send("GET", ["zvec:stats:indexed_count"]);
    console.log("");
    console.log(`Redis indexed counter: ${indexedCount}`);
  } finally {
    collection.closeSync();
    redis.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
