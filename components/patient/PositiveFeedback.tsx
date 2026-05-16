"use client";
import { useEffect } from "react";

type Props = {
  message?: string;
  onContinue: () => void;
  variant?: "good" | "soft";
};

// Sin sonidos penalizadores, sin "te equivocaste". Siempre tono cálido.
export default function PositiveFeedback({ message, onContinue, variant = "good" }: Props) {
  useEffect(() => {
    const t = setTimeout(onContinue, 1800);
    return () => clearTimeout(t);
  }, [onContinue]);

  return (
    <div className="text-center mt-12 flex flex-col items-center gap-4 animate-[fadeIn_300ms_ease-out]">
      <div className="text-7xl">{variant === "good" ? "✨" : "🌿"}</div>
      <p className="text-prompt font-medium">
        {message || (variant === "good" ? "¡Bien hecho!" : "Estuvo cerca, vamos otra vez.")}
      </p>
    </div>
  );
}
