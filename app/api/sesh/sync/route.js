/**
 * Backfill and safety net for the strength log. Strava doesn't send a webhook
 * when only the description changes, so the nightly cron (vercel.json) rereads
 * the last few days. `?days=45&notify=0` backfills quietly.
 *
 * Needs `Authorization: Bearer <CRON_SECRET>`, like /api/row/sync.
 */
import { listRowIds, fetchActivity, stravaConfigured, STRENGTH_TYPES } from '../../../../lib/row/strava'
import { logSession } from '../../../../lib/sesh/log'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!stravaConfigured()) return Response.json({ error: 'Strava not configured' }, { status: 503 })

  const q = new URL(request.url).searchParams
  const days = Math.min(120, Number(q.get('days')) || 3)
  const notify = q.get('notify') !== '0'
  const ids = await listRowIds(Math.floor(Date.now() / 1000 - days * 86400), STRENGTH_TYPES)
  const results = []
  // Oldest first, one at a time: each write-up is read against the board the
  // sessions before it produced.
  for (const id of ids.sort((a, b) => a - b)) {
    const r = await fetchActivity(id)
      .then((a) => (a ? logSession(a, { notify }) : { skipped: 'missing' }))
      .catch((e) => ({ error: e.message }))
    results.push({ id, ...r })
  }
  return Response.json({ ok: true, results })
}
