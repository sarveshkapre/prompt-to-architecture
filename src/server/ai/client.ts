import OpenAI from "openai";

let cachedClient: OpenAI | null = null;

export function getArchitectureModel() {
  return process.env.OPENAI_MODEL?.trim() || "gpt-5.4";
}

export function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  cachedClient ??= new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  return cachedClient;
}
