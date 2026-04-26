import {
  createResetDemoCollection,
  demoCollectionPath,
  printResults,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";

const query =
  process.env.ZVEC_DEMO_QUERY ??
  "How do I keep Redis server-side logic versioned and callable by name?";

const collectionPath = demoCollectionPath("openai-semantic-demo");

async function main(): Promise<void> {
  printSettings(collectionPath);

  const { collection } = await createResetDemoCollection(collectionPath, {
    name: "openai_semantic_demo",
  });

  try {
    const results = collection.querySync({
      fieldName: "embedding",
      vector: await queryEmbedding(query),
      topk: 3,
      outputFields: ["title", "tag", "year", "body"],
    });

    console.log(`Query: ${query}`);
    console.log("");
    printResults(results);
  } finally {
    collection.closeSync();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
