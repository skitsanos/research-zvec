import {
  demoCollectionPath,
  openOrCreateDemoCollection,
  printResults,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";

const collectionPath = demoCollectionPath("persistent-demo");
const query = process.env.ZVEC_DEMO_QUERY ?? "What runs embedded inside my application?";

async function main(): Promise<void> {
  printSettings(collectionPath);

  const { collection, created } = await openOrCreateDemoCollection(collectionPath);

  try {
    console.log(created ? "Created collection." : "Opened existing collection.");
    console.log(`Schema: ${collection.schema.toString()}`);
    console.log(`Stats: ${JSON.stringify(collection.stats, null, 2)}`);
    console.log("");

    const fetched = collection.fetchSync("zvec-embedded");
    console.log(`Fetched by ID: ${JSON.stringify(fetched["zvec-embedded"]?.fields, null, 2)}`);
    console.log("");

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
