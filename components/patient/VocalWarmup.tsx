"use client";
import { useState } from "react";
import AudioRecorder from "./AudioRecorder";
import PositiveFeedback from "./PositiveFeedback";

type Props = {
  ref_id?: string;
  onComplete: (result: { transcription: string }) => void;
};

const COPY: Record<string, { title: string; instructions: string }> = {
  warmup_aaa_30s: {
    title: "Sostén la 'A'",
    instructions: "Toma aire y sostén el sonido 'aaaaaaa' lo más largo que puedas.",
  },
  warmup_vocals_basic: {
    title: "Vocales",
    instructions: "Di despacio: A — E — I — O — U.",
  },
};

export default function VocalWarmup({ ref_id = "warmup_aaa_30s", onComplete }: Props) {
  const copy = COPY[ref_id] || COPY.warmup_aaa_30s;
  const [phase, setPhase] = useState<"prompt" | "uploading" | "feedback">("prompt");

  async function onAudio(blob: Blob) {
    setPhase("uploading");
    const fd = new FormData();
    fd.append("audio", blob, "warmup.webm");
    fd.append("type", "vocal_warmup");
    fd.append("ref", ref_id);
    const res = await fetch("/api/analyze", { method: "POST", body: fd });
    const data = await res.json();
    setPhase("feedback");
    setTimeout(() => onComplete({ transcription: data.transcription ?? "" }), 1500);
  }

  return (
    <div className="text-center">
      {phase !== "feedback" && (
        <>
          <h2 className="text-prompt font-semibold mb-4">{copy.title}</h2>
          <p className="text-body text-muted mb-8">{copy.instructions}</p>
        </>
      )}
      {phase === "prompt" && <AudioRecorder onAudio={onAudio} hint="Mantén el sonido" maxSeconds={20} />}
      {phase === "uploading" && <p className="text-body text-muted">Procesando…</p>}
      {phase === "feedback" && <PositiveFeedback message="Calentamiento listo." onContinue={() => {}} />}
    </div>
  );
}
