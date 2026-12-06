import { NextResponse } from 'next/server';
import { listRsvps, submitRsvp } from '@/lib/db';
import { notify } from '@/lib/ntfy';
import { currentWeekDate } from '@/lib/week';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const week = currentWeekDate();
    return NextResponse.json({ week, rsvps: await listRsvps(week) });
  } catch {
    return NextResponse.json({ error: 'Could not load replies' }, { status: 500 });
  }
}

export async function POST(req) {
  let input;
  try { input = await req.json(); } catch { input = {}; }
  const name = String(input.name || '').trim().replace(/\s+/g, ' ');
  const status = input.status;
  const note = String(input.note || '').trim();

  if (!name || name.length > 60) return bad('Please enter your name (60 characters max).');
  if (status !== 'yes' && status !== 'no') return bad('Pick Yes or No.');
  if (note.length > 200) return bad('Note must be 200 characters or less.');

  try {
    const row = await submitRsvp({ name, status, note });
    await notify({ name: row.name, status: row.status, note: row.note, weekDate: row.week_date });
    return NextResponse.json({ ok: true, rsvps: await listRsvps(row.week_date) });
  } catch (e) {
    return bad(e.message || 'Something went wrong', 500);
  }
}

function bad(error, status = 400) {
  return NextResponse.json({ error }, { status });
}
