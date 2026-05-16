// Tipos de dominio para el cliente. El schema real vive en db_schema.sql.

export type UserRole = "patient" | "caregiver" | "clinician" | "admin";

export type SessionType = "morning" | "afternoon" | "evening" | "eval";

export type ExerciseType =
  | "vocal_warmup"
  | "breathing"
  | "read_word"
  | "read_phrase"
  | "read_paragraph"
  | "name_image"
  | "write_word"
  | "write_number"
  | "math_simple"
  | "math_word_problem"
  | "complete_phrase"
  | "describe_image"
  | "recall_event"
  | "narrate_topic"
  | "memory_list"
  | "sequence"
  | "comprehension_q"
  | "session_close"
  | "eval_test";

export type Program = {
  id: string;
  patient_id: string;
  start_date: string;
  current_day: number;
  current_block: number;
  current_phase: string;
};

export type SessionRow = {
  id: string;
  program_id: string;
  day_number: number;
  session_type: SessionType;
  started_at: string;
  completed_at: string | null;
  total_duration_seconds: number | null;
  self_rating: number | null;
  caregiver_message: string | null;
};

export type AttemptRow = {
  id: string;
  session_id: string;
  exercise_type: ExerciseType;
  exercise_ref: string | null;
  prompt: Record<string, unknown>;
  expected: Record<string, unknown> | null;
  input_type: "audio" | "text" | "tap" | "multiple_choice" | "none" | null;
  input_text: string | null;
  input_audio_url: string | null;
  transcription: string | null;
  gpt_analysis: Record<string, unknown> | null;
  correct: boolean | null;
  score: number | null;
  response_time_ms: number | null;
  attempt_number: number;
  created_at: string;
};
