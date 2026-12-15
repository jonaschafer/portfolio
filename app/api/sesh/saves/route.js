import { listSaves } from '../../../../lib/sesh/ingest'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return Response.json(await listSaves())
  } catch (e) {
    console.error('[sesh] saves', e)
    return Response.json([])
  }
}
