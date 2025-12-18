export const MODEL_PROVIDER = process.env.MODEL_PROVIDER || "openai";

export function getChatModel(name: string) {
  return MODEL_PROVIDER === "openai"
    ? `openai/${name}`
    : `huggingface/${name}`;
}

export function getEmbeddingModel() {
  return MODEL_PROVIDER === "openai"
    ? "openai/text-embedding-3-small"
    : "huggingface/sentence-transformers/all-MiniLM-L6-v2";
}
