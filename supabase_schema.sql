-- ============================================
-- LifeOS — Schema Supabase
-- Execute este SQL no Supabase Dashboard:
-- SQL Editor > New Query > Cole e execute
-- ============================================

-- 1. Hábitos
create table habits (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  pillar text not null check (pillar in ('corpo', 'estudo', 'social', 'autocontrole')),
  emoji text default '✅',
  active boolean default true,
  created_at timestamptz default now()
);

-- 2. Metas (semanais e mensais)
create table goals (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  text text not null,
  pillar text not null check (pillar in ('corpo', 'estudo', 'social', 'autocontrole')),
  type text not null check (type in ('semanal', 'mensal')),
  done boolean default false,
  created_at timestamptz default now()
);

-- 3. Logs diários (disciplina, energia, humor, hábitos feitos)
create table daily_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null,
  discipline smallint check (discipline between 0 and 10),
  energy smallint check (energy between 0 and 10),
  humor smallint check (humor between 0 and 10),
  study_hours numeric(4,1) default 0,
  workouts smallint default 0,
  sugar smallint default 0,
  social_score smallint check (social_score between 0 and 10),
  habits_done text[] default '{}',
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- 4. Treinos (Corpo)
create table workouts (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null default current_date,
  type text not null,
  duration smallint not null,
  energy smallint check (energy between 0 and 10),
  notes text,
  created_at timestamptz default now()
);

-- 5. Sessões de estudo
create table study_sessions (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null default current_date,
  subject text not null,
  hours numeric(4,1) not null,
  questions smallint default 0,
  score smallint check (score between 0 and 100),
  created_at timestamptz default now()
);

-- 6. Interações sociais
create table social_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null default current_date,
  description text not null,
  comfort smallint check (comfort between 0 and 10),
  initiative text check (initiative in ('eu', 'outro')),
  type text check (type in ('presencial', 'online', 'telefone', 'grupo')),
  created_at timestamptz default now()
);

-- 7. Recaídas (Autocontrole)
create table relapses (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null default current_date,
  type text not null,
  trigger text,
  notes text,
  created_at timestamptz default now()
);

-- 8. Diário inteligente
create table diary_entries (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null default current_date,
  advance text,
  fail text,
  social text,
  discipline smallint check (discipline between 0 and 10),
  humor smallint check (humor between 0 and 10),
  energy smallint check (energy between 0 and 10),
  created_at timestamptz default now()
);

-- ============================================
-- Row Level Security (RLS)
-- Cada usuário só acessa seus próprios dados
-- ============================================

alter table habits enable row level security;
alter table goals enable row level security;
alter table daily_logs enable row level security;
alter table workouts enable row level security;
alter table study_sessions enable row level security;
alter table social_logs enable row level security;
alter table relapses enable row level security;
alter table diary_entries enable row level security;

-- Policies: SELECT, INSERT, UPDATE, DELETE — somente dados do próprio user

create policy "Users read own habits" on habits for select using (auth.uid() = user_id);
create policy "Users insert own habits" on habits for insert with check (auth.uid() = user_id);
create policy "Users update own habits" on habits for update using (auth.uid() = user_id);
create policy "Users delete own habits" on habits for delete using (auth.uid() = user_id);

create policy "Users read own goals" on goals for select using (auth.uid() = user_id);
create policy "Users insert own goals" on goals for insert with check (auth.uid() = user_id);
create policy "Users update own goals" on goals for update using (auth.uid() = user_id);
create policy "Users delete own goals" on goals for delete using (auth.uid() = user_id);

create policy "Users read own daily_logs" on daily_logs for select using (auth.uid() = user_id);
create policy "Users insert own daily_logs" on daily_logs for insert with check (auth.uid() = user_id);
create policy "Users update own daily_logs" on daily_logs for update using (auth.uid() = user_id);
create policy "Users delete own daily_logs" on daily_logs for delete using (auth.uid() = user_id);

create policy "Users read own workouts" on workouts for select using (auth.uid() = user_id);
create policy "Users insert own workouts" on workouts for insert with check (auth.uid() = user_id);
create policy "Users update own workouts" on workouts for update using (auth.uid() = user_id);
create policy "Users delete own workouts" on workouts for delete using (auth.uid() = user_id);

create policy "Users read own study_sessions" on study_sessions for select using (auth.uid() = user_id);
create policy "Users insert own study_sessions" on study_sessions for insert with check (auth.uid() = user_id);
create policy "Users update own study_sessions" on study_sessions for update using (auth.uid() = user_id);
create policy "Users delete own study_sessions" on study_sessions for delete using (auth.uid() = user_id);

create policy "Users read own social_logs" on social_logs for select using (auth.uid() = user_id);
create policy "Users insert own social_logs" on social_logs for insert with check (auth.uid() = user_id);
create policy "Users update own social_logs" on social_logs for update using (auth.uid() = user_id);
create policy "Users delete own social_logs" on social_logs for delete using (auth.uid() = user_id);

create policy "Users read own relapses" on relapses for select using (auth.uid() = user_id);
create policy "Users insert own relapses" on relapses for insert with check (auth.uid() = user_id);
create policy "Users update own relapses" on relapses for update using (auth.uid() = user_id);
create policy "Users delete own relapses" on relapses for delete using (auth.uid() = user_id);

create policy "Users read own diary_entries" on diary_entries for select using (auth.uid() = user_id);
create policy "Users insert own diary_entries" on diary_entries for insert with check (auth.uid() = user_id);
create policy "Users update own diary_entries" on diary_entries for update using (auth.uid() = user_id);
create policy "Users delete own diary_entries" on diary_entries for delete using (auth.uid() = user_id);

-- ============================================
-- Índices para performance
-- ============================================

create index idx_daily_logs_user_date on daily_logs(user_id, date desc);
create index idx_workouts_user_date on workouts(user_id, date desc);
create index idx_study_sessions_user_date on study_sessions(user_id, date desc);
create index idx_social_logs_user_date on social_logs(user_id, date desc);
create index idx_relapses_user_date on relapses(user_id, date desc);
create index idx_diary_entries_user_date on diary_entries(user_id, date desc);
