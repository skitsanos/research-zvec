import OpenAI from "openai";

export const embeddingModel = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";
export const requestedDimensions = Number(process.env.OPENAI_EMBEDDING_DIMENSIONS ?? "256");
export const responseModel = process.env.OPENAI_RESPONSE_MODEL ?? "gpt-5.4";

let client: OpenAI | undefined;

export function requireOpenAIEnv(): void {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required. Bun loads it automatically from .env if present.");
  }

  if (!Number.isInteger(requestedDimensions) || requestedDimensions <= 0) {
    throw new Error("OPENAI_EMBEDDING_DIMENSIONS must be a positive integer.");
  }
}

function openai(): OpenAI {
  client ??= new OpenAI();
  return client;
}

export async function embedTexts(input: string[]): Promise<number[][]> {
  requireOpenAIEnv();

  const response = await openai().embeddings.create({
    model: embeddingModel,
    input,
    dimensions: requestedDimensions,
    encoding_format: "float",
  });

  return response.data.map((item, index) => {
    if (!Array.isArray(item.embedding) || item.embedding.length === 0) {
      throw new Error(`OpenAI returned an empty embedding at index ${index}.`);
    }

    return item.embedding;
  });
}

export async function answerWithContext(question: string, context: string): Promise<string> {
  requireOpenAIEnv();

  const response = await openai().responses.create({
    model: responseModel,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: [
              "Answer the question using only the provided context.",
              "Cite sources by document ID in square brackets, for example [redis-functions].",
              "",
              `Question: ${question}`,
              "",
              "Context:",
              context,
            ].join("\n"),
          },
        ],
      },
    ],
  });

  return response.output_text.trim();
}
