"use client";

// Helpers de grabación de audio en cliente.
// Usa MediaRecorder (Web Audio API).

export type Recorder = {
  start: () => Promise<void>;
  stop: () => Promise<Blob>;
  isSupported: () => boolean;
};

export function createRecorder(): Recorder {
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];
  let stream: MediaStream | null = null;

  return {
    isSupported: () =>
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices &&
      typeof MediaRecorder !== "undefined",

    start: async () => {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMimeType();
      mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.start();
    },

    stop: () =>
      new Promise<Blob>((resolve, reject) => {
        if (!mediaRecorder) return reject(new Error("No recorder"));
        mediaRecorder.onstop = () => {
          const type = mediaRecorder?.mimeType || "audio/webm";
          const blob = new Blob(chunks, { type });
          stream?.getTracks().forEach((t) => t.stop());
          resolve(blob);
        };
        mediaRecorder.stop();
      }),
  };
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  for (const mt of candidates) {
    if (MediaRecorder.isTypeSupported(mt)) return mt;
  }
  return undefined;
}
