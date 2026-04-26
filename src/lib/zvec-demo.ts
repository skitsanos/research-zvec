import { access, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  ZVecCollectionSchema,
  ZVecCreateAndOpen,
  ZVecDataType,
  ZVecIndexType,
  ZVecInitialize,
  ZVecLogLevel,
  ZVecMetricType,
  ZVecOpen,
  type ZVecCollection,
  type ZVecDoc,
  type ZVecDocInput,
  type ZVecFlatIndexParams,
  type ZVecHnswIndexParams,
  type ZVecStatus,
} from "@zvec/zvec";
import { demoDocs, textForEmbedding, type DemoDoc } from "./demo-data";
import { embedTexts, embeddingModel, requestedDimensions } from "./openai";

type VectorIndexKind = "flat" | "hnsw";

let initialized = false;

export function initZvec(): void {
  if (!initialized) {
    ZVecInitialize({ logLevel: ZVecLogLevel.ERROR });
    initialized = true;
  }
}

export function demoCollectionPath(name: string): string {
  return resolve(process.env.ZVEC_COLLECTION_PATH ?? `.data/zvec/${name}`);
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function resetPath(path: string): Promise<void> {
  await rm(path, { recursive: true, force: true });
  await mkdir(dirname(path), { recursive: true });
}

export function vectorIndexParams(kind: VectorIndexKind): ZVecFlatIndexParams | ZVecHnswIndexParams {
  if (kind === "hnsw") {
    return {
      indexType: ZVecIndexType.HNSW,
      metricType: ZVecMetricType.COSINE,
      m: 16,
      efConstruction: 100,
    };
  }

  return {
    indexType: ZVecIndexType.FLAT,
    metricType: ZVecMetricType.COSINE,
  };
}

export function createDemoSchema(
  dimension: number,
  options: { name: string; vectorIndex?: VectorIndexKind; indexedFields?: boolean },
): ZVecCollectionSchema {
  const indexedFields = options.indexedFields ?? false;
  const tagField = indexedFields
    ? {
        name: "tag",
        dataType: ZVecDataType.STRING,
        indexParams: { indexType: ZVecIndexType.INVERT },
      }
    : {
        name: "tag",
        dataType: ZVecDataType.STRING,
      };
  const yearField = indexedFields
    ? {
        name: "year",
        dataType: ZVecDataType.INT32,
        indexParams: { indexType: ZVecIndexType.INVERT, enableRangeOptimization: true },
      }
    : {
        name: "year",
        dataType: ZVecDataType.INT32,
      };

  return new ZVecCollectionSchema({
    name: options.name,
    fields: [
      {
        name: "title",
        dataType: ZVecDataType.STRING,
      },
      {
        ...tagField,
      },
      {
        ...yearField,
      },
      {
        name: "body",
        dataType: ZVecDataType.STRING,
      },
    ],
    vectors: {
      name: "embedding",
      dataType: ZVecDataType.VECTOR_FP32,
      dimension,
      indexParams: vectorIndexParams(options.vectorIndex ?? "flat"),
    },
  });
}

export async function embedDemoDocs(docs: DemoDoc[] = demoDocs): Promise<number[][]> {
  return embedTexts(docs.map(textForEmbedding));
}

export function docsToRecords(docs: DemoDoc[], embeddings: number[][]): ZVecDocInput[] {
  return docs.map((doc, index) => ({
    id: doc.id,
    fields: {
      title: doc.title,
      tag: doc.tag,
      year: doc.year,
      body: doc.body,
    },
    vectors: {
      embedding: embeddings[index]!,
    },
  }));
}

export async function createResetDemoCollection(
  path: string,
  options: { name: string; vectorIndex?: VectorIndexKind; indexedFields?: boolean },
): Promise<{ collection: ZVecCollection; embeddings: number[][] }> {
  initZvec();

  const embeddings = await embedDemoDocs();
  const dimension = embeddings[0]?.length;

  if (!dimension) {
    throw new Error("No document embeddings were generated.");
  }

  await resetPath(path);

  const collection = ZVecCreateAndOpen(path, createDemoSchema(dimension, options));
  upsertRecords(collection, docsToRecords(demoDocs, embeddings));

  return { collection, embeddings };
}

export async function openOrCreateDemoCollection(
  path: string,
): Promise<{ collection: ZVecCollection; created: boolean; embeddings: number[][] }> {
  initZvec();

  const embeddings = await embedDemoDocs();
  const dimension = embeddings[0]?.length;

  if (!dimension) {
    throw new Error("No document embeddings were generated.");
  }

  if (await pathExists(path)) {
    const collection = ZVecOpen(path);
    upsertRecords(collection, docsToRecords(demoDocs, embeddings));
    return { collection, created: false, embeddings };
  }

  await mkdir(dirname(path), { recursive: true });
  const collection = ZVecCreateAndOpen(
    path,
    createDemoSchema(dimension, {
      name: "persistent_demo",
      indexedFields: true,
    }),
  );
  upsertRecords(collection, docsToRecords(demoDocs, embeddings));

  return { collection, created: true, embeddings };
}

export function upsertRecords(collection: ZVecCollection, records: ZVecDocInput[]): void {
  const statuses = collection.upsertSync(records);
  assertStatuses("Zvec upsert failed", statuses);
}

export function assertStatuses(label: string, statuses: ZVecStatus | ZVecStatus[]): void {
  const values = Array.isArray(statuses) ? statuses : [statuses];
  const failed = values.filter((status) => !status.ok);

  if (failed.length > 0) {
    throw new Error(`${label}: ${JSON.stringify(failed, null, 2)}`);
  }
}

export async function queryEmbedding(query: string): Promise<number[]> {
  const [embedding] = await embedTexts([query]);

  if (!embedding) {
    throw new Error("No query embedding was generated.");
  }

  return embedding;
}

export function printSettings(path: string): void {
  console.log(`Embedding model: ${embeddingModel}`);
  console.log(`Requested dimensions: ${requestedDimensions}`);
  console.log(`Collection path: ${path}`);
  console.log("");
}

export function printResult(rank: number, doc: ZVecDoc): void {
  const title = String(doc.fields.title ?? "(untitled)");
  const tag = String(doc.fields.tag ?? "unknown");
  const year = String(doc.fields.year ?? "unknown");
  const body = String(doc.fields.body ?? "");

  console.log(`${rank}. ${title} [${tag}, ${year}]`);
  console.log(`   score: ${doc.score.toFixed(6)}`);
  console.log(`   id: ${doc.id}`);
  console.log(`   ${body}`);
}

export function printResults(results: ZVecDoc[]): void {
  results.forEach((result, index) => printResult(index + 1, result));
}

export function contextFromResults(results: ZVecDoc[]): string {
  return results
    .map((doc) => {
      const title = String(doc.fields.title ?? "(untitled)");
      const tag = String(doc.fields.tag ?? "unknown");
      const year = String(doc.fields.year ?? "unknown");
      const body = String(doc.fields.body ?? "");

      return [`[${doc.id}] ${title}`, `tag: ${tag}`, `year: ${year}`, body].join("\n");
    })
    .join("\n\n");
}
