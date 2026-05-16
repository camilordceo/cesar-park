# Cesar-Park 🧠

> Plataforma de rehabilitación cognitiva diaria para pacientes con Parkinson + secuelas de TBI, con vista paralela para el cuidador familiar.

## ¿Qué es esto?

Cesar-Park es un "Duolingo médico" diseñado primero para un paciente específico: un ingeniero de petróleos retirado de 60 años, recién diagnosticado con Parkinson, con secuelas previas de encefalitis (TBE). El sistema está pensado para escalar a otros pacientes con condiciones similares.

## Estructura del repo

```
cesar-park/
├── PRD.md                       # Product Requirements Document completo
├── db_schema.sql                # Schema de Supabase / Postgres
├── content/
│   ├── days/
│   │   ├── day-001.json ... day-030.json   # Currículo Mes 1
│   ├── sets/
│   │   ├── words/               # Sets de palabras (objetos casa, comida, cuerpo, naturaleza)
│   │   ├── phrases/             # Sets de oraciones simples y temáticas
│   │   └── math/                # Sets de matemáticas progresivas
│   └── eval/
│       ├── eval_paragraph_v1.json   # Párrafo estándar (mismo 13 semanas)
│       ├── eval_math_v1.json        # 25 operaciones estándar
│       └── eval_memory_v1.json      # 10 palabras estándar
└── generate_days.js             # Script que generó los 30 días
```

## Cómo arrancar (para Claude Code)

1. **Lee el PRD.md primero.** Tiene todo el contexto, principios UX, modelo de datos, y arquitectura.
2. **Aplica `db_schema.sql` en Supabase** (Project → SQL Editor).
3. **Crea los buckets de Storage:** `audios` (privado) y `personal-images` (privado).
4. **Configura las variables de entorno** según PRD sección 12.
5. **Carga los JSONs de `content/`** o léelos desde el filesystem en runtime.

## Roadmap sugerido (4 semanas para MVP)

| Sprint | Foco |
|---|---|
| 1 | Setup Next.js + Supabase + Auth + skeleton de páginas |
| 2 | Componentes de ejercicios básicos (`read_word`, `name_image`, `math_simple`, `write_word`, `recall_event`) |
| 3 | Audio recording + Whisper + GPT-4o-mini análisis + dashboard caregiver básico |
| 4 | EVAL semanal + reportes + tendencias + mensajes |

El MVP debe poder correr con el contenido de `content/days/day-001.json` el día 1 del programa.

## Principios no-negociables

1. **Sin trabalenguas.** El paciente los rechaza.
2. **Una sola acción por pantalla.** Adulto mayor con disartria + Parkinson.
3. **Sin elementos infantilizantes.** Es un ingeniero retirado, no un niño de primaria.
4. **Cierre siempre positivo.** Última actividad ligeramente más fácil que la anterior.
5. **Memorias del pasado solo desde día 31+.** Y solo neutras o profesionales (no familiares perdidos).
6. **Cuando un ejercicio falla 2x:** baja dificultad, muestra respuesta, marca para revisión.
7. **Cuidador (Camilo) siempre debe poder escuchar el audio del paciente.** Es una de las funciones más valiosas del producto.

## Tipos de ejercicio implementados (orden de prioridad para MVP)

**Fase 1 (sprint 2):**
- `vocal_warmup` — calentamiento vocal con audio del paciente
- `breathing` — respiración guiada con animación
- `read_word` — paciente lee palabra mostrada
- `name_image` — paciente ve imagen y dice qué es
- `write_word` — paciente escribe palabra que escucha
- `math_simple` — operación matemática simple
- `recall_event` — pregunta abierta sobre el día
- `session_close` — cierre positivo

**Fase 2 (sprint 3-4):**
- `read_phrase` — leer oración
- `read_paragraph` — leer párrafo (con métricas WPM)
- `complete_phrase` — completar oración
- `describe_image` — describir libremente
- `narrate_topic` — narrar sobre tema
- `memory_list` — memorizar lista de palabras
- `comprehension_q` — preguntas sobre texto leído
- `eval_test` — los 5 tests del EVAL semanal

## Sobre las imágenes

Cada item en los JSONs tiene:
- `emoji` — fallback simple, carga instantánea
- `image_search` — keyword en inglés para buscar en Unsplash
- `personal_image_url` — null por defecto, cuidador puede subir foto familiar para reemplazar

**Estrategia recomendada:** v1 usa emoji + Unsplash. v2 permite al cuidador subir fotos personales que reemplacen las genéricas.

## Sobre el modelo

- **Whisper:** `whisper-1` para todas las transcripciones
- **GPT-4o-mini:** análisis rápido durante la sesión (read_word, name_image, recall_event)
- **GPT-4o:** análisis profundo (narrate_topic, EVAL narrativo, reporte fin de día)

Si OpenAI saca modelos nuevos cuando construyas, son cambios de string en `lib/openai.ts`, no de arquitectura.

## Privacidad

- Datos médicos sensibles. Cumplir Habeas Data colombiana (Ley 1581/2012).
- Audios: storage privado, URLs firmadas, retention 90 días por defecto.
- Solo el paciente y el cuidador autorizado tienen acceso a los datos.
- Exportación de todos los datos disponible en cualquier momento.

## Después del Mes 1

El currículo de Meses 2 y 3 (días 31-90) se construye después de ver cómo le va al paciente con el Mes 1. El sistema debe poder cargar contenido nuevo sin redeploy — los JSONs son data, no código.

---

**Hecho con cuidado para César y para todos los papás que vienen después.**
