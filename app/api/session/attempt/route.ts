import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getAdminSupabase();

    const { error } = await supabase.from("exercise_attempts").insert({
      session_id: body.sessionId,
      exercise_type: body.exercise_type,
      exercise_ref: body.exercise_ref ?? null,
      prompt: body.prompt ?? {},
      expected: body.expected ?? null,
      input_type: body.input_type ?? null,
      input_text: body.input_text ?? null,
      input_audio_url: body.input_audio_url ?? null,
      transcription: body.transcription ?? null,
      gpt_analysis: body.gpt_analysis ?? null,
      correct: body.correct ?? null,
      score: body.score ?? null,
      response_time_ms: body.response_time_ms ?? null,
      attempt_number: body.attempt_number ?? 1,
    });

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
