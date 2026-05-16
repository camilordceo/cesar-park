"use client";
import BigButton from "./BigButton";

type Props = {
  message: string;
  caregiverMessage?: string | null;
  onComplete: () => void;
};

export default function SessionClose({ message, caregiverMessage, onComplete }: Props) {
  return (
    <div className="text-center mt-6">
      <div className="text-7xl mb-6">⭐</div>
      <h2 className="text-prompt font-semibold mb-4">{message}</h2>

      {caregiverMessage && (
        <div className="card text-left mt-8 mb-6">
          <p className="text-sm text-muted mb-2">Mensaje de Camilo:</p>
          <p className="text-body">{caregiverMessage}</p>
        </div>
      )}

      <div className="mt-8">
        <BigButton onClick={onComplete}>Terminar</BigButton>
      </div>
    </div>
  );
}
