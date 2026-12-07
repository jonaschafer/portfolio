import { PUBLIC_URL } from './paths';

// Sends a push to the private ntfy topic. The topic only lives in a server env var.
export async function notify({ name, status, note, weekDate }) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  const yes = status === 'yes';
  try {
    await fetch('https://ntfy.sh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic,
        title: `${name}: ${yes ? 'YES' : 'No'} for ${weekDate}`,
        message: note ? `"${note}"` : yes ? 'Coming, no note' : 'Not coming, no note',
        tags: [yes ? 'muscle' : 'x'],
        click: `${PUBLIC_URL}/host`,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.error('ntfy failed', e?.message);
  }
}
