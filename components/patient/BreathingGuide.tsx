"use client";
import { useEffect, useState } from "react";
import BigButton from "./BigButton";

type Props = {
  cycles?: number;
  inhaleSec?: number;
  exhaleSec?: number;
  onComplete: () => void;
};

export default function BreathingGuide({
  cycles = 5,
  inhaleSec = 4,
  exhaleSec = 6,
  onComplete,
}: Props) {
  const [phase, setPhase] = useState<"idle" | "inhale" | "exhale" | "done">("idle");
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (phase === "idle" || phase === "done") return;
    const dur = phase === "inhale" ? inhaleSec : exhaleSec;
    const t = setTimeout(() => {
      if (phase === "inhale") {
        setPhase("exhale");
      } else {
        const next = cycle + 1;
        if (next >= cycles) {
          setPhase("done");
          setTimeout(onComplete, 800);
        } else {
          setCycle(next);
          setPhase("inhale");
        }
      }
    }, dur * 1000);
    return () => clearTimeout(t);
  }, [phase, cycle, cycles, inhaleSec, exhaleSec, onComplete]);

  return (
    <div className="text-center flex flex-col items-center">
      <h2 className="text-prompt font-semibold mb-6">Respira conmigo</h2>

      {phase === "idle" && (
        <>
          <p className="text-body text-muted mb-8">
            Inhala 4 segundos, exhala 6. Cinco veces.
          </p>
          <BigButton onClick={() => setPhase("inhale")}>Empezar</BigButton>
        </>
      )}

      {(phase === "inhale" || phase === "exhale") && (
        <>
          <div
            className={`rounded-full bg-primarySoft mt-4 mb-6 transition-all ease-in-out`}
            style={{
              width: phase === "inhale" ? 280 : 120,
              height: phase === "inhale" ? 280 : 120,
              transitionDuration: `${phase === "inhale" ? inhaleSec : exhaleSec}s`,
            }}
          />
          <p className="text-prompt font-medium">
            {phase === "inhale" ? "Inhala…" : "Exhala…"}
          </p>
          <p className="text-body text-muted mt-2">
            Ciclo {cycle + 1} de {cycles}
          </p>
        </>
      )}

      {phase === "done" && <p className="text-prompt">Bien hecho.</p>}
    </div>
  );
}
