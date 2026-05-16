import { chatJSON } from "./openai";

// =============================================================
//  Analizadores por tipo de ejercicio.
//  Todos devuelven JSON estructurado y siempre incluyen un
//  encouragement positivo para mostrar al paciente.
// =============================================================

const SYSTEM_BASE = `Eres asistente clínico de rehabilitación cognitiva en español.
Hablas con calidez, sin condescendencia. Nunca dices "te equivocaste" — siempre
"estuvo cerca, vamos otra vez". Eres preciso al evaluar pero generoso al juzgar
pronunciación de un paciente con disartria por Parkinson. Devuelves SOLO JSON válido.`;

export async function analyzeReadWord(input: {
  transcription: string;
  expected: string;
}) {
  return chatJSON<{
    match: boolean;
    similarity: number;
    errors: string[];
    encouragement: string;
  }>({
    depth: "fast",
    system: SYSTEM_BASE,
    user: `El paciente debía leer la palabra "${input.expected}".
Whisper transcribió: "${input.transcription}".
El paciente tiene disartria por Parkinson — sé generoso con sustituciones fonéticas
similares (b/v, c/s, d/t suaves). Devuelve JSON con keys: match (boolean),
similarity (0-1), errors (array de palabras incorrectas), encouragement (frase
corta de aliento, máximo 8 palabras).`,
  });
}

export async function analyzeReadPhrase(input: {
  transcription: string;
  expected: string;
}) {
  return chatJSON<{
    match: boolean;
    similarity: number;
    errors: string[];
    encouragement: string;
  }>({
    depth: "fast",
    system: SYSTEM_BASE,
    user: `Frase esperada: "${input.expected}".
Transcripción: "${input.transcription}".
Compara palabra por palabra siendo generoso con disartria. Devuelve JSON con
match (boolean), similarity (0-1), errors (palabras faltantes o muy distintas),
encouragement (frase corta).`,
  });
}

export async function analyzeNameImage(input: {
  transcription: string;
  expected: string;
  imageCaption?: string;
}) {
  return chatJSON<{
    match: boolean;
    alternative_correct: boolean;
    encouragement: string;
  }>({
    depth: "fast",
    system: SYSTEM_BASE,
    user: `El paciente vio una imagen de "${input.expected}"${input.imageCaption ? ` (${input.imageCaption})` : ""} y dijo: "${input.transcription}".
Devuelve JSON con match (boolean exacto), alternative_correct (true si dijo un
sinónimo válido, ej. "TAZA" cuando esperabas "POCILLO"), y encouragement (frase corta).`,
  });
}

export async function analyzeRecallEvent(input: {
  transcription: string;
  question: string;
}) {
  return chatJSON<{
    coherence_score: number; // 1-5
    word_count: number;
    complete_sentence: boolean;
    encouragement: string;
  }>({
    depth: "fast",
    system: SYSTEM_BASE,
    user: `Pregunta: "${input.question}".
Respuesta del paciente (transcrita): "${input.transcription}".
Evalúa la coherencia y completitud de la respuesta. JSON con:
coherence_score (1-5), word_count (entero), complete_sentence (boolean),
encouragement (frase corta).`,
  });
}

export async function analyzeNarrative(input: {
  transcription: string;
  topic: string;
}) {
  return chatJSON<{
    word_count: number;
    unique_words: number;
    lexical_diversity: number;
    avg_sentence_length: number;
    sentence_count: number;
    narrative_coherence: number; // 1-5
    complexity_grade: number;    // 1-12
    themes_mentioned: string[];
    summary: string;
  }>({
    depth: "deep",
    system: SYSTEM_BASE,
    user: `Tema propuesto: "${input.topic}".
Narrativa del paciente (transcripción): "${input.transcription}".
Analiza con métricas lingüísticas y devuelve JSON con: word_count, unique_words,
lexical_diversity (unique/total, 2 decimales), avg_sentence_length (en palabras),
sentence_count, narrative_coherence (1-5), complexity_grade (1-12, grado escolar
aproximado), themes_mentioned (array máx 5), summary (1-2 líneas).`,
  });
}

export async function analyzeMathWordProblem(input: {
  transcription: string;
  expected: string;
  problem: string;
}) {
  return chatJSON<{
    match: boolean;
    extracted_answer: string;
    encouragement: string;
  }>({
    depth: "fast",
    system: SYSTEM_BASE,
    user: `Problema: "${input.problem}".
Respuesta esperada: "${input.expected}".
El paciente dijo (transcripción): "${input.transcription}".
Extrae la respuesta numérica de la transcripción aunque venga rodeada de palabras.
JSON con match (boolean), extracted_answer (string de la respuesta del paciente),
encouragement (frase corta).`,
  });
}

export async function dailyReport(input: {
  attemptsSummary: string;
  patientName: string;
}) {
  return chatJSON<{
    summary: string;
    highlights: string[]; // 2 positivos
    watch: string;        // 1 área a vigilar
    tomorrow_suggestion: string;
  }>({
    depth: "deep",
    system: SYSTEM_BASE,
    user: `Reporte diario para el cuidador (Camilo).
Paciente: ${input.patientName}.
Resumen de intentos del día:
${input.attemptsSummary}

Devuelve JSON con: summary (3 líneas para el cuidador), highlights (2 positivos),
watch (1 área a vigilar — sin alarmismo), tomorrow_suggestion (1 frase concreta).`,
  });
}
