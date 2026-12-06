import { listRsvps } from '@/lib/db';
import { currentWeekDate, formatWeekDate } from '@/lib/week';
import RsvpForm from './RsvpForm';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const week = currentWeekDate();
  let rsvps = [];
  try { rsvps = await listRsvps(week); } catch {}
  return (
    <>
      <p className="eyebrow">Sunday morning dad gym</p>
      <h1>{formatWeekDate(week)}</h1>
      <RsvpForm initialWeek={week} initialRsvps={rsvps} />
    </>
  );
}
