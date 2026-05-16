import Link from "next/link";
import { getServerSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function PatientCalendar() {
  const supabase = getServerSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: sessions } = program
    ? await supabase
        .from("sessions")
        .select("day_number, session_type, completed_at")
        .eq("program_id", program.id)
    : { data: [] as any[] };

  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const completedByDay = new Map<number, number>();
  for (const s of sessions ?? []) {
    if (s.completed_at) {
      completedByDay.set(s.day_number, (completedByDay.get(s.day_number) ?? 0) + 1);
    }
  }

  return (
    <div>
      <h1 className="text-prompt font-semibold mb-6">Mi calendario</h1>
      <div className="grid grid-cols-5 gap-3">
        {days.map((d) => {
          const c = completedByDay.get(d) ?? 0;
          const stars = c >= 2 ? "⭐⭐" : c === 1 ? "⭐" : "·";
          const isToday = d === program?.current_day;
          return (
            <div
              key={d}
              className={`card text-center p-3 ${isToday ? "ring-4 ring-primary" : ""}`}
            >
              <div className="text-sm text-muted">Día {d}</div>
              <div className="text-2xl">{stars}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-8">
        <Link href="/p/today" className="btn-big">Ir a hoy</Link>
      </div>
    </div>
  );
}
