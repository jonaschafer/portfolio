// Instagram recipe saves. A shared reel link comes in from the iOS Shortcut,
// Apify pulls the caption and thumbnail, Claude turns the caption into a
// recipe (or a "watch the video" stub), and the result lands in recipe_saves.
// The local review page in ai-builds/insta-recipes pulls them for Mela.
// Env: APIFY_TOKEN, ANTHROPIC_API_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_URL.
import Anthropic from '@anthropic-ai/sdk'
import { canonical } from '../sesh/ingest'

const MODEL = 'claude-opus-5-5'
const base = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
const svc = () => process.env.SUPABASE_SERVICE_ROLE_KEY

async function rest(path, { method = 'GET', body, prefer } = {}) {
  const res = await fetch(`${base()}/rest/v1/${path}`, {
    method,
    headers: { apikey: svc(), Authorization: `Bearer ${svc()}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Supabase ${method} ${path.split('?')[0]} ${res.status}: ${await res.text()}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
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
    const up = await fetch(`${base()}/storage/v1/object/recipe-thumbs/${path}`, {
      method: 'POST',
      headers: { apikey: svc(), Authorization: `Bearer ${svc()}`, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' },
      body: Buffer.from(await img.arrayBuffer()),
    })
    if (!up.ok) return null
    return `${base()}/storage/v1/object/public/recipe-thumbs/${path}`
  } catch {
    return null
  }
}

// Same tag set the bulk import used, so filters line up on the review page.
export const TAGS = ['weeknight', 'weekend project', 'kid friendly', 'breakfast', 'lunch', 'dessert', 'baking', 'bread', 'drinks', 'snack', 'side', 'vegetarian', 'soup', 'pasta', 'salad', 'grill', 'camping', 'make ahead', 'sauce']

const str = (description) => ({ type: 'string', description })
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['kind', 'title', 'description', 'yield', 'prepTime', 'cookTime', 'totalTime', 'ingredients', 'instructions', 'notes', 'tags'],
  properties: {
    kind: {
      type: 'string',
      enum: ['recipe', 'stub', 'place', 'not_food'],
      description:
        'recipe: the caption lists the ingredients (amounts help but are not required). stub: a dish, but the recipe is only in the video, a link, or behind "comment X". place: a restaurant or food spot. not_food: anything else.',
    },
    title: str('Short sentence-case dish name, 2 to 7 words. No emoji, no "the best".'),
    description: str('One or two plain sentences on what it is. Empty if nothing useful to say.'),
    yield: str('e.g. "Serves 4", "12 cookies". Empty if not stated.'),
    prepTime: str('e.g. "15 min". Empty if not stated.'),
    cookTime: str('Empty if not stated.'),
    totalTime: str('Empty if not stated.'),
    ingredients: {
      type: 'array',
      items: { type: 'string' },
      description: 'One ingredient per line with its amount, as written (fix obvious typos like "tap" for tsp). Section headers as "# For the sauce". Empty for stubs.',
    },
    instructions: { type: 'array', items: { type: 'string' }, description: 'Steps in order, one per line, no numbers. Empty if the caption has no method.' },
    notes: str('Tips or swaps from the caption worth keeping. Empty if none.'),
    tags: { type: 'array', items: { type: 'string', enum: TAGS }, description: 'Up to 4 that clearly fit.' },
  },
}

async function extract(caption) {
  const client = new Anthropic()
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 6000,
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [
      {
        role: 'user',
        content: `This is the caption of an Instagram food post Jon saved to cook later. Pull out the recipe for his recipe app (Mela). Keep amounts and wording faithful; don't invent ingredients or steps that aren't in the caption. Translate to English if needed. Ignore calls to comment, follow, shop or DM. Never use em dashes.\n\nCaption:\n${caption}`,
      },
    ],
  })
  if (res.stop_reason === 'refusal') throw new Error('Claude declined that caption')
  return JSON.parse(res.content.find((b) => b.type === 'text').text)
}

async function push(title, message, click) {
  const topic = process.env.ROW_NTFY_TOPIC
  if (!topic) return
  await fetch('https://ntfy.sh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, title, message, tags: ['cook'], click }),
  }).catch(() => {})
}

// A Mela .melarecipe (plain JSON), same mapping as the local review page's server.py.
export async function melaRecipe(row) {
  const r = row.recipe || {}
  const by = row.author ? `Saved from @${row.author} on Instagram.` : 'Saved from Instagram.'
  const watch = row.kind === 'recipe' ? '' : "The recipe isn't in the caption. Tap the link to watch the video."
  let images = []
  if (row.thumb) {
    const img = await fetch(row.thumb, { signal: AbortSignal.timeout(15000) }).catch(() => null)
    if (img?.ok) images = [Buffer.from(await img.arrayBuffer()).toString('base64')]
  }
  return {
    id: row.url.split('://')[1].replace(/\/$/, ''),
    title: r.title || 'Instagram recipe',
    text: [r.description, watch, by].filter(Boolean).join('\n\n'),
    link: row.url,
    images,
    ingredients: (r.ingredients || []).join('\n'),
    instructions: (r.instructions || []).join('\n'),
    notes: r.notes || '',
    yield: r.yield || '',
    prepTime: r.prepTime || '',
    cookTime: r.cookTime || '',
    totalTime: r.totalTime || '',
    nutrition: '',
    // Tags ride along as categories (Mela has no separate tags), capitalized like the review page does.
    categories: [row.kind === 'recipe' ? 'Insta' : 'Insta: watch', ...(r.tags || []).map((t) => t[0].toUpperCase() + t.slice(1))],
    favorite: false,
    wantToCook: false,
    date: Date.now() / 1000 - 978307200, // Mela counts seconds from 2001-01-01
  }
}

// mela: the save gets marked as handed to Mela on the phone, and the row comes back for melaRecipe().
// Returns { ok, saved, message, row } for the Shortcut / route.
export async function ingest(raw, { quiet = false, mela = false } = {}) {
  const c = canonical(raw)
  if (!c) return { ok: false, message: "That doesn't look like an Instagram post link." }
  const markMela = () =>
    mela ? rest(`recipe_saves?url=eq.${encodeURIComponent(c.url)}`, { method: 'PATCH', prefer: 'return=minimal', body: { mela_at: new Date().toISOString() } }) : null

  const had = (await rest(`recipe_saves?url=eq.${encodeURIComponent(c.url)}&select=url,author,thumb,kind,recipe`))?.[0]
  if (had) {
    await markMela()
    return { ok: true, saved: true, kind: had.kind, row: had, message: `Already saved: ${had.recipe?.title || 'that one'}` }
  }

  const post = await fetchPost(c.url)
  if (!post) return { ok: false, message: "Couldn't load that post. It might be private or deleted." }

  const recipe = post.caption.trim()
    ? await extract(post.caption)
    : { kind: 'stub', title: post.author ? `Reel from @${post.author}` : 'Instagram reel', description: '', yield: '', prepTime: '', cookTime: '', totalTime: '', ingredients: [], instructions: [], notes: '', tags: [] }
  const { kind, ...clean } = recipe
  const thumb = kind === 'not_food' ? null : await storeThumb(c.shortcode, post.image)
  await rest('recipe_saves?on_conflict=url', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { url: c.url, shortcode: c.shortcode, author: post.author, thumb, caption: post.caption, kind, recipe: clean },
  })

  const message =
    kind === 'recipe'
      ? `${clean.title}: ${clean.ingredients.filter((i) => !i.startsWith('# ')).length} ingredients, ${clean.instructions.length} steps.`
      : kind === 'stub'
        ? `${clean.title}. Recipe's in the video, saved as a watch.`
        : kind === 'place'
          ? `${clean.title}. Looks like a spot, not a recipe. Saved anyway.`
          : "Saved, but that one doesn't look like food."
  await markMela()
  if (!quiet && !mela) await push(kind === 'recipe' ? 'Recipe saved 🍳' : 'Saved 🍳', message, c.url)
  return { ok: true, saved: true, kind, row: { url: c.url, author: post.author, thumb, kind, recipe: clean }, message: `Saved: ${message}` }
}

// For the local review page: everything, newest first.
export const listSaves = () => rest('recipe_saves?select=shortcode,url,author,thumb,caption,kind,recipe,created_at,mela_at&order=created_at.desc')
