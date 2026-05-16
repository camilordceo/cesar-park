"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ExerciseStructureItem } from "@/lib/content";
import BigButton from "./BigButton";
import VocalWarmup from "./VocalWarmup";
import BreathingGuide from "./BreathingGuide";
import ReadWord from "./ReadWord";
import NameImage from "./NameImage";
import WriteWord from "./WriteWord";
import MathSimple from "./MathSimple";
import RecallEvent from "./RecallEvent";
import SessionClose from "./SessionClose";

type Props = {
  day: number;
  sessionType: "morning" | "afternoon" | "evening";
  structure: ExerciseStructureItem[];
  programId: string | null;
};

type ResolvedItem = {
  type: string;
  ref?: string;
  // Para tipos que iteran sobre un set:
  set_id?: string;
  // Datos hidratados desde el set (si aplica):
  setItems?: any[];
  count?: number;
  prompt_es?: string;
  encouragement_es?: string;
  subset?: string;
};

export default function SessionPlayer({ day, sessionType, structure, programId }: Props) {
  const [started, setStarted] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [innerIdx, setInnerIdx] = useState(0); // índice dentro de un set (read_word, name_image, etc.)
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [caregiverMessage, setCaregiverMessage] = useState<string | null>(null);
  const [resolved, setResolved] = useState<ResolvedItem[] | null>(null);
  const [loadingContent, setLoadingContent] = useState(true);
  const router = useRouter();

  // Hidratar sets que necesite la sesión.
  useEffect(() => {
    let alive = true;
    (async () => {
      const out: ResolvedItem[] = [];
      for (const s of structure) {
        if ((s.type === "read_word" || s.type === "name_image" || s.type === "write_word") && s.set_id) {
          const r = await fetch(`/api/content/set?kind=words&id=${encodeURIComponent(s.set_id)}`);
          const data = await r.json();
          out.push({
            ...s,
            setItems: (data.items ?? []).slice(0, s.count ?? 10),
          });
        } else if (s.type === "math_simple" && s.set_id) {
          const subQuery = s.subset ? `&subset=${encodeURIComponent(s.subset)}` : "";
          const r = await fetch(`/api/content/set?kind=math&id=${encodeURIComponent(s.set_id)}${subQuery}`);
          const data = await r.json();
          const items = (data.items ?? []).slice(0, s.count ?? 5);
          out.push({ ...s, setItems: items });
        } else {
          out.push({ ...s });
        }
      }
      if (alive) {
        setResolved(out);
        setLoadingContent(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [structure]);

  // Crear sesión al arrancar y traer mensaje del cuidador.
  async function startSession() {
    if (!programId) {
      setStarted(true);
      return;
    }
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ programId, dayNumber: day, sessionType }),
    });
    const data = await res.json();
    setSessionId(data.session?.id ?? null);
    setCaregiverMessage(data.caregiverMessage ?? null);
    setStarted(true);
  }

  async function recordAttempt(payload: any) {
    if (!sessionId) return;
    await fetch("/api/session/attempt", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId, ...payload }),
    });
  }

  async function finalizeSession() {
    if (sessionId) {
      await fetch("/api/session/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
    }
    router.push("/p/done");
  }

  const current = resolved?.[stepIdx];

  function nextStep() {
    setInnerIdx(0);
    if (stepIdx + 1 >= (resolved?.length ?? 0)) {
      finalizeSession();
    } else {
      setStepIdx((i) => i + 1);
    }
  }

  function nextInnerOrStep() {
    if (current?.setItems && innerIdx + 1 < current.setItems.length) {
      setInnerIdx((i) => i + 1);
    } else {
      nextStep();
    }
  }

  // ====== Pantalla de inicio ======
  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-6 text-center">
        <h1 className="text-prompt font-semibold">Hola, César.</h1>
        <p className="text-body text-muted">
          Día {day} · Sesión de la {sessionType === "morning" ? "mañana" : sessionType === "afternoon" ? "tarde" : "noche"}
        </p>
        <div className="w-full max-w-md mt-6">
          <BigButton onClick={startSession} disabled={loadingContent}>
            {loadingContent ? "Cargando…" : "Empezar sesión"}
          </BigButton>
        </div>
      </div>
    );
  }

  if (!current) return <p className="text-center text-body text-muted mt-12">Cargando…</p>;

  // ====== Renderizar ejercicio actual ======
  const stepHeader = (
    <div className="text-sm text-muted mb-6 text-center">
      Paso {stepIdx + 1} de {resolved?.length}
    </div>
  );

  switch (current.type) {
    case "vocal_warmup":
      return (
        <>
          {stepHeader}
          <VocalWarmup
            ref_id={current.ref}
            onComplete={({ transcription }) => {
              recordAttempt({
                exercise_type: "vocal_warmup",
                exercise_ref: current.ref,
                prompt: { ref: current.ref },
                transcription,
                input_type: "audio",
              });
              nextStep();
            }}
          />
        </>
      );

    case "breathing":
      return (
        <>
          {stepHeader}
          <BreathingGuide onComplete={() => nextStep()} />
        </>
      );

    case "read_word": {
      const item = current.setItems?.[innerIdx];
      if (!item) return null;
      return (
        <>
          {stepHeader}
          <p className="text-sm text-muted mb-2 text-center">
            Palabra {innerIdx + 1} de {current.setItems!.length}
          </p>
          <ReadWord
            key={`${stepIdx}-${innerIdx}`}
            item={item}
            onComplete={(r) => {
              recordAttempt({
                exercise_type: "read_word",
                exercise_ref: `${current.set_id}#${innerIdx}`,
                prompt: { word: item.word, emoji: item.emoji },
                expected: { word: item.word },
                input_type: "audio",
                transcription: r.transcription,
                correct: r.correct,
              });
              nextInnerOrStep();
            }}
          />
        </>
      );
    }

    case "name_image": {
      const item = current.setItems?.[innerIdx];
      if (!item) return null;
      return (
        <>
          {stepHeader}
          <p className="text-sm text-muted mb-2 text-center">
            Imagen {innerIdx + 1} de {current.setItems!.length}
          </p>
          <NameImage
            key={`${stepIdx}-${innerIdx}`}
            item={item}
            onComplete={(r) => {
              recordAttempt({
                exercise_type: "name_image",
                exercise_ref: `${current.set_id}#${innerIdx}`,
                prompt: { word: item.word, emoji: item.emoji, personal_image_url: item.personal_image_url ?? null },
                expected: { word: item.word },
                input_type: "audio",
                transcription: r.transcription,
                correct: r.correct,
              });
              nextInnerOrStep();
            }}
          />
        </>
      );
    }

    case "write_word": {
      const item = current.setItems?.[innerIdx];
      if (!item) return null;
      return (
        <>
          {stepHeader}
          <p className="text-sm text-muted mb-2 text-center">
            Palabra {innerIdx + 1} de {current.setItems!.length}
          </p>
          <WriteWord
            key={`${stepIdx}-${innerIdx}`}
            item={item}
            onComplete={(r) => {
              recordAttempt({
                exercise_type: "write_word",
                exercise_ref: `${current.set_id}#${innerIdx}`,
                prompt: { word: item.word, emoji: item.emoji },
                expected: { word: item.word },
                input_type: "text",
                input_text: r.input,
                correct: r.correct,
              });
              nextInnerOrStep();
            }}
          />
        </>
      );
    }

    case "math_simple": {
      const item = current.setItems?.[innerIdx];
      if (!item) return null;
      return (
        <>
          {stepHeader}
          <p className="text-sm text-muted mb-2 text-center">
            Operación {innerIdx + 1} de {current.setItems!.length}
          </p>
          <MathSimple
            key={`${stepIdx}-${innerIdx}`}
            item={item}
            onComplete={(r) => {
              recordAttempt({
                exercise_type: "math_simple",
                exercise_ref: `${current.set_id}#${innerIdx}`,
                prompt: { problem: item.problem },
                expected: { answer: item.answer },
                input_type: "text",
                input_text: r.input,
                correct: r.correct,
              });
              nextInnerOrStep();
            }}
          />
        </>
      );
    }

    case "recall_event":
      return (
        <>
          {stepHeader}
          <RecallEvent
            question={current.prompt_es || "¿Qué desayunaste hoy?"}
            onComplete={(r) => {
              recordAttempt({
                exercise_type: "recall_event",
                prompt: { question: current.prompt_es },
                input_type: "audio",
                transcription: r.transcription,
                gpt_analysis: r.analysis,
              });
              nextStep();
            }}
          />
        </>
      );

    case "session_close":
      return (
        <SessionClose
          message={current.encouragement_es || "Lograste la sesión. Mañana seguimos."}
          caregiverMessage={caregiverMessage}
          onComplete={() => nextStep()}
        />
      );

    default:
      // Ejercicio aún no implementado en MVP — saltamos cordialmente.
      return (
        <div className="text-center mt-12">
          <p className="text-body text-muted mb-6">Próximo ejercicio…</p>
          <BigButton onClick={() => nextStep()}>Continuar</BigButton>
        </div>
      );
  }
}
