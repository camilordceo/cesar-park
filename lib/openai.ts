import OpenAI from "openai";
import { MODELS } from "./config";

let client: OpenAI | null = null;

export function getOpenAI() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("Falta OPENAI_API_KEY");
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

// Helper que centraliza el modelo. Si quieres cambiar el modelo,
// edita lib/config.ts — no esta función.
export async function chatJSON<T = unknown>(opts: {
  system: string;
  user: string;
  depth?: "fast" | "deep";
  temperature?: number;
}): Promise<T> {
  const model = opts.depth === "deep" ? MODELS.deep : MODELS.fast;
  const openai = getOpenAI();

  const res = await openai.chat.completions.create({
    model,
    temperature: opts.temperature ?? 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
  });

  const raw = res.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`Modelo devolvió JSON inválido: ${raw.slice(0, 200)}`);
  }
}
