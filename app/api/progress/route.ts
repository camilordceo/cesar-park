import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  const supabase = getAdminSupabase();

  const { data: program } = await supabase
    .from("programs")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!program) return NextResponse.json({ program: null });

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, day_number, session_type, started_at, completed_at, self_rating, total_duration_seconds")
    .eq("program_id", program.id)
    .order("started_at", { ascending: false })
    .limit(60);

  const { data: evals } = await supabase
    .from("weekly_evals")
    .select("*")
    .eq("program_id", program.id)
    .order("week_number", { ascending: true });

  return NextResponse.json({ program, sessions: sessions ?? [], evals: evals ?? [] });
}
