import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function dayDiffInclusive(start: Date, end: Date) {
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

async function loadData() {
  const supabase = getAdminSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!program) return { program: null };

  const { data: patient } = await supabase
    .from("users")
    .select("name")
    .eq("id", program.patient_id)
    .single();

  const today = startOfDay();
  const { data: todaySessions } = await supabase
    .from("sessions")
    .select("*")
    .eq("program_id", program.id)
    .gte("started_at", today.toISOString());

  const { data: recentAttempts } = await supabase
    .from("exercise_attempts")
    .select("correct, exercise_type, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  // Racha simple: días consecutivos hacia atrás con al menos 1 sesión completada
  const { data: allSessions } = await supabase
    .from("sessions")
    .select("started_at, completed_at")
    .eq("program_id", program.id)
    .not("completed_at", "is", null)
    .order("started_at", { ascending: false })
    .limit(120);

  const days = new Set<string>();
  for (const s of allSessions ?? []) {
    days.add(new Date(s.started_at).toISOString().slice(0, 10));
  }
  let streak = 0;
  let cursor = today;
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 86400_000);
  }

  return { program, patient, todaySessions: todaySessions ?? [], recentAttempts: recentAttempts ?? [], streak };
}

export default async function CaregiverDashboard() {
  const { program, patient, todaySessions, recentAttempts, streak } = await loadData();

  if (!program) {
    return (
      <div>
        <h1 className="text-prompt font-bold mb-4">Bienvenido</h1>
        <p className="text-body text-muted mb-6">Aún no hay programa configurado.</p>
        <Link href="/c/settings" className="btn-big-secondary max-w-sm">
          Configurar programa
        </Link>
      </div>
    );
  }

  const completedToday = (todaySessions || []).filter((s: any) => s.completed_at).length;
  const total = recentAttempts?.length || 0;
  const correct = (recentAttempts || []).filter((a: any) => a.correct === true).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : null;

  return (
    <div>
      <h1 className="text-prompt font-bold mb-2">Hoy</h1>
      <p className="text-muted mb-8">
        {patient?.name || "Paciente"} · Día {program.current_day} de 90 · Bloque {program.current_block} · Fase {program.current_phase}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-sm text-muted">Sesiones hoy</p>
          <p className="text-3xl font-bold">{completedToday}<span className="text-muted text-base"> / 2</span></p>
        </div>
        <div className="card">
          <p className="text-sm text-muted">Racha</p>
          <p className="text-3xl font-bold">{streak} <span className="text-muted text-base">{streak === 1 ? "día" : "días"}</span></p>
        </div>
        <div className="card">
          <p className="text-sm text-muted">Aciertos recientes</p>
          <p className="text-3xl font-bold">{accuracy === null ? "—" : `${accuracy}%`}</p>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Link href="/c/sessions" className="btn-big-secondary max-w-sm">Ver sesiones</Link>
        <Link href="/c/messages" className="btn-big-secondary max-w-sm">Enviar mensaje</Link>
      </div>
    </div>
  );
}
