-- Cesar-Park database schema for Supabase / Postgres
-- Run in Supabase SQL editor

-- Enable extensions
create extension if not exists "uuid-ossp";

-- =========================
-- USERS
-- =========================
create table public.users (
  id uuid primary key default uuid_generate_v4(),
  role text not null check (role in ('patient', 'caregiver', 'clinician', 'admin')),
  name text not null,
  email text unique,
  patient_link uuid references public.users(id) on delete set null,
  config jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_users_patient_link on public.users(patient_link);
create index idx_users_email on public.users(email);

-- =========================
-- PROGRAMS
-- =========================
create table public.programs (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references public.users(id) on delete cascade,
  start_date date not null default current_date,
  current_day int not null default 1,
  current_block int not null default 1,
  current_phase text not null default 'reactivation',
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_programs_patient on public.programs(patient_id);

-- =========================
-- SESSIONS
-- =========================
create table public.sessions (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid not null references public.programs(id) on delete cascade,
  day_number int not null,
  session_type text not null check (session_type in ('morning', 'afternoon', 'evening', 'eval')),
  started_at timestamptz default now(),
  completed_at timestamptz,
  total_duration_seconds int,
  self_rating int check (self_rating between 1 and 10),
  caregiver_message text,
  created_at timestamptz default now()
);

create index idx_sessions_program on public.sessions(program_id);
create index idx_sessions_day on public.sessions(program_id, day_number);

-- =========================
-- EXERCISE ATTEMPTS
-- =========================
create table public.exercise_attempts (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  exercise_type text not null,
  exercise_ref text,
  prompt jsonb not null,
  expected jsonb,
  input_type text check (input_type in ('audio', 'text', 'tap', 'multiple_choice', 'none')),
  input_text text,
  input_audio_url text,
  transcription text,
  gpt_analysis jsonb,
  correct boolean,
  score numeric(4,3),
  response_time_ms int,
  attempt_number int default 1,
  created_at timestamptz default now()
);

create index idx_attempts_session on public.exercise_attempts(session_id);
create index idx_attempts_type on public.exercise_attempts(exercise_type);

-- =========================
-- WEEKLY EVALS
-- =========================
create table public.weekly_evals (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid not null references public.programs(id) on delete cascade,
  week_number int not null check (week_number between 1 and 13),
  date date not null default current_date,
  reading_wpm numeric,
  reading_errors int,
  reading_pauses_long int,
  fluency_animals int,
  fluency_fruits int,
  fluency_letter_p int,
  memory_immediate int,
  memory_delayed int,
  math_correct int,
  math_time_seconds int,
  narrative_word_count int,
  narrative_lex_diversity numeric,
  narrative_avg_sentence_len numeric,
  narrative_long_pauses int,
  narrative_coherence_score int,
  self_wellbeing int check (self_wellbeing between 1 and 10),
  audio_url text,
  full_data jsonb,
  created_at timestamptz default now()
);

create unique index idx_weekly_evals_unique on public.weekly_evals(program_id, week_number);

-- =========================
-- CAREGIVER NOTES
-- =========================
create table public.caregiver_notes (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid not null references public.programs(id) on delete cascade,
  day_number int,
  message text not null,
  delivered_at timestamptz,
  created_at timestamptz default now()
);

create index idx_notes_program on public.caregiver_notes(program_id);

-- =========================
-- ROW LEVEL SECURITY
-- =========================
alter table public.users enable row level security;
alter table public.programs enable row level security;
alter table public.sessions enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.weekly_evals enable row level security;
alter table public.caregiver_notes enable row level security;

-- Users can read their own data
create policy "Users read own data" on public.users
  for select using (auth.uid() = id);

-- Caregiver can read linked patient
create policy "Caregiver reads patient" on public.users
  for select using (
    exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.role = 'caregiver'
        and u.patient_link = users.id
    )
  );

-- Patient and linked caregiver can access program
create policy "Access own program" on public.programs
  for all using (
    patient_id = auth.uid()
    or exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.patient_link = programs.patient_id
    )
  );

-- Sessions follow program access
create policy "Access sessions of own program" on public.sessions
  for all using (
    program_id in (
      select id from public.programs
      where patient_id = auth.uid()
        or patient_id in (select patient_link from public.users where id = auth.uid())
    )
  );

-- Same for exercise_attempts
create policy "Access attempts of own sessions" on public.exercise_attempts
  for all using (
    session_id in (
      select s.id from public.sessions s
      join public.programs p on s.program_id = p.id
      where p.patient_id = auth.uid()
        or p.patient_id in (select patient_link from public.users where id = auth.uid())
    )
  );

-- Same for weekly_evals
create policy "Access evals of own program" on public.weekly_evals
  for all using (
    program_id in (
      select id from public.programs
      where patient_id = auth.uid()
        or patient_id in (select patient_link from public.users where id = auth.uid())
    )
  );

-- Caregiver notes
create policy "Caregiver writes notes" on public.caregiver_notes
  for insert with check (
    exists (
      select 1 from public.users u
      join public.programs p on p.patient_id = u.patient_link
      where u.id = auth.uid() and u.role = 'caregiver' and p.id = caregiver_notes.program_id
    )
  );

create policy "Read notes of own program" on public.caregiver_notes
  for select using (
    program_id in (
      select id from public.programs
      where patient_id = auth.uid()
        or patient_id in (select patient_link from public.users where id = auth.uid())
    )
  );

-- =========================
-- STORAGE BUCKETS (run separately in Supabase Storage)
-- =========================
-- Bucket: 'audios' (private)
-- Bucket: 'personal-images' (private, for family photos uploaded by caregiver)
