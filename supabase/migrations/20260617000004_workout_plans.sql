-- ============================================================
-- EXERCISES CATALOG
-- user_id = NULL → exercício global (ExerciseDB)
-- user_id = uuid → exercício criado pelo usuário
-- ============================================================
create table public.exercises (
  id                  uuid primary key default gen_random_uuid(),
  external_id         text,                         -- ID original do ExerciseDB
  name                text not null,
  name_pt             text,                         -- tradução opcional
  body_part           text,                         -- chest, back, legs, etc.
  target_muscle       text,                         -- músculo primário
  secondary_muscles   text[],                       -- músculos secundários
  equipment           text,                         -- barbell, dumbbell, cable, etc.
  gif_url             text,                         -- URL do GIF animado
  instructions        text[],                       -- passos do exercício
  user_id             uuid references public.profiles (id) on delete cascade,
  created_at          timestamptz not null default now(),
  unique (external_id)
);

create index on public.exercises (body_part);
create index on public.exercises (target_muscle);
create index on public.exercises (user_id);

-- ============================================================
-- WORKOUT PLANS
-- Usuário pode ter vários planos (ex: "PPL", "Full Body")
-- ============================================================
create table public.workout_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  name        text not null,
  description text,
  is_active   boolean not null default false,       -- plano atualmente em uso
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index on public.workout_plans (user_id);

create trigger workout_plans_updated_at
  before update on public.workout_plans
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- WORKOUT DAYS
-- Dias do plano. weekday: 1=Seg, 2=Ter, 3=Qua, 4=Qui,
-- 5=Sex, 6=Sab, 7=Dom, 0=sem dia fixo
-- ============================================================
create table public.workout_days (
  id          uuid primary key default gen_random_uuid(),
  plan_id     uuid not null references public.workout_plans (id) on delete cascade,
  weekday     smallint check (weekday between 0 and 7),
  name        text not null,                        -- "Peito + Bíceps"
  subtitle    text,                                 -- "Peitoral Maior, Bíceps Braquial"
  order_index smallint not null default 0,
  created_at  timestamptz not null default now()
);

create index on public.workout_days (plan_id);

-- ============================================================
-- WORKOUT DAY EXERCISES
-- Exercícios de cada dia com séries, reps, descanso e dica
-- ============================================================
create table public.workout_day_exercises (
  id          uuid primary key default gen_random_uuid(),
  day_id      uuid not null references public.workout_days (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  sets        smallint not null default 3,
  reps        text not null default '12',           -- texto para suportar "8-12", "falha", etc.
  rest_seconds smallint,                            -- tempo de descanso em segundos
  tip         text,                                 -- dica personalizada do usuário
  order_index smallint not null default 0,
  created_at  timestamptz not null default now()
);

create index on public.workout_day_exercises (day_id);
create index on public.workout_day_exercises (exercise_id);

-- ============================================================
-- RLS
-- ============================================================
alter table public.exercises             enable row level security;
alter table public.workout_plans         enable row level security;
alter table public.workout_days          enable row level security;
alter table public.workout_day_exercises enable row level security;

-- exercises: globais visíveis para todos autenticados, customizadas só pelo dono
create policy "authenticated users can view exercises"
  on public.exercises for select
  using (auth.role() = 'authenticated');

create policy "users can manage own custom exercises"
  on public.exercises for all
  using (auth.uid() = user_id);

-- workout_plans
create policy "users can manage own workout plans"
  on public.workout_plans for all using (auth.uid() = user_id);

-- workout_days (acesso via plano)
create policy "users can manage own workout days"
  on public.workout_days for all using (
    exists (
      select 1 from public.workout_plans p
      where p.id = plan_id and p.user_id = auth.uid()
    )
  );

-- workout_day_exercises (acesso via dia → plano)
create policy "users can manage own workout day exercises"
  on public.workout_day_exercises for all using (
    exists (
      select 1 from public.workout_days d
      join public.workout_plans p on p.id = d.plan_id
      where d.id = day_id and p.user_id = auth.uid()
    )
  );
