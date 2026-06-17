-- Row Level Security: each user can only see their own data

alter table public.profiles           enable row level security;
alter table public.exercise_sessions  enable row level security;
alter table public.exercise_metrics   enable row level security;
alter table public.heart_rate_samples enable row level security;
alter table public.steps_records      enable row level security;
alter table public.sleep_sessions     enable row level security;
alter table public.sleep_stages       enable row level security;
alter table public.calories_records   enable row level security;

-- profiles
create policy "users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- exercise_sessions
create policy "users can manage own exercise sessions"
  on public.exercise_sessions for all using (auth.uid() = user_id);

-- exercise_metrics
create policy "users can manage own exercise metrics"
  on public.exercise_metrics for all using (auth.uid() = user_id);

-- heart_rate_samples
create policy "users can manage own heart rate samples"
  on public.heart_rate_samples for all using (auth.uid() = user_id);

-- steps_records
create policy "users can manage own steps records"
  on public.steps_records for all using (auth.uid() = user_id);

-- sleep_sessions
create policy "users can manage own sleep sessions"
  on public.sleep_sessions for all using (auth.uid() = user_id);

-- sleep_stages (acesso via join com sleep_sessions)
create policy "users can manage own sleep stages"
  on public.sleep_stages for all using (
    exists (
      select 1 from public.sleep_sessions s
      where s.id = sleep_session_id and s.user_id = auth.uid()
    )
  );

-- calories_records
create policy "users can manage own calories records"
  on public.calories_records for all using (auth.uid() = user_id);
