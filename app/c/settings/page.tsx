import { getAdminSupabase } from "@/lib/supabase";
import SettingsClient from "@/components/caregiver/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = getAdminSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("*, users!programs_patient_id_fkey(name)")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div>
      <h1 className="text-prompt font-bold mb-6">Configuración</h1>
      <SettingsClient program={program} />
    </div>
  );
}
