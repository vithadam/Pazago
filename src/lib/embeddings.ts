import { embed } from "ai";
import { openai } from "@ai-sdk/openai";
import { MODEL_PROVIDER, getEmbeddingModel } from "./provider";

async function hfEmbed(model: string, input: string) {
  const HF_KEY = process.env.HF_API_KEY;
  if (!HF_KEY) throw new Error("HF_API_KEY not set for Hugging Face provider");

  const url = `https://api-inference.huggingface.co/embeddings/${model}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inputs: input }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HF embedding error: ${res.status} ${text}`);
  }

  const json = await res.json();
  // HF embeddings return {embedding: [...] } or an array depending on model
  if (Array.isArray(json)) return { embedding: json[0] };
  if (json.embedding) return { embedding: json.embedding };
  // some models return { embeddings: [...] }
  if (json.embeddings) return { embedding: json.embeddings[0] };

  throw new Error("Unexpected HF embedding response");
}

export async function getEmbedding(value: string, modelName?: string) {
  const model = modelName || getEmbeddingModel();
  if (MODEL_PROVIDER === "openai") {
    const res = await embed({ model: openai.embedding(model.replace(/^openai\//, "")), value });
    return res;
  }

  // remove any provider prefix if passed
  const hfModel = model.replace(/^huggingface\//, "");
  return hfEmbed(hfModel, value);
}
