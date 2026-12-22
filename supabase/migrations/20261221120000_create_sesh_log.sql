-- /sunday-sesh: strength sessions read from Strava write-ups. Sets the next
-- doses on the Tuesday and Thursday boards (lib/sesh/progress.js).
-- No public read policy: the write-up stays private, and /api/sesh/log only
-- returns moves and numbers.

create table if not exists public.sesh_log (
  id bigint primary key,                -- Strava activity id
  start_local timestamp not null,
  name text,
  notes text,                           -- the write-up that was parsed; re-parsed when it changes
  parsed jsonb not null,                -- { feel, sore, moves: [{ id, name, load, reps, sets, seconds, feel }] }
  updated_at timestamptz not null default now()
);

create index if not exists sesh_log_start_idx on public.sesh_log (start_local desc);

alter table public.sesh_log enable row level security;
