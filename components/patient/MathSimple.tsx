"use client";
import { useState } from "react";
import BigButton from "./BigButton";
import PositiveFeedback from "./PositiveFeedback";

type Item = { problem: string; answer: number };

type Props = {
  item: Item;
  onComplete: (result: { correct: boolean; input: string }) => void;
};

export default function MathSimple({ item, onComplete }: Props) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"prompt" | "feedback">("prompt");
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  function submit() {
    if (!text.trim()) return;
    const num = parseInt(text.replace(/\D/g, ""), 10);
    const correct = num === item.answer;
    setFeedback({
      correct,
      message: correct ? "¡Exacto!" : `La respuesta es ${item.answer}.`,
    });
    setPhase("feedback");
    setTimeout(() => onComplete({ correct, input: text }), 1500);
  }

  return (
    <div className="text-center">
      {phase === "prompt" && (
        <>
          <p className="text-muted text-body mb-4">Calcula:</p>
          <div className="text-word font-bold mb-8">{item.problem}</div>
          <input
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input-big text-center mb-6"
            autoFocus
          />
          <BigButton onClick={submit} disabled={!text.trim()}>
            Listo
          </BigButton>
        </>
      )}

      {phase === "feedback" && feedback && (
        <PositiveFeedback
          message={feedback.message}
          variant={feedback.correct ? "good" : "soft"}
          onContinue={() => {}}
        />
      )}
    </div>
  );
}
