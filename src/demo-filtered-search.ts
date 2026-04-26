import {
  createResetDemoCollection,
  demoCollectionPath,
  printResults,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";

const collectionPath = demoCollectionPath("filtered-search-demo");
const query = process.env.ZVEC_DEMO_QUERY ?? "How can Redis support a local vector search app?";

async function main(): Promise<void> {
  printSettings(collectionPath);

  const { collection } = await createResetDemoCollection(collectionPath, {
    name: "filtered_search_demo",
    indexedFields: true,
  });

  try {
    const vector = await queryEmbedding(query);

    const unfiltered = collection.querySync({
      fieldName: "embedding",
      vector,
      topk: 4,
      outputFields: ["title", "tag", "year", "body"],
    });

    const redisOnly = collection.querySync({
      fieldName: "embedding",
      vector,
      topk: 4,
      filter: 'tag = "redis"',
      outputFields: ["title", "tag", "year", "body"],
    });

    const currentOnly = collection.querySync({
      fieldName: "embedding",
      vector,
      topk: 4,
      filter: "year > 2025",
      outputFields: ["title", "tag", "year", "body"],
    });

    console.log(`Query: ${query}`);
    console.log("");
    console.log("Unfiltered:");
    printResults(unfiltered);
    console.log("");
    console.log('Filtered: tag = "redis"');
    printResults(redisOnly);
    console.log("");
    console.log("Filtered: year > 2025");
    printResults(currentOnly);
  } finally {
    collection.closeSync();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
