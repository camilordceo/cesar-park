import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function SessionsList() {
  const supabase = getAdminSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("id")
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!program) return <p>No hay programa.</p>;

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, day_number, session_type, started_at, completed_at")
    .eq("program_id", program.id)
    .order("started_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <h1 className="text-prompt font-bold mb-6">Sesiones</h1>
      <div className="flex flex-col gap-3">
        {(sessions || []).map((s: any) => (
          <Link
            key={s.id}
            href={`/c/sessions/${s.id}`}
            className="card flex justify-between items-center hover:shadow-lg"
          >
            <div>
              <p className="font-semibold">
                Día {s.day_number} · {s.session_type === "morning" ? "Mañana" : s.session_type === "afternoon" ? "Tarde" : s.session_type}
              </p>
              <p className="text-sm text-muted">
                {new Date(s.started_at).toLocaleString("es-CO")}
              </p>
            </div>
            <div>
              {s.completed_at ? <span className="text-primary">✓ Completada</span> : <span className="text-muted">En curso</span>}
            </div>
          </Link>
        ))}
        {(sessions || []).length === 0 && (
          <p className="text-muted">Aún no hay sesiones registradas.</p>
        )}
      </div>
    </div>
  );
}
