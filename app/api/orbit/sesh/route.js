/**
 * Weekly cron (Friday afternoon, see vercel.json): push a reminder to Jon's phone
 * to ask who's in for Sunday sesh. The button opens /orbit/sesh with the texts ready.
 */
import { SITE, push } from '../../../../lib/orbit/logic'
import { seshTexts } from '../../../../lib/orbit/sesh'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { date, texts } = seshTexts()
  const url = `${SITE}/orbit/sesh`
  await push({
    title: `Sunday sesh ${date}: who's in?`,
    message: `Text the dad group, ${texts.slice(1).map((t) => t.to).join(' and ')}.\n\n${texts[0].text}`,
    click: url,
    actions: [{ action: 'view', label: 'Get the texts', url }],
  })
  return Response.json({ pushed: date })
}
