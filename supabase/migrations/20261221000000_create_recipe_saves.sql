-- Instagram recipe saves shared from Jon's phone (POST /api/recipes/save).
-- Apify pulls the caption, Claude turns it into a recipe, and the local
-- insta-recipes review page (ai-builds/insta-recipes) pulls new ones for Mela.
-- No public select: reads go through /api/recipes/saves with the save key.

create table if not exists public.recipe_saves (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,             -- canonical instagram.com/reel|p/<code>/
  shortcode text,
  author text,
  thumb text,                           -- copy in the recipe-thumbs bucket (IG image links expire)
  caption text,
  kind text,                            -- recipe | stub | place | not_food
  recipe jsonb,                         -- { title, description, yield, times, ingredients[], instructions[], notes, tags[] }
  created_at timestamptz not null default now()
);

create index if not exists recipe_saves_created_idx on public.recipe_saves (created_at desc);

alter table public.recipe_saves enable row level security;

insert into storage.buckets (id, name, public)
values ('recipe-thumbs', 'recipe-thumbs', true)
on conflict (id) do nothing;

-- Set when the Shortcut got a .melarecipe back and handed it to Mela on the phone,
-- so the local review page treats it as already sent.
alter table public.recipe_saves add column if not exists mela_at timestamptz;
