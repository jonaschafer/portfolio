# Sunday dad gym RSVP

Lives at https://gym.jonschafer.com (Vercel project `gym-rsvp`, separate from the portfolio).

- `/` RSVP page. Always targets the coming Sunday in Pacific time (today, if it's Sunday).
- `/host` host view, protected by `HOST_PASSCODE`.
- Every reply sends a push to the private ntfy topic in `NTFY_TOPIC`.

Storage: Supabase table `gym_rsvps`. Public read via RLS; writes only through the
`gym_rsvp_submit` security definer function. SQL: `../supabase/migrations/20261206000000_create_gym_rsvps.sql`.

Env vars (set in Vercel only, never committed): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NTFY_TOPIC`, `HOST_PASSCODE`.
