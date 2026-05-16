import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

// Listar mensajes del cuidador
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const programId = searchParams.get("programId");
  if (!programId) return NextResponse.json({ messages: [] });
  const supabase = getAdminSupabase();
  const { data } = await supabase
    .from("caregiver_notes")
    .select("*")
    .eq("program_id", programId)
    .order("created_at", { ascending: false })
    .limit(20);
  return NextResponse.json({ messages: data ?? [] });
}

// Crear mensaje del cuidador
export async function POST(req: NextRequest) {
  try {
    const { programId, message } = await req.json();
    if (!programId || !message) {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("caregiver_notes")
      .insert({ program_id: programId, message })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ note: data });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
