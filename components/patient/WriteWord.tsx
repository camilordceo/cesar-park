"use client";
import { useState } from "react";
import BigButton from "./BigButton";
import PositiveFeedback from "./PositiveFeedback";

type Item = { word: string; emoji?: string };

type Props = {
  item: Item;
  onComplete: (result: { correct: boolean; input: string }) => void;
};

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export default function WriteWord({ item, onComplete }: Props) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"prompt" | "feedback">("prompt");
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  function submit() {
    if (!text.trim()) return;
    const correct = normalize(text) === normalize(item.word);
    setFeedback({
      correct,
      message: correct ? "¡Lo escribiste perfecto!" : `La palabra era ${item.word}. Vamos al siguiente.`,
    });
    setPhase("feedback");
    setTimeout(() => onComplete({ correct, input: text }), 1800);
  }

  return (
    <div className="text-center">
      {phase === "prompt" && (
        <>
          {item.emoji && <div className="text-8xl mb-4">{item.emoji}</div>}
          <p className="text-muted text-body mb-6">Escribe la palabra:</p>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input-big text-center mb-6"
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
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
