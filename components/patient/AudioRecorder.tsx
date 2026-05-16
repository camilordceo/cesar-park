"use client";
import { useEffect, useRef, useState } from "react";
import { createRecorder, Recorder } from "@/lib/audio";

type Props = {
  onAudio: (blob: Blob) => void | Promise<void>;
  hint?: string;
  maxSeconds?: number;
};

export default function AudioRecorder({ onAudio, hint = "Toca para hablar", maxSeconds = 30 }: Props) {
  const [recording, setRecording] = useState(false);
  const [supported, setSupported] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef<Recorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    recorderRef.current = createRecorder();
    setSupported(recorderRef.current.isSupported());
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function start() {
    if (!recorderRef.current) return;
    setSeconds(0);
    await recorderRef.current.start();
    setRecording(true);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= maxSeconds) stop();
        return s + 1;
      });
    }, 1000);
  }

  async function stop() {
    if (!recorderRef.current) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
    const blob = await recorderRef.current.stop();
    await onAudio(blob);
  }

  if (!supported) {
    return (
      <p className="text-body text-muted text-center">
        Este navegador no permite grabar audio. Usa Chrome o Safari.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={recording ? stop : start}
        className={`btn-record ${recording ? "recording" : ""}`}
        aria-label={recording ? "Detener grabación" : "Iniciar grabación"}
      >
        {recording ? "⏹" : "🎙"}
      </button>
      <p className="text-body text-muted">
        {recording ? `Grabando… ${seconds}s` : hint}
      </p>
    </div>
  );
}
