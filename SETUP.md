# Cesar-Park — guía paso a paso

Esta es la guía 100% concreta para que arranques de cero hasta tener el app andando, en este orden:

1. Instalar deps localmente
2. Crear el proyecto en Supabase y correr el schema
3. Crear las API keys (Supabase, OpenAI, Unsplash)
4. Crear el `.env.local` con todas las keys
5. Probarlo en local
6. Desplegar en Vercel
7. Cómo cambiar el modelo LLM cuando salga uno nuevo

---

## 1. Instalar dependencias localmente

Desde la raíz del proyecto (`cesar-park/`):

```bash
npm install
```

Esto instala Next.js 14, React 18, Tailwind, Supabase y OpenAI.

---

## 2. Crear el proyecto en Supabase

### 2.1. Crear el proyecto

1. Ve a https://supabase.com → **New project**.
2. Nombre: `cesar-park` · Región: **South America (São Paulo)** (lo más cercano a Colombia).
3. Anota el **password** del Postgres — Supabase lo pide para crear el proyecto.

### 2.2. Correr el schema SQL

1. Dentro del proyecto, ve a **SQL Editor** (ícono de `</>`).
2. **New query** → pega TODO el contenido de `db_schema.sql` que está en la raíz de este repo.
3. Click **Run**. Debe salir "Success. No rows returned".

Esto crea las tablas: `users`, `programs`, `sessions`, `exercise_attempts`, `weekly_evals`, `caregiver_notes`, junto con sus políticas de Row-Level Security.

### 2.3. Crear los buckets de Storage

1. Ve a **Storage** (ícono de carpeta) → **New bucket**.
2. Crea estos dos, **ambos privados** (NO marcar "Public bucket"):
   - `audios` — para los audios grabados del paciente
   - `personal-images` — para fotos familiares que subas tú

### 2.4. Conseguir las keys de Supabase

1. Ve a **Project Settings** (engranaje) → **API**.
2. Copia tres valores:
   - **Project URL** → será `NEXT_PUBLIC_SUPABASE_URL`
   - **`anon` `public`** key → será `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **`service_role`** key (bajo "Reveal") → será `SUPABASE_SERVICE_ROLE_KEY` ⚠️ esta NUNCA va al cliente

---

## 3. Conseguir la OpenAI API key

1. Ve a https://platform.openai.com/api-keys
2. **Create new secret key**, dale un nombre (`cesar-park`).
3. Copia el `sk-...` — será `OPENAI_API_KEY`.
4. Carga al menos $5 USD de crédito en **Settings → Billing**. Whisper + chat para 90 días de uso de un solo paciente costará menos de $5 USD.

## 4. (Opcional) Unsplash API key

Solo si quieres usar fotos reales en los ejercicios `name_image`. Sin esto, el app cae al emoji grande (suficiente para arrancar).

1. https://unsplash.com/developers → **New Application**.
2. Acepta los términos, dale un nombre.
3. Copia la **Access Key** → será `UNSPLASH_ACCESS_KEY`.

---

## 5. Configurar `.env.local`

En la raíz del proyecto, **copia `.env.example` a `.env.local`**:

```bash
cp .env.example .env.local
```

Edita `.env.local` y pega los valores reales:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
OPENAI_API_KEY=sk-proj-...
UNSPLASH_ACCESS_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 6. Probar en local

```bash
npm run dev
```

Abre http://localhost:3000

Pasos para verificar que todo funciona:

1. **Abre `/c/settings`** (cuidador) → click "Crear programa". Esto crea el paciente, te asocia como cuidador, y arranca el programa en Día 1.
2. **Abre `/c/dashboard`** → debes ver "Día 1 de 90".
3. **Abre `/c/messages`** → escribe un mensaje "Hola pa, vamos por el día 1" → Enviar.
4. **Abre `/p/today`** (paciente) → "Empezar sesión".
5. El primer ejercicio debe aparecer (calentamiento vocal). Da permiso al micrófono cuando el navegador lo pida.
6. Cuando completes la sesión, vuelve a `/c/sessions/[id]` para ver tus intentos transcritos por Whisper.

Si algo falla, revisa la consola del navegador y los logs de la terminal.

---

## 7. Desplegar en Vercel

### 7.1. Subir el código a GitHub

```bash
git init
git add .
git commit -m "initial"
gh repo create cesar-park --private --source=. --push
```

(Si no usas `gh`, crea el repo manualmente en github.com y haz `git remote add origin ... && git push -u origin main`).

### 7.2. Importar en Vercel

1. Ve a https://vercel.com/new
2. **Import Git Repository** → escoge `cesar-park`.
3. Framework: **Next.js** (lo detecta solo).
4. **Environment Variables** — añade TODAS las del `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
   - `UNSPLASH_ACCESS_KEY` (opcional)
   - `NEXT_PUBLIC_APP_URL` → tu dominio definitivo (ej. `https://cesar-park.vercel.app`)
5. **Deploy**.

### 7.3. Después del primer deploy

1. Vercel te da un URL `cesar-park-xxx.vercel.app`.
2. Vuelve a la variable `NEXT_PUBLIC_APP_URL` y actualízala con ese URL → **Redeploy**.
3. (Opcional) **Settings → Domains** → añade un dominio propio (ej. `cesarpark.app`).

---

## 8. ⚙️ Cómo cambiar el modelo LLM

**Toda la lógica de modelo vive en un solo archivo: `lib/config.ts`.**

```ts
export const MODELS = {
  fast: process.env.OPENAI_MODEL_FAST || "gpt-5.4-mini",
  deep: process.env.OPENAI_MODEL_DEEP || "gpt-5.4-mini",
  whisper: process.env.OPENAI_MODEL_WHISPER || "whisper-1",
};
```

Tienes dos formas de cambiarlo:

### Opción A — editar el código (más simple)

Abre `lib/config.ts` y cambia el string del modelo. Por ejemplo, cuando salga `gpt-5.5`:

```ts
fast: process.env.OPENAI_MODEL_FAST || "gpt-5.5-mini",
deep: process.env.OPENAI_MODEL_DEEP || "gpt-5.5",
```

Commit, push, Vercel redespliega solo.

### Opción B — variable de entorno (sin tocar código)

En Vercel → **Settings → Environment Variables**, añade:

- `OPENAI_MODEL_FAST` = `gpt-5.5-mini`
- `OPENAI_MODEL_DEEP` = `gpt-5.5`

Click **Redeploy**. No tocas código.

> El modelo `fast` se usa para análisis durante la sesión (read_word, name_image, recall_event, math_word_problem). El `deep` se usa para narrativas largas, EVAL semanal y reporte de fin de día.

---

## 9. Lista de variables de entorno completa

| Variable | Dónde se obtiene | Obligatoria | Notas |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | ✅ | Public, va al cliente |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API | ✅ | Public, va al cliente |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API | ✅ | **Secret** — solo server |
| `OPENAI_API_KEY` | platform.openai.com/api-keys | ✅ | **Secret** |
| `UNSPLASH_ACCESS_KEY` | unsplash.com/developers | ⚠️ opcional | Para fotos reales |
| `NEXT_PUBLIC_APP_URL` | tu dominio de Vercel | ✅ | Para emails y redirects |
| `OPENAI_MODEL_FAST` | (override) | ⚠️ opcional | Default `gpt-5.4-mini` |
| `OPENAI_MODEL_DEEP` | (override) | ⚠️ opcional | Default `gpt-5.4-mini` |
| `OPENAI_MODEL_WHISPER` | (override) | ⚠️ opcional | Default `whisper-1` |

---

## 10. Checklist para el día 1 con tu papá

Antes de la primera sesión real con César:

- [ ] App desplegado en Vercel y abierto en el dispositivo del paciente (idealmente iPad o tablet grande)
- [ ] Programa creado desde `/c/settings`
- [ ] Permiso de micrófono otorgado en el navegador
- [ ] Probado /p/today completo de pe a pa con tu propia voz
- [ ] Mensaje de bienvenida cargado en `/c/messages` para que aparezca en su primera sesión
- [ ] Audio en buen volumen, pantalla con brillo alto, fuente bien grande
- [ ] Cesar identifica dónde es el botón "Empezar sesión" sin ayuda

---

**¿Algo falla?** Lo más probable son keys mal copiadas. Verifica en este orden:
1. `npm run dev` lanza errores de env vars → faltan keys
2. Auth/Supabase falla → la `SERVICE_ROLE_KEY` no es la correcta
3. Whisper devuelve 401 → `OPENAI_API_KEY` mal copiada
4. Whisper falla con 429 → te quedaste sin crédito en OpenAI
