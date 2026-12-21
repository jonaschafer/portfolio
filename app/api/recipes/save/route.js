/**
 * Share-sheet endpoint for Instagram recipe saves. The "Save recipe" iOS
 * Shortcut posts { url, key, mela: true } here and gets a .melarecipe file
 * back to hand to Mela. Without mela it replies with JSON whose message the
 * Shortcut shows. Same key as the wod shortcut.
 * Env: SESH_SAVE_KEY plus lib/recipes/ingest.js vars.
 */
import { ingest, melaRecipe } from '../../../../lib/recipes/ingest'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  if (!process.env.SESH_SAVE_KEY || body.key !== process.env.SESH_SAVE_KEY) {
    return Response.json({ ok: false, message: 'Wrong key.' }, { status: 401 })
  }
  try {
    const mela = Boolean(body.mela)
    const { row, ...res } = await ingest(body.url, { quiet: Boolean(body.quiet), mela })
    if (!mela || !row) return Response.json(res, { status: res.ok ? 200 : 422 })
    const recipe = await melaRecipe(row)
    const name = (recipe.title.replace(/[^\w\- ]/g, '').trim() || 'Instagram recipe').slice(0, 80)
    return new Response(JSON.stringify(recipe), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${name}.melarecipe"`,
      },
    })
  } catch (e) {
    console.error('[recipes] save', e)
    return Response.json({ ok: false, message: `Something broke: ${e.message}` }, { status: 500 })
  }
}
