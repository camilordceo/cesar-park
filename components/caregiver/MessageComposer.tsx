"use client";
import { useState } from "react";

export default function MessageComposer({ programId }: { programId: string }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function send() {
    if (!text.trim()) return;
    setSending(true);
    const r = await fetch("/api/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ programId, message: text }),
    });
    setSending(false);
    if (r.ok) {
      setText("");
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    }
  }

  return (
    <div className="card">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Hola pa, te quiero mucho. Sigue así."
        className="w-full min-h-[120px] text-body p-4 rounded-xl border-2 border-soft focus:border-primary focus:outline-none"
      />
      <div className="flex justify-between items-center mt-3">
        <p className="text-sm text-muted">{text.length} / 280</p>
        <button
          onClick={send}
          disabled={!text.trim() || sending}
          className="bg-primary text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
        >
          {sending ? "Enviando…" : done ? "Enviado ✓" : "Enviar"}
        </button>
      </div>
    </div>
  );
}
