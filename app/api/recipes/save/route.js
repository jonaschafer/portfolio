/**
 * Share-sheet endpoint for Instagram recipe saves. The "Save recipe" iOS
 * Shortcut posts { url, key } here; the reply's message is what it shows.
 * Same key as the wod shortcut. Env: SESH_SAVE_KEY plus lib/recipes/ingest.js vars.
 */
import { ingest } from '../../../../lib/recipes/ingest'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  if (!process.env.SESH_SAVE_KEY || body.key !== process.env.SESH_SAVE_KEY) {
    return Response.json({ ok: false, message: 'Wrong key.' }, { status: 401 })
  }
  try {
    return Response.json(await ingest(body.url, { quiet: Boolean(body.quiet) }))
  } catch (e) {
    console.error('[recipes] save', e)
    return Response.json({ ok: false, message: `Something broke: ${e.message}` }, { status: 500 })
  }
}
