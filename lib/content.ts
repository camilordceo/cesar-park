import fs from "node:fs/promises";
import path from "node:path";

// =============================================================
//  Loader del contenido del programa.
//  Los JSONs viven en /content y son leídos en runtime.
//  Esto permite a Camilo editar el contenido sin redeploy.
// =============================================================

const CONTENT_DIR = path.join(process.cwd(), "content");

export type ExerciseStructureItem = {
  type: string;
  ref?: string;
  set_id?: string;
  count?: number;
  duration_min?: number;
  prompt_es?: string;
  encouragement_es?: string;
  subset?: string;
};

export type DayContent = {
  day: number;
  block: number;
  phase: string;
  notes?: string;
  morning_session: { duration_target_min: number; structure: ExerciseStructureItem[] };
  afternoon_session: { duration_target_min: number; structure: ExerciseStructureItem[] };
  evening_session?: { duration_target_min: number; structure: ExerciseStructureItem[] };
};

export type WordItem = {
  word: string;
  syllables?: string;
  emoji?: string;
  image_search?: string;
  personal_image_url?: string | null;
};

export type WordSet = {
  set_id: string;
  category: string;
  difficulty: number;
  description?: string;
  items: WordItem[];
};

export async function loadDay(day: number): Promise<DayContent> {
  const file = path.join(CONTENT_DIR, "days", `day-${String(day).padStart(3, "0")}.json`);
  const raw = await fs.readFile(file, "utf-8");
  return JSON.parse(raw);
}

export async function loadSet(kind: "words" | "phrases" | "math", setId: string) {
  const file = path.join(CONTENT_DIR, "sets", kind, `${setId}.json`);
  const raw = await fs.readFile(file, "utf-8");
  return JSON.parse(raw);
}

export async function loadWordSet(setId: string): Promise<WordSet> {
  return loadSet("words", setId);
}

export async function loadEval(name: "paragraph" | "math" | "memory") {
  const file = path.join(CONTENT_DIR, "eval", `eval_${name}_v1.json`);
  const raw = await fs.readFile(file, "utf-8");
  return JSON.parse(raw);
}
