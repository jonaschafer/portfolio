/**
 * The local insta-recipes review page pulls phone saves from here.
 * GET with header x-save-key: SESH_SAVE_KEY.
 */
import { listSaves } from '../../../../lib/recipes/ingest'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  if (!process.env.SESH_SAVE_KEY || request.headers.get('x-save-key') !== process.env.SESH_SAVE_KEY) {
    return Response.json({ error: 'Wrong key.' }, { status: 401 })
  }
  try {
    return Response.json(await listSaves())
  } catch (e) {
    console.error('[recipes] saves', e)
    return Response.json({ error: e.message }, { status: 500 })
  }
}
