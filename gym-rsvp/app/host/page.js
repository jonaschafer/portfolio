import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, timingSafeEqual } from 'crypto';
import { listRsvps } from '@/lib/db';
import { currentWeekDate, formatWeekDate } from '@/lib/week';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Host · Sunday dad gym', robots: { index: false } };

const COOKIE = 'gym_host';
const token = (s) => createHash('sha256').update(`gym-host:${s}`).digest('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

function isAuthed() {
  const pass = process.env.HOST_PASSCODE;
  const c = cookies().get(COOKIE)?.value;
  return Boolean(pass && c && same(c, token(pass)));
}

async function login(formData) {
  'use server';
  const pass = process.env.HOST_PASSCODE;
  const tried = String(formData.get('passcode') || '').trim();
  if (pass && same(token(tried), token(pass))) {
    cookies().set(COOKIE, token(pass), {
      httpOnly: true, secure: true, sameSite: 'lax', path: '/host', maxAge: 60 * 60 * 24 * 180,
    });
    redirect('/host');
  }
  redirect('/host?wrong=1');
}

export default async function Host({ searchParams }) {
  if (!isAuthed()) {
    return (
      <>
        <p className="eyebrow">Host</p>
        <h1>Enter passcode</h1>
        <form className="card" action={login}>
          <div className="field">
            <label htmlFor="passcode">Passcode</label>
            <input id="passcode" name="passcode" type="password" autoFocus autoComplete="current-password" />
          </div>
          <button className="submit">Open</button>
          {searchParams?.wrong && <p className="msg err">That passcode didn't work.</p>}
        </form>
      </>
    );
  }

  const week = currentWeekDate();
  const rsvps = await listRsvps(week);
  const yes = rsvps.filter((r) => r.status === 'yes');
  const no = rsvps.filter((r) => r.status === 'no');
  const notes = rsvps.filter((r) => r.note);

  return (
    <>
      <p className="eyebrow">Host view</p>
      <h1>{formatWeekDate(week)}</h1>
      <div className="card">
        <p className="count">{yes.length}</p>
        <p style={{ margin: 0 }}>coming · {no.length} not coming · {rsvps.length} replies</p>
      </div>

      <h2>Notes ({notes.length})</h2>
      {notes.length === 0 ? <p className="empty">No notes yet.</p> : (
        <ul className="list">
          {notes.map((r) => (
            <li key={r.name.toLowerCase()}>
              <span className={`badge ${r.status}`}>{r.status.toUpperCase()}</span>
              <div><div className="who">{r.name}</div><div className="note">{r.note}</div></div>
            </li>
          ))}
        </ul>
      )}

      <h2>All replies</h2>
      {rsvps.length === 0 ? <p className="empty">No replies yet.</p> : (
        <ul className="list">
          {rsvps.map((r) => (
            <li key={r.name.toLowerCase()}>
              <span className={`badge ${r.status}`}>{r.status.toUpperCase()}</span>
              <div>
                <div className="who">{r.name}</div>
                {r.note && <div className="note">{r.note}</div>}
                <div className="hint" style={{ textAlign: 'left' }}>
                  {new Date(r.updated_at).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: '2-digit' })}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="hint" style={{ textAlign: 'left', marginTop: 20 }}><a href="/host">Refresh</a></p>
    </>
  );
}
