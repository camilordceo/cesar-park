import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

// Crear sesión cuando el paciente toca "Empezar sesión"
export async function POST(req: NextRequest) {
  try {
    const { programId, dayNumber, sessionType } = await req.json();
    if (!programId || !dayNumber || !sessionType) {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }

    const supabase = getAdminSupabase();

    // Crear la sesión
    const { data: session, error } = await supabase
      .from("sessions")
      .insert({
        program_id: programId,
        day_number: dayNumber,
        session_type: sessionType,
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Buscar mensaje del cuidador no entregado
    const { data: note } = await supabase
      .from("caregiver_notes")
      .select("id, message")
      .eq("program_id", programId)
      .is("delivered_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let caregiverMessage: string | null = null;
    if (note) {
      caregiverMessage = note.message;
      await supabase
        .from("caregiver_notes")
        .update({ delivered_at: new Date().toISOString() })
        .eq("id", note.id);
      await supabase
        .from("sessions")
        .update({ caregiver_message: note.message })
        .eq("id", session.id);
    }

    return NextResponse.json({ session, caregiverMessage });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
