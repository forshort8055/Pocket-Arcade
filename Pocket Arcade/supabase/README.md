# Pocket Arcade — Supabase setup

This folder contains the database foundation for cloud accounts and scoreboards.

## 1. Create a Supabase project

Create a project at https://supabase.com/dashboard. Keep the database password private.

## 2. Create the database tables

In the Supabase dashboard, open **SQL Editor → New query**, paste the contents of `schema.sql`, and run it.

This creates:
- `profiles`: public player usernames linked to Supabase Auth accounts.
- `game_scores`: scores associated with a player and a game.
- Row Level Security policies for profile ownership and score submissions.
- A trigger that creates a profile after signup.

## 3. Get the browser connection values

Open **Project Settings → API** (or **Data API**, depending on dashboard version). Copy:
- Project URL
- Publishable key (or legacy anon key)

These values are intended for browser use. Never put a Supabase service-role/secret key in website JavaScript.

## 4. Important score-integrity note

The initial policy ensures users can submit scores only for their own account, but a browser game can still be modified by a player. Before treating scores as prizes or competitive records, add server-side score validation (for example, Edge Functions) and rate limits.

## Current status

The schema is prepared on the `feature/auth-foundation` branch. The live `main` branch is not changed.
