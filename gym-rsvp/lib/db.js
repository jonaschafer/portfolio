import { currentWeekDate } from './week';

const url = () => process.env.SUPABASE_URL;
const headers = () => ({
  apikey: process.env.SUPABASE_ANON_KEY,
  'Content-Type': 'application/json',
});

export async function listRsvps(week = currentWeekDate()) {
  const res = await fetch(
    `${url()}/rest/v1/gym_rsvps?select=name,status,note,updated_at&week_date=eq.${week}&order=status.desc,updated_at.asc`,
    { headers: headers(), cache: 'no-store' }
  );
  if (!res.ok) throw new Error('Could not load replies');
  return res.json();
}

export async function submitRsvp({ name, status, note }) {
  const res = await fetch(`${url()}/rest/v1/rpc/gym_rsvp_submit`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ p_name: name, p_status: status, p_note: note || null }),
    cache: 'no-store',
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || 'Could not save reply');
  return body;
}
