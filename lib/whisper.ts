import { getOpenAI } from "./openai";
import { MODELS, APP } from "./config";

export async function transcribeAudio(
  audio: File | Blob,
  filename = "audio.webm",
): Promise<{ text: string; segments?: unknown[] }> {
  const openai = getOpenAI();

  // OpenAI SDK acepta File-like; en Node 20+ File está disponible global.
  const file =
    audio instanceof File
      ? audio
      : new File([audio], filename, { type: (audio as Blob).type || "audio/webm" });

  const res = await openai.audio.transcriptions.create({
    file,
    model: MODELS.whisper,
    language: APP.locale.split("-")[0], // "es"
    response_format: "verbose_json",
  });

  // El response_format verbose_json viene tipado como any en el SDK actual.
  const r = res as unknown as { text: string; segments?: unknown[] };
  return { text: r.text, segments: r.segments };
}
