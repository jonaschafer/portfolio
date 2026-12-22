// Instagram WOD saves for /sunday-sesh. A shared reel link comes in, Apify
// pulls the caption and thumbnail, Claude turns the caption into a WOD (or
// says there isn't one), and the result lands in sesh_saves.
// Env: APIFY_TOKEN, ANTHROPIC_API_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_URL.
import Anthropic from '@anthropic-ai/sdk'

export const MODEL = 'claude-opus-5-5'
const base = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
const svc = () => process.env.SUPABASE_SERVICE_ROLE_KEY

export async function rest(path, { method = 'GET', body, prefer, write = method !== 'GET' } = {}) {
  const k = write ? svc() : svc() || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const res = await fetch(`${base()}/rest/v1/${path}`, {
    method,
    headers: { apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Supabase ${method} ${path.split('?')[0]} ${res.status}: ${await res.text()}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// instagram.com/reel/<code>/ with tracking and usernames stripped.
export function canonical(raw) {
  const m = String(raw || '').match(/instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/)
  if (!m) return null
  const kind = m[1] === 'p' ? 'p' : 'reel'
  return { url: `https://www.instagram.com/${kind}/${m[2]}/`, shortcode: m[2] }
}

async function fetchPost(url) {
  const res = await fetch(
    `https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items?token=${process.env.APIFY_TOKEN}&timeout=90`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ directUrls: [url], resultsType: 'posts', resultsLimit: 1 }),
      signal: AbortSignal.timeout(100000),
    },
  )
  if (!res.ok) throw new Error(`Apify ${res.status}`)
  const p = (await res.json())[0]
  if (!p || p.error) return null
  return { caption: p.caption || '', author: p.ownerUsername || null, image: p.displayUrl || null }
}

async function storeThumb(shortcode, image) {
  if (!image) return null
  try {
    const img = await fetch(image, { signal: AbortSignal.timeout(15000) })
    if (!img.ok) return null
    const path = `${shortcode}.jpg`
    const up = await fetch(`${base()}/storage/v1/object/sesh-thumbs/${path}`, {
      method: 'POST',
      headers: { apikey: svc(), Authorization: `Bearer ${svc()}`, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' },
      body: Buffer.from(await img.arrayBuffer()),
    })
    if (!up.ok) return null
    return `${base()}/storage/v1/object/public/sesh-thumbs/${path}`
  } catch {
    return null
  }
}

// Labels the page filters by. Body parts track the right-leg plan.
export const TAGS = ['glute', 'adductor', 'hip flexor', 'hamstring', 'core', 'grip', 'upper', 'legs', 'hyrox', 'engine', 'strength', 'run', 'row', 'kettlebell', 'dumbbell', 'bodyweight', 'band', 'partner']

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['has_workout', 'title', 'format', 'lines', 'moves', 'tags', 'fit', 'focus'],
  properties: {
    has_workout: { type: 'boolean', description: 'True only if the caption spells out a workout someone could do: moves plus reps, time, rounds or distance.' },
    title: { type: 'string', description: 'Short sentence-case name, 2 to 6 words. Empty if no workout.' },
    format: { type: 'string', description: 'e.g. "5 rounds", "AMRAP 20", "EMOM 12", "For time", "Partner". Empty if unclear.' },
    lines: { type: 'array', items: { type: 'string' }, description: 'The workout as board lines, one per line, in order: rounds/rest header first, then each move with reps or distance and weight. Plain, short, no emoji.' },
    moves: { type: 'array', items: { type: 'string' }, description: 'Distinct move names, lowercase.' },
    focus: {
      type: 'string',
      enum: ['leg', 'engine', 'core', 'upper', 'full'],
      description:
        'What it mostly trains, one pick. leg: glute, hip, adductor, hamstring or single-leg work (the kind that protects a runner\'s hip). engine: conditioning, intervals, runs, rows, Hyrox-style. core: mostly abs and trunk. upper: mostly arms, chest, back, shoulders. full: full body strength.',
    },
    fit: {
      type: 'string',
      enum: ['crew', 'solo'],
      description:
        'crew: 5 to 8 guys could run it on one garage of gear without everyone needing their own matching implement: as stations they rotate through, bodyweight, a band, or pieces where one shared tool per station is enough. solo: each person needs their own bell, DB pair or bar at a working weight for the whole piece (KB complexes, single-bell EMOMs or flows, barbell or landmine sequences), or it is a progression only one person would follow. The crew owns 6 kettlebells of 3 different weights, so a workout where 5+ people each hold a bell the whole time is solo. When unsure, solo.',
    },
    tags: { type: 'array', items: { type: 'string', enum: TAGS }, description: 'Up to 5. Add a body-part tag (glute, adductor, hip flexor, hamstring) when a real share of the workout targets it.' },
  },
}

async function extract(caption) {
  const client = new Anthropic()
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [
      {
        role: 'user',
        content: `This is the caption of an Instagram fitness post Jon saved for his garage workouts. Pull out the workout if the caption has one. Ignore calls to comment, follow or buy. If the moves are only in the video and the caption doesn't list them, has_workout is false. Never use em dashes.\n\nThe garage, for judging fit: kettlebells 2×44, 2×35, 2×20 lb; adjustable DBs 5 to 55 plus a pair of 10s; one barbell and rack, a trap bar, a landmine, a bench, a rower, a box, a 20 lb slam ball, a Bosu, two sandbags (52 and 20 lb), 4 bands. No sled, wall ball or SkiErg.\n\nCaption:\n${caption}`,
      },
    ],
  })
  return JSON.parse(res.content.find((b) => b.type === 'text').text)
}

export async function push(title, message, click) {
  const topic = process.env.ROW_NTFY_TOPIC
  if (!topic) return
  await fetch('https://ntfy.sh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, title, message, tags: ['muscle'], click }),
  }).catch(() => {})
}

// Returns { ok, saved, message } for the Shortcut to show.
// quiet: no ntfy push (backfills). retag: an existing save gets fresh tags
// from its stored caption, without another Apify run.
export async function ingest(raw, { quiet = false, retag = false } = {}) {
  const c = canonical(raw)
  if (!c) return { ok: false, message: "That doesn't look like an Instagram post link." }
  const notify = quiet ? async () => {} : push

  const existing = await rest(`sesh_saves?url=eq.${encodeURIComponent(c.url)}&select=wod,status,caption`)
  const had = existing?.[0]
  if (had?.status === 'saved') {
    if (retag && had.caption) {
      const { tags, fit, focus } = await extract(had.caption)
      await rest(`sesh_saves?url=eq.${encodeURIComponent(c.url)}`, { method: 'PATCH', prefer: 'return=minimal', body: { wod: { ...had.wod, tags, fit, focus } } })
      return { ok: true, saved: true, message: `Retagged: ${had.wod.title} (${focus}, ${fit}; ${tags.join(', ')})` }
    }
    return { ok: true, saved: true, message: `Already saved: ${had.wod.title}` }
  }
  if (had?.status === 'nowod' && quiet) return { ok: true, saved: false, message: 'Already checked, no WOD.' }

  const post = await fetchPost(c.url)
  if (!post) return { ok: false, message: "Couldn't load that post. It might be private or deleted." }

  const wod = post.caption.trim() ? await extract(post.caption) : { has_workout: false }
  const page = `https://www.jonschafer.com/sunday-sesh/saves?save=${c.shortcode}`

  if (!wod.has_workout) {
    await rest('sesh_saves?on_conflict=url', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: { url: c.url, shortcode: c.shortcode, author: post.author, caption: post.caption, wod: null, status: 'nowod' },
    })
    const message = post.caption.trim() ? 'Bummer, the workout isn\'t in the caption.' : 'Bummer, that post has no caption.'
    await notify('No WOD in that one', message, c.url)
    return { ok: true, saved: false, message }
  }

  const { has_workout, ...clean } = wod
  const thumb = await storeThumb(c.shortcode, post.image)
  await rest('sesh_saves?on_conflict=url', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { url: c.url, shortcode: c.shortcode, author: post.author, thumb, caption: post.caption, wod: clean, status: 'saved' },
  })
  const message = `${clean.title}${clean.format ? `, ${clean.format}` : ''}\n${clean.lines.join('\n')}`
  await notify('WOD saved 💪', message, page)
  return { ok: true, saved: true, message: `Saved: ${message}`, tags: clean.tags }
}

// The page's list: saves with a workout, newest first.
export const listSaves = () =>
  rest('sesh_saves?status=eq.saved&select=id,url,author,thumb,wod,done_at,created_at&order=created_at.desc')

// A Strava strength session came in: mark the save it matches as done.
export async function matchDone(activity) {
  const open = await rest('sesh_saves?status=eq.saved&done_at=is.null&select=id,wod')
  if (!open?.length || !(activity.name || activity.description)) return null
  const client = new Anthropic()
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 1000,
    output_config: {
      format: {
        type: 'json_schema',
        schema: { type: 'object', additionalProperties: false, required: ['id'], properties: { id: { type: 'string', description: 'The matching save id, or empty string.' } } },
      },
    },
    messages: [
      {
        role: 'user',
        content: `Jon logged this strength session on Strava. Did he do one of his saved WODs? Only match if the session clearly follows that workout (same moves and structure). Otherwise return an empty id.\n\nSession: ${activity.name}\n${activity.description || ''}\n\nSaves:\n${open.map((s) => `${s.id}: ${s.wod.title}: ${s.wod.lines.join('; ')}`).join('\n')}`,
      },
    ],
  })
  const { id } = JSON.parse(res.content.find((b) => b.type === 'text').text)
  const hit = open.find((s) => s.id === id)
  if (!hit) return null
  await rest(`sesh_saves?id=eq.${hit.id}`, { method: 'PATCH', prefer: 'return=minimal', body: { done_at: new Date().toISOString(), done_activity: activity.id } })
  await push('Save done ✅', `${hit.wod.title}, from ${activity.name}`, 'https://www.jonschafer.com/sunday-sesh/saves')
  return hit.id
}
