import SeshTexts from '../../../components/SeshTexts'
import { seshTexts } from '../../../lib/orbit/sesh'

// Behind the /orbit password (middleware.js). The Friday push links here.
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Sunday sesh texts', robots: { index: false, follow: false } }

export default function SeshPage() {
  const { date, texts } = seshTexts()
  return <SeshTexts date={date} texts={texts} />
}
