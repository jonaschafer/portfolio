-- 1. The table
create table public.gym_rsvps (
  id          bigint generated always as identity primary key,
  week_date   date        not null,
  name        text        not null check (char_length(name) between 1 and 60),
  status      text        not null check (status in ('yes', 'no')),
  note        text        check (note is null or char_length(note) <= 200),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- One reply per person per week ("Mike" and "mike" count as the same person)
create unique index gym_rsvps_week_name_uniq
  on public.gym_rsvps (week_date, lower(name));

-- 2. Security: lock the table, then allow reading only
alter table public.gym_rsvps enable row level security;

create policy "Anyone can read gym RSVPs"
  on public.gym_rsvps for select
  to anon, authenticated
  using (true);
-- (No insert/update/delete policies, so direct writes are blocked.)

-- 3. The only way to write: this function.
--    It calculates the next Sunday in Pacific time itself (today, if today is Sunday).
create or replace function public.gym_rsvp_submit(p_name text, p_status text, p_note text)
returns public.gym_rsvps
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'America/Los_Angeles')::date;
  v_week  date := v_today + ((7 - extract(dow from v_today)::int) % 7);
  v_name  text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_note  text := nullif(btrim(coalesce(p_note, '')), '');
  v_row   public.gym_rsvps;
begin
  if char_length(v_name) < 1 or char_length(v_name) > 60 then
    raise exception 'Name must be 1-60 characters';
  end if;
  if p_status not in ('yes', 'no') then
    raise exception 'Status must be yes or no';
  end if;
  if v_note is not null and char_length(v_note) > 200 then
    raise exception 'Note must be 200 characters or less';
  end if;

  insert into public.gym_rsvps (week_date, name, status, note)
  values (v_week, v_name, p_status, v_note)
  on conflict (week_date, lower(name)) do update
    set name = excluded.name,
        status = excluded.status,
        note = excluded.note,
        updated_at = now()
  returning * into v_row;

  return v_row;
end;
$$;

revoke all on function public.gym_rsvp_submit(text, text, text) from public;
grant execute on function public.gym_rsvp_submit(text, text, text) to anon, authenticated;
