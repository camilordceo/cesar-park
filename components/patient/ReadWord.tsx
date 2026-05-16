"use client";
import { useState } from "react";
import AudioRecorder from "./AudioRecorder";
import PositiveFeedback from "./PositiveFeedback";
import BigButton from "./BigButton";

type Item = { word: string; syllables?: string; emoji?: string };

type Props = {
  item: Item;
  onComplete: (result: { correct: boolean; transcription: string; encouragement?: string }) => void;
  attemptsAllowed?: number;
};

export default function ReadWord({ item, onComplete, attemptsAllowed = 2 }: Props) {
  const [attempt, setAttempt] = useState(1);
  const [phase, setPhase] = useState<"prompt" | "uploading" | "feedback" | "retry">("prompt");
  const [feedback, setFeedback] = useState<{ correct: boolean; encouragement: string } | null>(null);

  async function onAudio(blob: Blob) {
    setPhase("uploading");
    const fd = new FormData();
    fd.append("audio", blob, "read.webm");
    fd.append("expected", item.word);
    fd.append("type", "read_word");
    const res = await fetch("/api/analyze", { method: "POST", body: fd });
    const data = await res.json();
    const correct = !!data.match;
    setFeedback({ correct, encouragement: data.encouragement || (correct ? "¡Perfecto!" : "Estuvo cerca.") });
    setPhase("feedback");

    setTimeout(() => {
      if (correct || attempt >= attemptsAllowed) {
        onComplete({ correct, transcription: data.transcription ?? "", encouragement: data.encouragement });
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
          {item.emoji && <div className="text-8xl mb-6">{item.emoji}</div>}
          <p className="text-muted text-body mb-2">Lee en voz alta:</p>
          <h2 className="text-word font-bold tracking-wide mb-4">{item.word}</h2>
          {item.syllables && (
            <p className="text-body text-muted mb-8">{item.syllables}</p>
          )}
        </>
      )}

      {phase === "prompt" && (
        <AudioRecorder onAudio={onAudio} hint="Toca el micrófono y di la palabra" />
      )}

      {phase === "uploading" && (
        <p className="text-body text-muted mt-8">Escuchando…</p>
      )}

      {phase === "feedback" && feedback && (
        <PositiveFeedback
          message={feedback.encouragement}
          variant={feedback.correct ? "good" : "soft"}
          onContinue={() => {}}
        />
      )}

      {phase === "retry" && (
        <div className="mt-6">
          <p className="text-body mb-4">Escucha cómo es y vuelve a intentar.</p>
          <BigButton onClick={() => setPhase("prompt")}>Intentar otra vez</BigButton>
        </div>
      )}
    </div>
  );
}
