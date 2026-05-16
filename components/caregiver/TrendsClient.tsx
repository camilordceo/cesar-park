"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type Eval = {
  week_number: number;
  reading_wpm: number | null;
  fluency_animals: number | null;
  fluency_fruits: number | null;
  memory_immediate: number | null;
  memory_delayed: number | null;
  math_correct: number | null;
  narrative_word_count: number | null;
};

export default function TrendsClient({ evals, sessions }: { evals: Eval[]; sessions: any[] }) {
  const chartData = evals.map((e) => ({
    week: e.week_number,
    "Lectura (WPM)": e.reading_wpm ?? null,
    "Fluencia animales": e.fluency_animals ?? null,
    "Memoria inmediata": e.memory_immediate ?? null,
    "Cálculo (/25)": e.math_correct ?? null,
    "Narrativa (palabras)": e.narrative_word_count ?? null,
  }));

  if (evals.length === 0) {
    return (
      <p className="text-muted">
        Las gráficas aparecen cuando César complete su primer EVAL semanal (sábado de la primera semana).
      </p>
    );
  }

  return (
    <div className="grid gap-8">
      {[
        "Lectura (WPM)",
        "Fluencia animales",
        "Memoria inmediata",
        "Cálculo (/25)",
        "Narrativa (palabras)",
      ].map((key) => (
        <div className="card" key={key}>
          <h3 className="font-semibold mb-3">{key}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey={key} stroke="#1F7A3A" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  );
}
