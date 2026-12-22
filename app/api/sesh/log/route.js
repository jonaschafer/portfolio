import { listLog } from '../../../../lib/sesh/log'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return Response.json([])
  try {
    return Response.json(await listLog())
  } catch (e) {
    console.error('[sesh] log', e)
    return Response.json([])
  }
}
