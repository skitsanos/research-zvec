import { performance } from "node:perf_hooks";
import {
  createResetDemoCollection,
  demoCollectionPath,
  printResult,
  printSettings,
  queryEmbedding,
} from "./lib/zvec-demo";
import { ZVecIndexType } from "@zvec/zvec";

const flatPath = demoCollectionPath("flat-index-demo");
const hnswPath = demoCollectionPath("hnsw-index-demo");
const query = process.env.ZVEC_DEMO_QUERY ?? "Which index should I use for low latency vector search?";

function timed<T>(label: string, fn: () => T): T {
  const started = performance.now();
  const value = fn();
  const elapsed = performance.now() - started;
  console.log(`${label}: ${elapsed.toFixed(3)}ms`);
  return value;
}

async function main(): Promise<void> {
  printSettings(hnswPath);
  console.log(`Flat comparison path: ${flatPath}`);
  console.log("");

  const { collection: flat } = await createResetDemoCollection(flatPath, {
    name: "flat_index_demo",
    vectorIndex: "flat",
  });
  const { collection: hnsw } = await createResetDemoCollection(hnswPath, {
    name: "hnsw_index_demo",
    vectorIndex: "hnsw",
  });

  try {
    timed("Flat optimize", () => flat.optimizeSync());
    timed("HNSW optimize", () => hnsw.optimizeSync());

    const vector = await queryEmbedding(query);

    const flatResults = timed("Flat query", () =>
      flat.querySync({
        fieldName: "embedding",
        vector,
        topk: 3,
        outputFields: ["title", "tag", "year", "body"],
      }),
    );

    const hnswResults = timed("HNSW query", () =>
      hnsw.querySync({
        fieldName: "embedding",
        vector,
        topk: 3,
        outputFields: ["title", "tag", "year", "body"],
        params: {
          indexType: ZVecIndexType.HNSW,
          ef: 64,
        },
      }),
    );

    console.log("");
    console.log(`Query: ${query}`);
    console.log("");
    console.log("Flat top result:");
    if (flatResults[0]) {
      printResult(1, flatResults[0]);
    }
    console.log("");
    console.log("HNSW top result:");
    if (hnswResults[0]) {
      printResult(1, hnswResults[0]);
    }
  } finally {
    flat.closeSync();
    hnsw.closeSync();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
