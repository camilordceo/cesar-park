"use client";
import { useState } from "react";
import AudioRecorder from "./AudioRecorder";
import PositiveFeedback from "./PositiveFeedback";

type Props = {
  question: string;
  onComplete: (result: { transcription: string; analysis: any }) => void;
};

export default function RecallEvent({ question, onComplete }: Props) {
  const [phase, setPhase] = useState<"prompt" | "uploading" | "feedback">("prompt");
  const [feedback, setFeedback] = useState<string>("");

  async function onAudio(blob: Blob) {
    setPhase("uploading");
    const fd = new FormData();
    fd.append("audio", blob, "recall.webm");
    fd.append("type", "recall_event");
    fd.append("question", question);
    const res = await fetch("/api/analyze", { method: "POST", body: fd });
    const data = await res.json();
    setFeedback(data.encouragement || "Gracias por contarme.");
    setPhase("feedback");
    setTimeout(() => onComplete({ transcription: data.transcription ?? "", analysis: data }), 1800);
  }

  return (
    <div className="text-center">
      {phase !== "feedback" && (
        <>
          <p className="text-muted text-body mb-2">Cuéntame:</p>
          <h2 className="text-prompt font-semibold mb-8">{question}</h2>
        </>
      )}
      {phase === "prompt" && (
        <AudioRecorder onAudio={onAudio} hint="Toca el micrófono y responde" maxSeconds={45} />
      )}
      {phase === "uploading" && <p className="text-body text-muted">Escuchando…</p>}
      {phase === "feedback" && (
        <PositiveFeedback message={feedback} onContinue={() => {}} />
      )}
    </div>
  );
}
