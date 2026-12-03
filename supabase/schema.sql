-- GradeScratch schema for Supabase (PostgreSQL)
-- Run this in the Supabase SQL Editor for a new project.

create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type user_role as enum ('student', 'admin');
  end if;
end $$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  student_id text not null,
  password_hash text not null,
  role user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_username_unique unique (username),
  constraint users_student_id_unique unique (student_id)
);

create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  -- Grades use a 1.00–5.00 scale (1.00 best, 5.00 fail)
  participation_score numeric(5, 2),
  quizzes_score numeric(5, 2),
  major_exams_score numeric(5, 2),
  weighted_score numeric(5, 2),
  updated_at timestamptz not null default now(),
  constraint grades_user_id_unique unique (user_id)
);

create index if not exists grades_user_id_idx on public.grades (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row
execute function public.set_updated_at();

drop trigger if exists grades_set_updated_at on public.grades;
create trigger grades_set_updated_at
before update on public.grades
for each row
execute function public.set_updated_at();

-- Application uses the service role key on the server, so RLS is enabled
-- with no public policies (anon/authenticated clients cannot read/write).
alter table public.users enable row level security;
alter table public.grades enable row level security;

-- Seed initial administrator (change password after first login)
-- username: admin
-- student_id: ADMIN001
-- password: changeme123
insert into public.users (username, student_id, password_hash, role)
values (
  'admin',
  'ADMIN001',
  '$2b$12$yQbKusi2jF7s/UCAMLRoUe0HquqHGqBGX00jL6C.RAVTFEcEK8YNG',
  'admin'
)
on conflict (username) do nothing;
