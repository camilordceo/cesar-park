import { loadDay } from "@/lib/content";
import SessionPlayer from "@/components/patient/SessionPlayer";
import { getServerSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function resolveProgram() {
  // En v1 simple, asumimos un solo paciente activo. Camilo ajusta esto
  // desde /c/settings cuando arranca el programa.
  const supabase = getServerSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return program;
}

export default async function TodayPage() {
  const program = await resolveProgram();
  const day = program?.current_day ?? 1;

  let dayContent;
  try {
    dayContent = await loadDay(day);
  } catch {
    return (
      <div className="text-center mt-16">
        <h1 className="text-prompt">Aún no hay programa configurado.</h1>
        <p className="text-muted mt-4">Camilo: ve a /c/settings para empezar.</p>
      </div>
    );
  }

  // Decidir morning o afternoon según hora local
  const hour = new Date().getHours();
  const sessionType = hour < 14 ? "morning" : "afternoon";
  const session =
    sessionType === "morning" ? dayContent.morning_session : dayContent.afternoon_session;

  return (
    <SessionPlayer
      day={dayContent.day}
      sessionType={sessionType}
      structure={session.structure}
      programId={program?.id ?? null}
    />
  );
}
