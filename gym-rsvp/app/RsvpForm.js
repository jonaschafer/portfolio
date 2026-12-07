'use client';
import { useEffect, useState } from 'react';
import { BASE } from '@/lib/paths';

export default function RsvpForm({ initialWeek, initialRsvps }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState(null);
  const [note, setNote] = useState('');
  const [rsvps, setRsvps] = useState(initialRsvps);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('gym-name');
    if (saved) setName(saved);
  }, []);

  // Keep the list fresh while the page is open.
  useEffect(() => {
    const refresh = async () => {
      try {
        const r = await fetch(`${BASE}/api/rsvp`, { cache: 'no-store' });
        const d = await r.json();
        if (d.week !== initialWeek) return window.location.reload(); // new week rolled over
        if (d.rsvps) setRsvps(d.rsvps);
      } catch {}
    };
    const id = setInterval(refresh, 15000);
    const onFocus = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onFocus);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onFocus); };
  }, [initialWeek]);

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setMsg({ err: true, text: 'Add your name first.' });
    if (!status) return setMsg({ err: true, text: 'Tap Yes or No.' });
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(`${BASE}/api/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, status, note }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      localStorage.setItem('gym-name', name.trim());
      setRsvps(d.rsvps);
      setMsg({ text: status === 'yes' ? 'Got it. See you Sunday!' : 'Got it. Maybe next week.' });
    } catch (err) {
      setMsg({ err: true, text: err.message || 'Something went wrong. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  const yesCount = rsvps.filter((r) => r.status === 'yes').length;

  return (
    <>
      <form className="card" onSubmit={submit}>
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" type="text" autoComplete="given-name" maxLength={60}
            value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" />
        </div>
        <div className="choices">
          <button type="button" className={`choice yes ${status === 'yes' ? 'on' : ''}`}
            aria-pressed={status === 'yes'} onClick={() => setStatus('yes')}>Yes</button>
          <button type="button" className={`choice no ${status === 'no' ? 'on' : ''}`}
            aria-pressed={status === 'no'} onClick={() => setStatus('no')}>No</button>
        </div>
        <div className="field">
          <label htmlFor="note">Note (optional)</label>
          <textarea id="note" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. coming, but no squats" />
          <div className="hint">{note.length}/200</div>
        </div>
        <button className="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my reply'}</button>
        {msg && <p className={`msg ${msg.err ? 'err' : 'ok'}`} role="status">{msg.text}</p>}
        <p className="hint" style={{ textAlign: 'left' }}>Changed your mind? Send again with the same name.</p>
      </form>

      <h2>Who's replied ({yesCount} coming)</h2>
      {rsvps.length === 0 ? (
        <p className="empty">No replies yet. Be the first.</p>
      ) : (
        <ul className="list">
          {rsvps.map((r) => (
            <li key={r.name.toLowerCase()}>
              <span className={`badge ${r.status}`}>{r.status === 'yes' ? 'YES' : 'NO'}</span>
              <div>
                <div className="who">{r.name}</div>
                {r.note && <div className="note">{r.note}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
