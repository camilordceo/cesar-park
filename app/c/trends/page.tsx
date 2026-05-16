import { getAdminSupabase } from "@/lib/supabase";
import TrendsClient from "@/components/caregiver/TrendsClient";

export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const supabase = getAdminSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("id")
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!program) return <p>No hay programa.</p>;

  const { data: evals } = await supabase
    .from("weekly_evals")
    .select("*")
    .eq("program_id", program.id)
    .order("week_number", { ascending: true });

  const { data: sessions } = await supabase
    .from("sessions")
    .select("day_number, session_type, completed_at, total_duration_seconds")
    .eq("program_id", program.id);

  return (
    <div>
      <h1 className="text-prompt font-bold mb-6">Tendencias</h1>
      <TrendsClient evals={evals ?? []} sessions={sessions ?? []} />
    </div>
  );
}
