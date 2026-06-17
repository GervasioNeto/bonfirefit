-- ============================================================
-- EXERCISE SESSIONS  (Health Connect: ExerciseSession)
-- ============================================================
create table public.exercise_sessions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  health_connect_id   text not null,                -- metadata.id from HC (deduplication)
  exercise_type       int  not null,                -- numeric code from HC (79 = running, etc.)
  exercise_type_name  text,                         -- mapped label (populated by app)
  title               text,
  notes               text,
  start_time          timestamptz not null,
  end_time            timestamptz not null,
  data_origin         text,                         -- e.g. com.xiaomi.hm.health
  synced_at           timestamptz not null default now(),
  created_at          timestamptz not null default now(),
  unique (user_id, health_connect_id)
);

-- ============================================================
-- EXERCISE METRICS  (Distance + Calories per session)
-- Stored alongside the session to avoid extra joins on the
-- common read path (history screen, session detail).
-- ============================================================
create table public.exercise_metrics (
  id                  uuid primary key default gen_random_uuid(),
  session_id          uuid not null references public.exercise_sessions (id) on delete cascade,
  user_id             uuid not null references public.profiles (id) on delete cascade,
  distance_meters     numeric(10, 2),               -- from DistanceRecord
  calories_kcal       numeric(10, 2),               -- from ActiveCaloriesBurnedRecord
  health_connect_distance_id text,
  health_connect_calories_id text,
  created_at          timestamptz not null default now()
);

-- ============================================================
-- HEART RATE  (Health Connect: HeartRate — series of samples)
-- ============================================================
create table public.heart_rate_samples (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  session_id          uuid references public.exercise_sessions (id) on delete set null,
  health_connect_id   text not null,                -- id do HeartRateRecord pai
  sample_time         timestamptz not null,
  bpm                 int not null,
  data_origin         text,
  synced_at           timestamptz not null default now(),
  unique (user_id, health_connect_id, sample_time)
);

-- ============================================================
-- STEPS  (Health Connect: Steps)
-- ============================================================
create table public.steps_records (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  health_connect_id   text not null,
  start_time          timestamptz not null,
  end_time            timestamptz not null,
  count               int not null,
  data_origin         text,
  synced_at           timestamptz not null default now(),
  unique (user_id, health_connect_id)
);

-- ============================================================
-- SLEEP SESSIONS  (Health Connect: SleepSession)
-- ============================================================
create table public.sleep_sessions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  health_connect_id   text not null,
  title               text,
  notes               text,
  start_time          timestamptz not null,
  end_time            timestamptz not null,
  data_origin         text,
  synced_at           timestamptz not null default now(),
  unique (user_id, health_connect_id)
);

create table public.sleep_stages (
  id                  uuid primary key default gen_random_uuid(),
  sleep_session_id    uuid not null references public.sleep_sessions (id) on delete cascade,
  stage               int  not null,                -- numeric code from HC
  stage_name          text,                         -- AWAKE, SLEEPING, OUT_OF_BED, LIGHT, DEEP, REM
  start_time          timestamptz not null,
  end_time            timestamptz not null
);

-- ============================================================
-- ACTIVE CALORIES  (standalone — não vinculadas a sessão)
-- ============================================================
create table public.calories_records (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  health_connect_id   text not null,
  start_time          timestamptz not null,
  end_time            timestamptz not null,
  energy_kcal         numeric(10, 2) not null,
  data_origin         text,
  synced_at           timestamptz not null default now(),
  unique (user_id, health_connect_id)
);

-- ============================================================
-- INDEXES  (queries mais comuns: por user + período)
-- ============================================================
create index on public.exercise_sessions (user_id, start_time desc);
create index on public.heart_rate_samples (user_id, sample_time desc);
create index on public.heart_rate_samples (session_id);
create index on public.steps_records      (user_id, start_time desc);
create index on public.sleep_sessions     (user_id, start_time desc);
create index on public.calories_records   (user_id, start_time desc);

-- updated_at trigger for exercises
create trigger exercise_sessions_updated_at
  before update on public.exercise_sessions
  for each row execute procedure public.set_updated_at();
