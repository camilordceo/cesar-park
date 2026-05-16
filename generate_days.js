// generate_days.js — generate day JSONs for Month 1 (days 1-30)
const fs = require('fs');
const path = require('path');

const OUT_DIR = '/home/claude/cesar-park/content/days';

// Helper to build a day file
function makeDay(dayNumber, block, phase, morning, afternoon) {
  return {
    day: dayNumber,
    block: block,
    phase: phase,
    notes: getDayNotes(dayNumber),
    morning_session: morning,
    afternoon_session: afternoon
  };
}

function getDayNotes(d) {
  if (d <= 5) return "Foco: pronunciar palabras simples solas. Cantidad sobre dificultad.";
  if (d <= 10) return "Foco: ampliar vocabulario, introducir números 1-20. Mantener éxito alto.";
  if (d <= 15) return "Foco: combinaciones de dos palabras + matemática hasta 50. Quick win esperado: nombrar imagen rápido sin pensarlo.";
  if (d <= 20) return "Foco: oraciones simples sujeto-verbo-objeto. Lecturas de oraciones con imágenes.";
  if (d <= 25) return "Foco: descripción libre de imágenes con apoyo de palabras clave si bloquea.";
  return "Foco: introducción a vocabulario petrolero suave. Conexión con su mundo profesional.";
}

// =============== BLOCK 1 (DAYS 1-15) ===============

// Days 1-3: objects_home_d1, math hasta 10
function block1Days1to3(day) {
  return makeDay(day, 1, "reactivation",
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 1.5 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_word", set_id: "objects_home_d1", count: 10, duration_min: 8 },
        { type: "recall_event", prompt_es: "¿Qué desayunaste hoy?", duration_min: 2 },
        { type: "session_close", encouragement_es: "Lograste la sesión. Mañana seguimos.", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_vocals_basic", duration_min: 2 },
        { type: "name_image", set_id: "objects_home_d1", count: 8, duration_min: 5 },
        { type: "write_word", set_id: "objects_home_d1", count: 5, duration_min: 4 },
        { type: "math_simple", set_id: "math_basics_d1", subset: "sumas_hasta_10", count: 5, duration_min: 3 },
        { type: "session_close", encouragement_es: "Otro día completo. Buen trabajo.", duration_min: 1 }
      ]
    }
  );
}

// Days 4-6: food_kitchen_d4
function block1Days4to6(day) {
  return makeDay(day, 1, "reactivation",
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 1.5 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_word", set_id: "food_kitchen_d4", count: 10, duration_min: 7 },
        { type: "name_image", set_id: "objects_home_d1", count: 4, duration_min: 2, note: "repaso semana 1" },
        { type: "recall_event", prompt_es: "¿Qué hiciste ayer en la mañana?", duration_min: 2 },
        { type: "session_close", encouragement_es: "Hoy fueron palabras de cocina, mañana seguimos.", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pataka", duration_min: 2 },
        { type: "name_image", set_id: "food_kitchen_d4", count: 8, duration_min: 5 },
        { type: "write_word", set_id: "food_kitchen_d4", count: 5, duration_min: 4 },
        { type: "math_simple", set_id: "math_basics_d1", subset: "sumas_hasta_10", count: 5, duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Days 7-9: body_human_d7
function block1Days7to9(day) {
  return makeDay(day, 1, "reactivation",
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pitch_range", duration_min: 2 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_word", set_id: "body_human_d7", count: 10, duration_min: 7 },
        { type: "name_image", set_id: "food_kitchen_d4", count: 4, duration_min: 2, note: "repaso" },
        { type: "recall_event", prompt_es: "¿Quién está en casa contigo hoy?", duration_min: 2 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_volume_control", duration_min: 2 },
        { type: "name_image", set_id: "body_human_d7", count: 8, duration_min: 5 },
        { type: "write_word", set_id: "body_human_d7", count: 5, duration_min: 4 },
        { type: "math_simple", set_id: "math_basics_d1", subset: "sumas_hasta_20_restas_hasta_10", count: 5, duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Days 10-12: nature_d10
function block1Days10to12(day) {
  return makeDay(day, 1, "reactivation",
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 1.5 },
        { type: "breathing", ref: "breath_box_4x4", duration_min: 2 },
        { type: "read_word", set_id: "nature_d10", count: 10, duration_min: 7 },
        { type: "recall_event", prompt_es: "Cuéntame algo bueno que pasó ayer.", duration_min: 2 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pataka", duration_min: 2 },
        { type: "name_image", set_id: "nature_d10", count: 8, duration_min: 5 },
        { type: "write_word", set_id: "nature_d10", count: 5, duration_min: 4 },
        { type: "math_simple", set_id: "math_basics_d1", subset: "sumas_hasta_20_restas_hasta_10", count: 5, duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Days 13-14: two_word_combos
function block1Days13to14(day) {
  return makeDay(day, 1, "reactivation",
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pitch_range", duration_min: 2 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_phrase", set_id: "two_word_combos_d13", count: 8, duration_min: 6 },
        { type: "name_image", set_id: "nature_d10", count: 4, duration_min: 2 },
        { type: "recall_event", prompt_es: "¿Cuál fue la palabra que más te gustó esta semana?", duration_min: 2 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 15,
      structure: [
        { type: "vocal_warmup", ref: "warmup_vocals_basic", duration_min: 2 },
        { type: "read_phrase", set_id: "two_word_combos_d13", count: 8, duration_min: 5 },
        { type: "write_word", set_id: "two_word_combos_d13", count: 5, duration_min: 4, note: "escribir solo segunda palabra" },
        { type: "math_simple", set_id: "math_basics_d1", subset: "sumas_hasta_50_restas_hasta_20", count: 5, duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Day 15 = EVAL
function evalDay(day, week, block, phase) {
  return makeDay(day, block, phase,
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 2 },
        { type: "eval_test", subtest: "reading_paragraph", ref: "eval_paragraph_v1", duration_min: 4 },
        { type: "eval_test", subtest: "fluency_animals", duration_min: 1.5 },
        { type: "eval_test", subtest: "fluency_fruits", duration_min: 1.5 },
        { type: "eval_test", subtest: "fluency_letter_p", duration_min: 1.5 },
        { type: "eval_test", subtest: "memory_immediate", ref: "eval_memory_v1", duration_min: 4 },
        { type: "eval_test", subtest: "math_test", ref: "eval_math_v1", duration_min: 4 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 10,
      structure: [
        { type: "eval_test", subtest: "memory_delayed", note: "10 palabras de la mañana", duration_min: 3 },
        { type: "eval_test", subtest: "narrative_2min", prompt_es: "Cuéntame algo que te haya gustado esta semana.", duration_min: 3 },
        { type: "self_rating", prompt_es: "Del 1 al 10, ¿cómo te has sentido esta semana?", duration_min: 1 },
        { type: "eval_summary", duration_min: 2 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// =============== BLOCK 2 (DAYS 16-30) ===============

// Days 16-18: simple_phrases
function block2Days16to18(day) {
  return makeDay(day, 2, "construction",
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pataka", duration_min: 2 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_phrase", set_id: "simple_phrases_d16", count: 8, duration_min: 7 },
        { type: "complete_phrase", count: 4, duration_min: 5, note: "Sistema muestra inicio de oración, paciente completa" },
        { type: "recall_event", prompt_es: "¿Qué desayunaste hoy?", duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pitch_range", duration_min: 2 },
        { type: "describe_image", count: 4, duration_min: 7, note: "Imagen + palabras clave de apoyo si bloquea" },
        { type: "write_word", count: 5, duration_min: 3 },
        { type: "math_simple", set_id: "math_d16", subset: "sumas_restas_100", count: 6, duration_min: 5 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Days 19-21: continúa con frases + lectura corta
function block2Days19to21(day) {
  return makeDay(day, 2, "construction",
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 2 },
        { type: "breathing", ref: "breath_box_4x4", duration_min: 2 },
        { type: "read_paragraph", text_id: "para_short_d19", duration_min: 5, note: "Párrafo de 50 palabras tema neutral" },
        { type: "comprehension_q", count: 2, duration_min: 4 },
        { type: "recall_event", prompt_es: "¿Qué hiciste ayer en la tarde?", duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_volume_control", duration_min: 2 },
        { type: "describe_image", count: 4, duration_min: 7 },
        { type: "math_simple", set_id: "math_d16", subset: "multiplicacion_1_5", count: 6, duration_min: 4 },
        { type: "math_word_problem", set_id: "math_d16", subset: "problemas_verbales_simples", count: 3, duration_min: 5 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Day 22 = EVAL semana 3 (after days 16-21)
// Day 22 is the second EVAL

// Days 23-26: petroleum intro
function block2Days23to26(day) {
  return makeDay(day, 2, "construction",
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pataka", duration_min: 2 },
        { type: "breathing", ref: "breath_4_6_x5", duration_min: 1.5 },
        { type: "read_phrase", set_id: "petroleum_intro_d23", count: 6, duration_min: 6 },
        { type: "describe_image", count: 3, duration_min: 5, note: "Imágenes de mundo petrolero" },
        { type: "recall_event", prompt_es: "Cuéntame de algo que hayas visto hoy.", duration_min: 3 },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pitch_range", duration_min: 2 },
        { type: "complete_phrase", count: 4, duration_min: 5, note: "Frases con tema petróleo: 'El pozo produce ___'" },
        { type: "math_simple", set_id: "math_d16", subset: "sumas_restas_100", count: 5, duration_min: 4 },
        { type: "math_word_problem", set_id: "math_d16", subset: "problemas_verbales_simples", count: 3, duration_min: 5 },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// Days 27-28: vocabulario nuevo + revisión integradora
function block2Days27to28(day) {
  return makeDay(day, 2, "construction",
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_aaa_30s", duration_min: 2 },
        { type: "vocab_new", count: 5, duration_min: 6, note: "5 palabras nuevas con definición y ejemplo" },
        { type: "read_phrase", set_id: "petroleum_intro_d23", count: 5, duration_min: 5 },
        { type: "narrate_topic", prompt_es: "Cuéntame algo de tu trabajo cuando estabas en Schlumberger.", duration_min: 4, note: "Memoria positiva profesional, no familiar" },
        { type: "session_close", duration_min: 1 }
      ]
    },
    {
      duration_target_min: 20,
      structure: [
        { type: "vocal_warmup", ref: "warmup_pataka", duration_min: 2 },
        { type: "describe_image", count: 4, duration_min: 7 },
        { type: "math_word_problem", set_id: "math_d16", subset: "problemas_verbales_simples", count: 5, duration_min: 6 },
        { type: "memory_list", count: 5, duration_min: 3, note: "5 palabras a recordar al final" },
        { type: "session_close", duration_min: 1 }
      ]
    }
  );
}

// =============== ASSEMBLY ===============

const days = {};

for (let d = 1; d <= 3; d++) days[d] = block1Days1to3(d);
for (let d = 4; d <= 6; d++) days[d] = block1Days4to6(d);
for (let d = 7; d <= 9; d++) days[d] = block1Days7to9(d);
for (let d = 10; d <= 12; d++) days[d] = block1Days10to12(d);
for (let d = 13; d <= 14; d++) days[d] = block1Days13to14(d);
days[15] = evalDay(15, 1, 1, "reactivation");

for (let d = 16; d <= 18; d++) days[d] = block2Days16to18(d);
for (let d = 19; d <= 21; d++) days[d] = block2Days19to21(d);
days[22] = evalDay(22, 2, 2, "construction");
for (let d = 23; d <= 26; d++) days[d] = block2Days23to26(d);
for (let d = 27; d <= 28; d++) days[d] = block2Days27to28(d);
days[29] = evalDay(29, 3, 2, "construction");
days[30] = block2Days27to28(30); // ligero antes de cerrar mes 1

// Write files
for (let d = 1; d <= 30; d++) {
  const filename = `day-${String(d).padStart(3, '0')}.json`;
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(days[d], null, 2));
}

console.log("Generated 30 day files");
