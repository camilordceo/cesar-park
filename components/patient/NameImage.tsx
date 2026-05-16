"use client";
import { useState } from "react";
import AudioRecorder from "./AudioRecorder";
import PositiveFeedback from "./PositiveFeedback";
import BigButton from "./BigButton";

type Item = { word: string; emoji?: string; image_search?: string; personal_image_url?: string | null };

type Props = {
  item: Item;
  onComplete: (result: { correct: boolean; transcription: string }) => void;
  attemptsAllowed?: number;
};

export default function NameImage({ item, onComplete, attemptsAllowed = 2 }: Props) {
  const [attempt, setAttempt] = useState(1);
  const [phase, setPhase] = useState<"prompt" | "uploading" | "feedback" | "retry">("prompt");
  const [feedback, setFeedback] = useState<{ correct: boolean; encouragement: string } | null>(null);

  async function onAudio(blob: Blob) {
    setPhase("uploading");
    const fd = new FormData();
    fd.append("audio", blob, "name.webm");
    fd.append("expected", item.word);
    fd.append("type", "name_image");
    const res = await fetch("/api/analyze", { method: "POST", body: fd });
    const data = await res.json();
    const correct = !!(data.match || data.alternative_correct);
    setFeedback({ correct, encouragement: data.encouragement || (correct ? "¡Eso es!" : "Estuvo cerca.") });
    setPhase("feedback");
    setTimeout(() => {
      if (correct || attempt >= attemptsAllowed) {
        onComplete({ correct, transcription: data.transcription ?? "" });
      } else {
        setAttempt((a) => a + 1);
        setPhase("retry");
      }
    }, 1800);
  }

  return (
    <div className="text-center">
      {phase !== "feedback" && (
        <>
          <p className="text-muted text-body mb-2">¿Qué es esto?</p>
          {item.personal_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.personal_image_url}
              alt=""
              className="w-72 h-72 object-cover rounded-2xl mx-auto mb-6 shadow-big"
            />
          ) : (
            <div className="text-[140px] leading-none mb-6">{item.emoji || "🖼️"}</div>
          )}
        </>
      )}

      {phase === "prompt" && (
        <AudioRecorder onAudio={onAudio} hint="Toca el micrófono y dilo" />
      )}

      {phase === "uploading" && <p className="text-body text-muted">Escuchando…</p>}

      {phase === "feedback" && feedback && (
        <PositiveFeedback
          message={feedback.encouragement}
          variant={feedback.correct ? "good" : "soft"}
          onContinue={() => {}}
        />
      )}

      {phase === "retry" && (
        <div className="mt-6">
          <p className="text-body mb-2">Es <strong>{item.word}</strong>.</p>
          <p className="text-body mb-4 text-muted">Inténtalo otra vez.</p>
          <BigButton onClick={() => setPhase("prompt")}>Volver a intentar</BigButton>
        </div>
      )}
    </div>
  );
}
