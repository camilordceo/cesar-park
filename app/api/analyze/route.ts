import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/whisper";
import {
  analyzeReadWord,
  analyzeNameImage,
  analyzeRecallEvent,
} from "@/lib/analyze";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const audio = form.get("audio") as File | null;
    const type = String(form.get("type") || "");
    const expected = String(form.get("expected") || "");
    const question = String(form.get("question") || "");

    if (!audio) {
      return NextResponse.json({ error: "audio required" }, { status: 400 });
    }

    // 1. Transcribir
    const { text: transcription } = await transcribeAudio(audio);

    // 2. Analizar según tipo
    if (type === "read_word" || type === "read_phrase") {
      const a = await analyzeReadWord({ transcription, expected });
      return NextResponse.json({ ...a, transcription });
    }

    if (type === "name_image") {
      const a = await analyzeNameImage({ transcription, expected });
      return NextResponse.json({ ...a, transcription });
    }

    if (type === "recall_event") {
      const a = await analyzeRecallEvent({ transcription, question });
      return NextResponse.json({ ...a, transcription });
    }

    if (type === "vocal_warmup") {
      // Sin análisis profundo — solo guardamos la transcripción y el audio.
      return NextResponse.json({ transcription, ok: true });
    }

    return NextResponse.json({ transcription, ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e?.message || "analyze failed" }, { status: 500 });
  }
}
