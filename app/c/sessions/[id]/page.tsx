import { getAdminSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function SessionDetail({ params }: { params: { id: string } }) {
  const supabase = getAdminSupabase();
  const { data: session } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", params.id)
    .single();

  const { data: attempts } = await supabase
    .from("exercise_attempts")
    .select("*")
    .eq("session_id", params.id)
    .order("created_at", { ascending: true });

  if (!session) return <p>No encontrada.</p>;

  return (
    <div>
      <h1 className="text-prompt font-bold mb-2">
        Día {session.day_number} · {session.session_type === "morning" ? "Mañana" : session.session_type === "afternoon" ? "Tarde" : session.session_type}
      </h1>
      <p className="text-muted mb-8">{new Date(session.started_at).toLocaleString("es-CO")}</p>

      <div className="flex flex-col gap-4">
        {(attempts || []).map((a: any, i: number) => (
          <div key={a.id} className="card">
            <div className="flex justify-between mb-2">
              <p className="font-semibold">{i + 1}. {a.exercise_type}</p>
              <p>
                {a.correct === true && <span className="text-primary">✓</span>}
                {a.correct === false && <span className="text-muted">✗</span>}
              </p>
            </div>
            {a.prompt?.word && (
              <p className="text-body mb-1">
                <span className="text-muted">Pidió: </span>
                <strong>{a.prompt.word}</strong>
              </p>
            )}
            {a.prompt?.problem && (
              <p className="text-body mb-1">
                <span className="text-muted">Problema: </span>
                <strong>{a.prompt.problem}</strong>
              </p>
            )}
            {a.prompt?.question && (
              <p className="text-body mb-1">
                <span className="text-muted">Pregunta: </span>
                {a.prompt.question}
              </p>
            )}
            {a.transcription && (
              <p className="text-body mt-2">
                <span className="text-muted">Dijo: </span>"{a.transcription}"
              </p>
            )}
            {a.input_text && (
              <p className="text-body mt-2">
                <span className="text-muted">Escribió: </span>"{a.input_text}"
              </p>
            )}
            {a.gpt_analysis?.encouragement && (
              <p className="text-sm text-muted mt-2 italic">
                {a.gpt_analysis.encouragement}
              </p>
            )}
            {a.input_audio_url && (
              <audio controls src={a.input_audio_url} className="mt-3 w-full" />
            )}
          </div>
        ))}
        {(attempts || []).length === 0 && <p className="text-muted">Sin intentos registrados.</p>}
      </div>
    </div>
  );
}
