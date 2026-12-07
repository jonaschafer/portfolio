-- The RSVP web app was replaced by a Friday text reminder (/orbit/sesh).
drop function if exists public.gym_rsvp_submit(text, text, text);
drop table if exists public.gym_rsvps;
