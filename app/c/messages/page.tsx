import { getAdminSupabase } from "@/lib/supabase";
import MessageComposer from "@/components/caregiver/MessageComposer";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const supabase = getAdminSupabase();
  const { data: program } = await supabase
    .from("programs")
    .select("id")
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  const { data: notes } = program
    ? await supabase
        .from("caregiver_notes")
        .select("*")
        .eq("program_id", program.id)
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: [] as any[] };

  return (
    <div>
      <h1 className="text-prompt font-bold mb-6">Mensajes para César</h1>
      <p className="text-muted mb-6">
        Aparece al inicio de la próxima sesión que abra César.
      </p>

      {program && <MessageComposer programId={program.id} />}

      <h2 className="text-xl font-semibold mt-10 mb-4">Mensajes recientes</h2>
      <div className="flex flex-col gap-3">
        {(notes || []).map((n: any) => (
          <div key={n.id} className="card">
            <p className="text-body">{n.message}</p>
            <p className="text-sm text-muted mt-2">
              {new Date(n.created_at).toLocaleString("es-CO")}
              {n.delivered_at && <> · ✓ entregado</>}
            </p>
          </div>
        ))}
        {(notes || []).length === 0 && <p className="text-muted">Aún no has enviado mensajes.</p>}
      </div>
    </div>
  );
}
