-- Pocket Arcade: Supabase foundation
-- Run this entire file in Supabase SQL Editor for a new project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  created_at timestamptz not null default now(),
  constraint username_length check (char_length(username) between 2 and 20),
  constraint username_format check (username ~ '^[A-Za-z0-9 _-]+$')
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id text not null check (game_id in (
    'chess','cricket','volleyball','carrom','sudoku',
    'snake','memory','tictactoe','2048'
  )),
  score bigint not null check (score >= 0),
  created_at timestamptz not null default now()
);

create index if not exists game_scores_game_score_idx
  on public.game_scores (game_id, score desc, created_at asc);
create index if not exists game_scores_user_idx
  on public.game_scores (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.game_scores enable row level security;

-- Usernames are public so leaderboard rows can display player names.
drop policy if exists "Profiles are readable" on public.profiles;
create policy "Profiles are readable"
  on public.profiles for select
  using (true);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Scores are publicly readable for the global leaderboard.
drop policy if exists "Scores are readable" on public.game_scores;
create policy "Scores are readable"
  on public.game_scores for select
  using (true);

-- A signed-in player can submit scores only for their own account.
drop policy if exists "Users can submit their own scores" on public.game_scores;
create policy "Users can submit their own scores"
  on public.game_scores for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Profiles are created automatically after a successful signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  desired_username text;
begin
  desired_username := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    'Player' || substr(new.id::text, 1, 8)
  );

  insert into public.profiles (id, username)
  values (new.id, desired_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
