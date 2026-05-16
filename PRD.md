# Cesar-Park — Product Requirements Document

> Plataforma de rehabilitación cognitiva diaria para pacientes con Parkinson + secuelas de TBI, con vista paralela para el cuidador familiar. Diseñada como un experimento clínico personalizado N=1 con potencial de escalamiento.

---

## 1. Contexto y propósito

Cesar-Park es una aplicación web diseñada inicialmente para **un paciente específico**: hombre de 60 años, ingeniero de petróleos retirado (Schlumberger 17 años), católico practicante, recientemente diagnosticado con Enfermedad de Parkinson y con secuelas previas de encefalitis transmitida por garrapata (TBE) hace 8 años no tratadas consistentemente.

**Estado funcional actual:** dificultad marcada para pronunciar palabras simples, no construye oraciones completas, memoria reciente borrosa, conserva marcha independiente, comienza temblor.

**Hijo cuidador:** Camilo González, hijo del paciente, mudándose a Medellín para acompañar el tratamiento. Funda como co-arquitecto del programa.

**Objetivo del producto:** Acompañar diariamente, con sesiones cortas e intensas, la rehabilitación cognitiva del paciente durante 90 días — bloques de 15 días — mientras el cuidador puede observar el progreso día a día desde donde esté.

**Visión a futuro:** si el protocolo funciona, abrir como producto para otras familias con un familiar en condición similar (Parkinson, post-ACV, TBI, demencia leve a moderada).

---

## 2. Stack técnico

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **UI:** componentes minimalistas, mobile-first, alta accesibilidad para adulto mayor
- **Backend:** Next.js API routes + Supabase (Auth + Postgres + Storage)
- **Audio:** Web Audio API + MediaRecorder para grabación; subida a Supabase Storage
- **Transcripción:** OpenAI Whisper API (modelo `whisper-1`)
- **Análisis de respuestas:** OpenAI Chat Completions
  - Análisis rápido: `gpt-4o-mini`
  - Análisis profundo (narrativas, comparación de lectura, evaluación cognitiva): `gpt-4o`
- **Imágenes:** Unsplash API + emojis grandes como fallback. Diseñar la capa de imágenes para reemplazar fácilmente por fotos personales en el futuro (campo `personal_image_url` en cada `prompt`).
- **Hosting:** Vercel
- **Dominio:** cesar-park.[tld] o cesar-park.vercel.app inicialmente
- **Pagos:** no para v1. Es uso familiar.

---

## 3. Usuarios y roles

### Paciente (`patient`)
- Login simple con código de 4 dígitos o email/contraseña básico
- UI grande, alto contraste, audio guiado en español
- Solo ve la sesión del día y un calendario de su progreso (estrellas/checks)

### Cuidador (`caregiver`)
- Login email + password
- Acceso al dashboard completo del paciente
- Puede escuchar audios grabados, ver transcripciones, ver gráficas de tendencia
- Puede dejar mensajes de ánimo que aparecen al final de cada sesión

### Médico (`clinician`, opcional v2)
- Vista de exportación PDF de progreso mensual
- Acceso de solo lectura

---

## 4. Principios de diseño UX

### 4.1 Para el paciente
- **Una sola acción visible por pantalla.** Nunca dos opciones al mismo tiempo.
- **Botón principal:** mínimo 80px de altura, contraste alto, color verde (acción positiva) o azul.
- **Tipografía:** mínimo 22px en cuerpo, 32px en enunciados de ejercicio, 48px en palabras a leer.
- **Audio guía:** cada pantalla tiene un audio que explica qué hacer. Botón de "repetir audio" siempre visible.
- **Feedback inmediato:** sonido suave de éxito, animación corta de logro. Nunca sonidos de error penalizadores.
- **Cero números de error, cero porcentajes mostrados al paciente.** Solo "lo lograste" o "intenta otra vez".
- **Cierre siempre positivo.** El último ejercicio del día siempre es ligeramente más fácil que el anterior.

### 4.2 Para el cuidador
- Vista mobile y desktop
- Dashboard principal: cómo le fue hoy, racha, alertas
- Vista de sesión: lista de ejercicios del día con estado (✓, ✗, ⊘ no hizo)
- Vista de audio: reproductor con transcripción comparada lado a lado
- Vista de tendencia: gráficas semanales de las métricas clave
- Notificaciones: si el paciente no completó la sesión del día (alerta a las 8pm si no hay sesión registrada)

### 4.3 Sin elementos infantilizantes
- **Sin trabalenguas.** El paciente los rechaza.
- Sin emojis de niño en pantalla del paciente. Emojis grandes solo cuando son la pista visual principal de un ejercicio (ej. 🐈 al lado de "GATO").
- Lenguaje respetuoso, adulto, no condescendiente. "Vamos a calentar el cerebro" en vez de "ahora es hora de jugar".

---

## 5. Estructura del programa

El programa son **90 días divididos en 6 bloques de 15 días**. Cada día tiene **2 sesiones** (mañana y tarde) más opcionalmente una **sesión nocturna ligera de 5 minutos**. Sábados son **EVAL semanal**. Domingos son descanso o sesión muy ligera.

### 5.1 Estructura de cada sesión

Toda sesión sigue el mismo ritual (reduce fricción cognitiva):

```
1. Calentamiento vocal       → 3 min
2. Bloque del día            → 8-25 min según fase
3. Recuento del día / Cierre → 2-4 min
```

### 5.2 Tipos de ejercicio (la unidad atómica del sistema)

El sistema soporta los siguientes **tipos de ejercicio (`exercise_type`)**:

| `exercise_type` | Descripción | Input del paciente | Output medido |
|---|---|---|---|
| `vocal_warmup` | Sostener "aaa" o vocales | Audio | Duración del sostén, estabilidad de pitch |
| `breathing` | Respiración guiada | Tap (siguiendo) | Cumplimiento del ritmo |
| `read_word` | Lee una palabra mostrada | Audio | Pronunciación correcta (Whisper + comparación) |
| `read_phrase` | Lee una oración mostrada | Audio | Tiempo, errores, fluidez |
| `read_paragraph` | Lee un párrafo en voz alta | Audio | WPM, errores, pausas |
| `name_image` | Ve imagen, dice qué es | Audio | Acierto, tiempo de respuesta |
| `write_word` | Escribe la palabra que escucha o ve en imagen | Texto | Acierto |
| `write_number` | Escribe el número que escucha | Texto | Acierto |
| `math_simple` | Calcula y responde | Audio o texto | Acierto, tiempo |
| `math_word_problem` | Problema verbal | Audio o texto | Acierto, tiempo |
| `complete_phrase` | Completa la oración | Audio | Coherencia (GPT-4o juzga) |
| `describe_image` | Describe imagen libremente | Audio | Longitud, complejidad sintáctica, vocabulario |
| `recall_event` | "¿Qué desayunaste hoy?" | Audio | Coherencia, completitud |
| `narrate_topic` | Cuenta sobre un tema dado | Audio | Longitud, diversidad léxica, estructura |
| `memory_list` | Memoriza N palabras y recuerda después | Audio | Cuántas recuerda |
| `sequence` | Días al revés, contar de 7 en 7 | Audio | Acierto, tiempo |
| `comprehension_q` | Pregunta sobre texto leído | Audio o multiple choice | Acierto |
| `eval_test` | Test estándar del EVAL semanal | Varía | Composite |

### 5.3 Estructura de un día

```json
{
  "day": 1,
  "block": 1,
  "phase": "reactivation",
  "morning_session": {
    "duration_target_min": 15,
    "exercises": [
      { "type": "vocal_warmup", "ref": "warmup_aaa_30s" },
      { "type": "breathing", "ref": "breath_4_6_x5" },
      { "type": "read_word", "set_id": "objects_home_d1" },
      { "type": "recall_event", "ref": "today_breakfast" },
      { "type": "session_close", "ref": "positive_close_v1" }
    ]
  },
  "afternoon_session": {
    "duration_target_min": 15,
    "exercises": [
      { "type": "vocal_warmup", "ref": "warmup_vocals_basic" },
      { "type": "name_image", "set_id": "objects_home_d1_review" },
      { "type": "math_simple", "set_id": "math_d1" },
      { "type": "session_close", "ref": "positive_close_v1" }
    ]
  }
}
```

---

## 6. Modelo de datos (Postgres / Supabase)

### Tabla: `users`
```sql
id uuid PK
role enum('patient', 'caregiver', 'clinician')
name text
email text unique
created_at timestamptz
patient_link uuid REFERENCES users(id)  -- para que un caregiver tenga un paciente
config jsonb  -- preferencias UI
```

### Tabla: `programs`
```sql
id uuid PK
patient_id uuid REFERENCES users(id)
start_date date
current_day int
current_block int
current_phase text
created_at timestamptz
```

### Tabla: `sessions`
```sql
id uuid PK
program_id uuid REFERENCES programs(id)
day_number int           -- 1 a 90
session_type text        -- 'morning', 'afternoon', 'evening', 'eval'
started_at timestamptz
completed_at timestamptz
total_duration_seconds int
self_rating int          -- 1-10 al final de la sesión
caregiver_message text   -- mensaje que apareció al final
```

### Tabla: `exercise_attempts`
```sql
id uuid PK
session_id uuid REFERENCES sessions(id)
exercise_type text
exercise_ref text        -- referencia al item del JSON (set_id + index)
prompt jsonb             -- el prompt mostrado: {word, image_url, audio_url, etc}
expected jsonb           -- la respuesta correcta: {word, number, etc}
input_type text          -- 'audio', 'text', 'tap', 'multiple_choice'
input_text text          -- si fue texto
input_audio_url text     -- si fue audio (Supabase storage)
transcription text       -- output de Whisper
gpt_analysis jsonb       -- output de GPT-4o-mini análisis
correct boolean          -- evaluado por sistema
score numeric            -- 0-1 si aplica granularidad
response_time_ms int
attempt_number int       -- si reintenta
created_at timestamptz
```

### Tabla: `weekly_evals`
```sql
id uuid PK
program_id uuid REFERENCES programs(id)
week_number int          -- 1 a 13
date date
reading_wpm numeric
reading_errors int
reading_pauses_long int   -- >1s
fluency_animals int
fluency_fruits int
fluency_letter_p int
memory_immediate int      -- /10
memory_delayed int        -- /10
math_correct int          -- /25
math_time_seconds int
narrative_word_count int
narrative_lex_diversity numeric
narrative_avg_sentence_len numeric
narrative_long_pauses int
self_wellbeing int        -- 1-10
audio_url text            -- audio del párrafo y narrativa para revisión humana
created_at timestamptz
```

### Tabla: `caregiver_notes`
```sql
id uuid PK
program_id uuid REFERENCES programs(id)
day_number int
message text
created_at timestamptz
delivered_at timestamptz   -- cuando aparece al final de sesión
```

---

## 7. Flujos principales

### 7.1 Flujo del paciente — sesión del día

1. Paciente abre app → ve pantalla "Hola, [Nombre]" + un solo botón gigante "Empezar sesión"
2. Si hay mensaje del cuidador del día, aparece después: "Camilo te dejó un mensaje". Lee/escucha.
3. Sesión arranca con audio guía: "Vamos a empezar con un calentamiento vocal."
4. Cada ejercicio se presenta en pantalla limpia, una sola acción.
5. Tras cada ejercicio: feedback positivo + auto-avanza al siguiente.
6. Al final: "Lograste la sesión de hoy. Mañana seguimos." + estrella en el calendario.

### 7.2 Flujo del cuidador — dashboard

1. Login → vista principal: "Hoy [paciente] hizo X de 2 sesiones, racha de Y días"
2. Tarjeta del día con resumen rápido + botón "Ver detalles"
3. Calendario mensual con códigos de color por desempeño
4. Sección de tendencias: 5 gráficas (lectura WPM, fluencia verbal, memoria, cálculo, longitud narrativa)
5. Sección de audios: lista de grabaciones recientes, reproducibles con transcripción al lado
6. Botón "Enviar mensaje" → mensaje aparece al inicio de la próxima sesión del paciente

### 7.3 Flujo del EVAL semanal (sábado)

1. Sistema detecta es sábado y aún no se hizo el EVAL → muestra al paciente "Hoy tenemos la evaluación semanal"
2. Aplica los 5 tests estándar (sección 8)
3. Genera reporte automático
4. Notifica al cuidador: "EVAL de la semana X listo"

---

## 8. Especificación del EVAL semanal

Mismo formato cada sábado durante las 13 semanas. Comparable.

### Test 1: Lectura del párrafo estándar
- Mismo párrafo de 100 palabras durante las 13 semanas (referencia: `eval_paragraph_v1`)
- Paciente lee en voz alta, audio se graba
- Whisper transcribe → comparación con texto original
- Métricas: tiempo total, errores de pronunciación, pausas >1s

### Test 2: Fluencia verbal
- Animales en 60s
- Frutas en 60s
- Palabras con "P" en 60s
- Whisper transcribe → conteo de palabras únicas válidas
- Métrica: cantidad por categoría

### Test 3: Memoria de 10 palabras
- Sistema dicta 10 palabras (audio TTS) con 2s entre cada una
- Recall inmediato (paciente repite las que recuerda)
- Recall diferido a 10 minutos (al final del EVAL)
- Métrica: aciertos /10 inmediato, /10 diferido

### Test 4: Cálculo cronometrado
- 10 sumas, 10 restas, 5 problemas verbales
- Mismo set durante 13 semanas (referencia: `eval_math_v1`)
- Tiempo total + aciertos /25

### Test 5: Narrativa libre de 2 minutos
- Pregunta abierta: "Cuéntame algo que te haya gustado esta semana"
- Audio se graba 2 min completos
- Whisper transcribe + GPT-4o analiza:
  - Total de palabras
  - Diversidad léxica (type-token ratio)
  - Longitud media de oración
  - Pausas largas (silencios >2s detectados en audio)
  - Coherencia narrativa (GPT-4o puntaje 1-5)

---

## 9. Análisis con AI — especificaciones

### 9.1 Whisper (transcripción)
- Modelo: `whisper-1`
- Idioma: español
- Input: audio en formato webm o mp3 (lo que MediaRecorder produzca)
- Output: texto + timestamps por segmento

### 9.2 GPT-4o-mini (análisis rápido — durante la sesión)

**Para `read_word` y `read_phrase`:**
```
Input: audio_transcription, expected_text
Output JSON: {
  "match": boolean,
  "similarity": 0-1,
  "errors": ["palabras_incorrectas"],
  "encouragement": "frase corta de aliento si falló"
}
```

**Para `name_image`:**
```
Input: audio_transcription, expected_word, image_caption
Output JSON: {
  "match": boolean,
  "alternative_correct": boolean (si dijo sinónimo válido),
  "encouragement": "frase corta"
}
```

**Para `recall_event`:**
```
Input: audio_transcription, prompt_question
Output JSON: {
  "coherence_score": 1-5,
  "word_count": int,
  "complete_sentence": boolean,
  "encouragement": "frase corta"
}
```

### 9.3 GPT-4o (análisis profundo — fin de sesión y EVAL)

**Para `narrate_topic` y narrativa de EVAL:**
```
Input: audio_transcription, topic
Output JSON: {
  "word_count": int,
  "unique_words": int,
  "lexical_diversity": numeric,  // unique/total
  "avg_sentence_length": numeric,
  "sentence_count": int,
  "narrative_coherence": 1-5,
  "complexity_grade": 1-12,  // grado escolar aproximado
  "themes_mentioned": ["tema1", "tema2"],
  "summary": "1-2 lineas resumen"
}
```

**Para reporte de fin de día:**
```
Input: todas las exercise_attempts del día
Output: 
- Resumen de 3 lineas para el cuidador
- 2 highlights positivos
- 1 area a vigilar
- Sugerencia para mañana
```

---

## 10. Páginas y rutas

### Públicas
- `/` — Landing simple, login

### Paciente (`/p/`)
- `/p/today` — Sesión del día (la pantalla principal)
- `/p/calendar` — Calendario de progreso (estrellas)
- `/p/done` — Pantalla de cierre del día

### Cuidador (`/c/`)
- `/c/dashboard` — Dashboard principal
- `/c/sessions` — Lista de sesiones
- `/c/sessions/[id]` — Detalle de una sesión con audios y transcripciones
- `/c/trends` — Gráficas de tendencia
- `/c/eval/[week]` — Reporte de EVAL semanal
- `/c/messages` — Enviar mensaje al paciente
- `/c/settings` — Configuración del paciente, fase actual, etc.

### Admin (v2)
- `/admin/content` — Gestionar contenido de las sesiones
- `/admin/programs` — Multi-paciente

---

## 11. Estructura de archivos sugerida (Next.js 14 App Router)

```
cesar-park/
├── app/
│   ├── page.tsx                 // Landing + login
│   ├── p/
│   │   ├── layout.tsx           // Layout paciente — fonts grandes, audio guide
│   │   ├── today/page.tsx       // Sesión del día
│   │   ├── calendar/page.tsx
│   │   └── done/page.tsx
│   ├── c/
│   │   ├── layout.tsx           // Layout cuidador — sidebar
│   │   ├── dashboard/page.tsx
│   │   ├── sessions/page.tsx
│   │   ├── sessions/[id]/page.tsx
│   │   ├── trends/page.tsx
│   │   ├── eval/[week]/page.tsx
│   │   └── messages/page.tsx
│   └── api/
│       ├── transcribe/route.ts  // POST audio → Whisper
│       ├── analyze/route.ts     // POST transcription → GPT-4o-mini
│       ├── eval/route.ts        // POST eval data → GPT-4o
│       ├── session/route.ts     // CRUD sesiones
│       └── progress/route.ts    // GET progreso
├── components/
│   ├── patient/
│   │   ├── ExerciseScreen.tsx   // Componente base de un ejercicio
│   │   ├── ReadWord.tsx
│   │   ├── ReadPhrase.tsx
│   │   ├── NameImage.tsx
│   │   ├── WriteWord.tsx
│   │   ├── MathSimple.tsx
│   │   ├── RecallEvent.tsx
│   │   ├── NarrateTopic.tsx
│   │   ├── VocalWarmup.tsx
│   │   ├── BreathingGuide.tsx
│   │   ├── AudioRecorder.tsx
│   │   ├── BigButton.tsx
│   │   └── PositiveFeedback.tsx
│   └── caregiver/
│       ├── DashboardCard.tsx
│       ├── ProgressChart.tsx
│       ├── AudioPlayer.tsx
│       └── MessageComposer.tsx
├── content/
│   ├── days/
│   │   ├── day-001.json
│   │   ├── day-002.json
│   │   ├── ...
│   │   └── day-030.json
│   ├── sets/
│   │   ├── words/
│   │   ├── phrases/
│   │   ├── math/
│   │   └── images/
│   └── eval/
│       ├── eval-paragraph.json
│       └── eval-math.json
├── lib/
│   ├── supabase.ts
│   ├── openai.ts
│   ├── whisper.ts
│   ├── analyze.ts
│   └── audio.ts
└── public/
    ├── audio/                   // audio guías pregrabadas
    └── images/                  // emojis grandes en SVG
```

---

## 12. Variables de entorno

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
UNSPLASH_ACCESS_KEY=
NEXT_PUBLIC_APP_URL=
```

---

## 13. Roadmap de construcción (sugerido)

**Sprint 1 (semana 1):** Setup Next.js + Supabase + Auth + esqueleto de páginas + carga de JSONs de día 1-15
**Sprint 2 (semana 2):** Componentes de ejercicios básicos (read_word, name_image, math_simple, write_word, recall_event)
**Sprint 3 (semana 3):** Audio recording + Whisper integration + análisis con GPT-4o-mini + dashboard básico del cuidador
**Sprint 4 (semana 4):** EVAL semanal + reportes + tendencias + mensajes del cuidador
**Sprint 5 (post-MVP):** Iterar con feedback de uso real durante semanas 1-2 del programa

**MVP listo para arrancar:** fin de sprint 3. Puede arrancar el día 1 del programa con esto y el resto se afina mientras corre.

---

## 14. Consideraciones especiales

### 14.1 Manejo de fallos del paciente
Si un ejercicio falla 2 veces seguidas:
- Sistema baja la dificultad inmediatamente
- Muestra la respuesta y le pide repetir solo
- Marca el item como "needs_review" para que aparezca al día siguiente
- Nunca "te equivocaste". Siempre "estuvo cerca, escucha cómo es".

### 14.2 Días que no completa
- Si se salta una sesión, no penalizar el calendario con ❌. Mostrar ⊘ neutro.
- Camilo recibe alerta a las 8pm si no hay sesión del día.
- Día siguiente, el sistema empieza con un ejercicio del día anterior como warm up.

### 14.3 Memorias del pasado
- **No incluir en bloques 1-2 (días 1-30).** Riesgo de tristeza/distracción.
- A partir del bloque 3 (día 31+), introducir gradualmente con prompts neutros: "Cuéntame de un viaje de trabajo que te haya gustado" (no de un familiar fallecido, no de pérdidas).
- Si el paciente espontáneamente menciona algo doloroso, sistema no profundiza, redirige con calidez.

### 14.4 Imágenes personales
- Campo `personal_image_url` en cada prompt para sobrescribir la imagen genérica con una foto familiar.
- A partir del día 30, hay una **"sesión de memoria visual"** semanal donde se muestran fotos viejas y se le pregunta dónde fue, quién está, qué recuerda.
- Las fotos las sube Camilo desde la vista del cuidador.

### 14.5 Privacidad y datos
- Los audios son sensibles. Storage privado, URLs firmadas, retention de 90 días.
- Datos médicos: cumplir Habeas Data colombiana (Ley 1581/2012). Acceso solo al cuidador autorizado y al paciente.
- Posibilidad de exportar todos los datos en cualquier momento.

---

## 15. Métricas de éxito del producto

**Para el paciente (objetivo clínico):**
- Mejora en EVAL semanal en al menos 3 de 5 dimensiones a 90 días
- Cumplimiento ≥80% de sesiones programadas
- Auto-rating de bienestar tendencia ascendente

**Para el cuidador (UX):**
- Login al dashboard ≥4 veces por semana
- Envío de al menos 3 mensajes por semana
- Sin fricción reportada para escuchar audios y ver tendencias

**Para el producto (técnico):**
- Tiempo de carga de "Empezar sesión" < 2s
- Whisper transcripción < 10s
- Análisis GPT-4o-mini < 3s
- Disponibilidad ≥99%

---

## 16. Lo que NO incluir en v1

- Multi-paciente (un solo paciente, un solo cuidador)
- Pagos
- App móvil nativa (PWA es suficiente)
- Gamificación elaborada (puntos, niveles) — solo estrellas/checks
- Trabalenguas (paciente los rechaza)
- Memorias de pasado en bloques 1-2
- Vista del médico (v2)

---

## 17. Anexos

Archivos que acompañan este PRD:
- `db_schema.sql` — Schema completo de Postgres
- `content/days/day-001.json` a `day-030.json` — contenido del Mes 1
- `content/sets/` — sets de palabras, frases, matemáticas, imágenes
- `content/eval/` — paquete del EVAL semanal estandarizado
