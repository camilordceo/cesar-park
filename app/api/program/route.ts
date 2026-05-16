import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

// Crear programa inicial (one-shot, llamado desde /c/settings)
export async function POST(req: NextRequest) {
  try {
    const { patientName, caregiverName, caregiverEmail } = await req.json();
    const supabase = getAdminSupabase();

    // Crear paciente
    const { data: patient, error: pErr } = await supabase
      .from("users")
      .insert({ role: "patient", name: patientName || "César" })
      .select()
      .single();
    if (pErr) throw pErr;

    // Crear cuidador (sin auth todavía — se asocia después al hacer login)
    if (caregiverName) {
      await supabase.from("users").insert({
        role: "caregiver",
        name: caregiverName,
        email: caregiverEmail ?? null,
        patient_link: patient.id,
      });
    }

    // Crear programa
    const { data: program, error: gErr } = await supabase
      .from("programs")
      .insert({
        patient_id: patient.id,
        start_date: new Date().toISOString().slice(0, 10),
        current_day: 1,
        current_block: 1,
        current_phase: "reactivation",
        active: true,
      })
      .select()
      .single();
    if (gErr) throw gErr;

    return NextResponse.json({ program, patient });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}

// Actualizar el día actual manualmente
export async function PATCH(req: NextRequest) {
  try {
    const { programId, currentDay } = await req.json();
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("programs")
      .update({ current_day: currentDay })
      .eq("id", programId)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ program: data });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
