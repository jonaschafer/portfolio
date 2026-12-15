-- /sunday-sesh: Instagram WODs shared from Jon's phone (POST /api/sesh/save).
-- Apify pulls the caption, Claude turns it into a WOD, Strava strength
-- sessions mark a save done when they match it.

create table if not exists public.sesh_saves (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,             -- canonical instagram.com/reel|p/<code>/
  shortcode text,
  author text,
  thumb text,                           -- copy in the sesh-thumbs bucket (IG image links expire)
  caption text,
  wod jsonb,                            -- { title, format, lines[], moves[], tags[] }; null when no workout
  status text not null default 'saved', -- saved | nowod
  done_at timestamptz,
  done_activity bigint,                 -- Strava activity id that matched
  created_at timestamptz not null default now()
);

create index if not exists sesh_saves_created_idx on public.sesh_saves (created_at desc);

alter table public.sesh_saves enable row level security;

create policy "Sesh saves are viewable by everyone"
  on public.sesh_saves for select
  using (true);

insert into storage.buckets (id, name, public)
values ('sesh-thumbs', 'sesh-thumbs', true)
on conflict (id) do nothing;
