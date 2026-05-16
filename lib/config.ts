// =============================================================
//  CONFIGURACIÓN GLOBAL — CESAR-PARK
// =============================================================
//
//  ⚙️  CAMBIAR EL MODELO LLM AQUÍ.
//
//  Este es el ÚNICO lugar donde se define qué modelo de OpenAI usa
//  toda la aplicación. Si quieres cambiar de modelo (por ejemplo,
//  pasar de gpt-5.4-mini a gpt-4o, gpt-5, o cualquier otro),
//  edita las constantes de abajo y el cambio se propaga a:
//
//    - Análisis rápido durante la sesión (read_word, name_image,
//      recall_event, math_simple)
//    - Análisis profundo (narrate_topic, EVAL semanal, reporte
//      de fin de día)
//    - Transcripción de audio (Whisper)
//
//  También se puede sobrescribir desde variables de entorno
//  (OPENAI_MODEL_FAST, OPENAI_MODEL_DEEP, OPENAI_MODEL_WHISPER)
//  sin tocar código — útil para Vercel.
// =============================================================

export const MODELS = {
  /**
   * Modelo de análisis rápido (durante la sesión).
   * Usado para: read_word, read_phrase, name_image, recall_event,
   * math_word_problem, complete_phrase.
   * Debe ser rápido y barato — se llama varias veces por sesión.
   */
  fast: process.env.OPENAI_MODEL_FAST || "gpt-5.4-mini",

  /**
   * Modelo de análisis profundo (fin de sesión y EVAL semanal).
   * Usado para: narrate_topic, EVAL narrativo, reporte fin de día,
   * análisis de comprensión de párrafos largos.
   */
  deep: process.env.OPENAI_MODEL_DEEP || "gpt-5.4-mini",

  /**
   * Modelo de transcripción de audio.
   * Whisper es el estándar; cambiar solo si OpenAI lanza un sucesor.
   */
  whisper: process.env.OPENAI_MODEL_WHISPER || "whisper-1",
} as const;

// =============================================================
//  Otros parámetros operativos
// =============================================================

export const APP = {
  name: "Cesar-Park",
  totalDays: 90,
  blockSize: 15,
  audioRetentionDays: 90,
  // Idioma usado tanto en el app como en los prompts a la AI.
  locale: "es-CO" as const,
} as const;

export const PHASES = {
  reactivation: { blocks: [1, 2], label: "Reactivación" },
  consolidation: { blocks: [3, 4], label: "Consolidación" },
  expansion: { blocks: [5, 6], label: "Expansión" },
} as const;

// =============================================================
//  Validación tarde — solo en server, no romper build de cliente
// =============================================================

export function assertServerEnv() {
  const missing: string[] = [];
  if (!process.env.OPENAI_API_KEY) missing.push("OPENAI_API_KEY");
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno: ${missing.join(", ")}. Copia .env.example a .env.local.`,
    );
  }
}
