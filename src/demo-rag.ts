import { answerWithContext, responseModel } from "./lib/openai";
import {
  contextFromResults,
  createResetDemoCollection,
  demoCollectionPath,
  printResults,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";

const collectionPath = demoCollectionPath("mini-rag-demo");
const question =
  process.env.ZVEC_DEMO_QUERY ??
  "Explain where Zvec should run and where Redis Functions should run in this project.";

async function main(): Promise<void> {
  printSettings(collectionPath);
  console.log(`Response model: ${responseModel}`);
  console.log("");

  const { collection } = await createResetDemoCollection(collectionPath, {
    name: "mini_rag_demo",
  });

  try {
    const results = collection.querySync({
      fieldName: "embedding",
      vector: await queryEmbedding(question),
      topk: 4,
      outputFields: ["title", "tag", "year", "body"],
    });

    const context = contextFromResults(results);
    const answer = await answerWithContext(question, context);

    console.log(`Question: ${question}`);
    console.log("");
    console.log("Retrieved context:");
    printResults(results);
    console.log("");
    console.log("Answer:");
    console.log(answer);
  } finally {
    collection.closeSync();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
