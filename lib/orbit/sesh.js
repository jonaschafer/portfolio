// Sunday sesh: a weekly 8am garage workout. Every Friday afternoon a push (api/orbit/sesh)
// links to /orbit/sesh, where these texts are ready to copy into Messages.
import { addDays, pdxDay, weekday } from './time'

export const SESH_TIME = '8am'
export const SESH_PEOPLE = ['Duncan', 'Mickey'] // individual texts; the dad group gets its own

// The coming Sunday in Portland (today, if it's Sunday).
export const nextSunday = (today = pdxDay()) => addDays(today, (7 - weekday(today)) % 7)

// "Dec 13"
export const shortDay = (day) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' })

export function seshTexts(today = pdxDay()) {
  const day = nextSunday(today)
  const date = shortDay(day)
  return {
    day,
    date,
    texts: [
      { to: 'Dad group', text: `Sunday sesh this week: ${date} at ${SESH_TIME}. Who's in?` },
      ...SESH_PEOPLE.map((name) => ({ to: name, text: `Hey ${name}, you in for the Sunday sesh? ${date}, ${SESH_TIME}.` })),
    ],
  }
}
