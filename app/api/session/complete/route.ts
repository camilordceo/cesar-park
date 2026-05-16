import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, selfRating } = await req.json();
    const supabase = getAdminSupabase();

    const { data: session } = await supabase
      .from("sessions")
      .select("started_at, program_id, session_type, day_number")
      .eq("id", sessionId)
      .single();

    const startedAt = session?.started_at ? new Date(session.started_at).getTime() : Date.now();
    const totalSeconds = Math.round((Date.now() - startedAt) / 1000);

    await supabase
      .from("sessions")
      .update({
        completed_at: new Date().toISOString(),
        total_duration_seconds: totalSeconds,
        self_rating: selfRating ?? null,
      })
      .eq("id", sessionId);

    // Si fue afternoon o evening, avanzamos el día. Lógica simple: si ya hay
    // dos sesiones completadas en el día actual, current_day++.
    if (session) {
      const { data: doneToday } = await supabase
        .from("sessions")
        .select("id")
        .eq("program_id", session.program_id)
        .eq("day_number", session.day_number)
        .not("completed_at", "is", null);

      if ((doneToday?.length ?? 0) >= 2) {
        const { data: prog } = await supabase
          .from("programs")
          .select("current_day")
          .eq("id", session.program_id)
          .single();
        if (prog) {
          const next = Math.min((prog.current_day ?? 1) + 1, 90);
          await supabase
            .from("programs")
            .update({ current_day: next })
            .eq("id", session.program_id);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
