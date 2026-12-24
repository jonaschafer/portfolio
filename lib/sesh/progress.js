// Turns the workout log (Strava write-ups, see log.js) into the next dose for
// each move on the solo boards. Pure: same log and date, same answer.
//
// The rules, per move:
//   add a rep each time until the top of the range, then go up a weight
//   "easy" moves twice as fast or goes up a weight (ladders still need the full range), "hard" repeats the same dose
//   a sore right leg backs every leg move off a step
//   a weight with no reps holds until the reps show up in a write-up
// A board only sees sessions from before its own date.

const DBS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
const KBS = [20, 35, 44]
const BAR = Array.from({ length: 20 }, (_, i) => 65 + i * 10)

// lo/hi: rep (or second) range. load: where it starts. each: "s" for a pair.
const m = (lo, hi, extra = {}) => ({ lo, hi, sets: 3, unit: '', ...extra })
const side = ' per side'
export const SPECS = {
  sidewalk: m(15, 20, { unit: ' steps each way', leg: true, band: true }),
  monster: m(10, 15, { unit: ' steps each way', leg: true, band: true }),
  abduction: m(12, 20, { unit: side, leg: true }),
  sidelift: m(8, 12, { unit: side, leg: true }),
  stepdown: m(8, 12, { unit: `${side}, slow`, loads: DBS, load: 35, leg: true }),
  slrdl: m(8, 12, { unit: side, loads: KBS, load: 44, leg: true }),
  stepup: m(6, 10, { unit: side, loads: KBS, load: 0, leg: true }),
  slbridge: m(12, 15, { unit: side, loads: KBS, load: 20, leg: true }),
  lmslrdl: m(8, 12, { unit: side, leg: true }),
  'copen-short': m(20, 30, { unit: side, sec: true, leg: true, next: 'copen-long' }),
  'copen-long': m(15, 25, { unit: side, sec: true, leg: true, prev: 'copen-short' }),
  trapdl: m(8, 10, { loads: BAR, load: 115, leg: true, heavy: true }),
  kbrdl: m(10, 12, { loads: KBS, load: 35, each: 's', leg: true, heavy: true }),
  gladdl: m(5, 8, { unit: side, loads: KBS, load: 44, leg: true, heavy: true }),
  goblet: m(8, 12, { loads: KBS, load: 44, leg: true, heavy: true }),
  lmhack: m(8, 12, { leg: true, heavy: true }),
  'lowpull-near': m(5, 10, { next: 'lowpull-far' }),
  'lowpull-far': m(5, 10, { next: 'lowpull-up', prev: 'lowpull-near' }),
  'lowpull-up': m(5, 10, { next: 'negatives', prev: 'lowpull-far' }),
  negatives: m(3, 5, { sets: 4, next: 'pullup', prev: 'lowpull-up' }),
  pullup: m(2, 8, { sets: 4, prev: 'negatives' }),
  csrow: m(10, 12, { loads: DBS, load: 20, each: 's' }),
  sarow: m(8, 12, { unit: side, loads: DBS, load: 25 }),
  lmrow: m(10, 12),
  ringrow: m(10, 15),
  incline: m(8, 12, { loads: DBS, load: 25, each: 's' }),
  arnold: m(10, 12, { loads: DBS, load: 15, each: 's' }),
  lmpress: m(8, 12, { unit: side }),
  yraise: m(12, 15, { loads: DBS, load: 5, each: 's' }),
  traise: m(12, 15, { loads: DBS, load: 5, each: 's' }),
  facepull: m(15, 20, { band: true }),
  pullapart: m(20, 25, { band: true }),
  wraise: m(10, 15),
  hammer: m(8, 12, { loads: DBS, load: 20, each: 's' }),
  curl: m(8, 12, { loads: DBS, load: 20, each: 's' }),
  kbcurl: m(8, 12, { loads: KBS, load: 20 }),
  ohtri: m(8, 12, { loads: DBS, load: 25 }),
  skull: m(8, 12, { loads: DBS, load: 15, each: 's' }),
  cgpush: m(8, 12),
  flatpress: m(8, 12, { loads: DBS, load: 35, each: 's' }),
  fly: m(10, 12, { loads: DBS, load: 15, each: 's' }),
  kneeraise: m(8, 12),
  hollow: m(20, 30, { sec: true }),
}

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const back = (date, days) => iso(new Date(date.getFullYear(), date.getMonth(), date.getDate() - days))
const fmtDay = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`

// The plan's last block (weeks 13 to 16): same weights, the running gets the recovery.
const holdHeavy = (d) => d >= '2027-01-18' && d <= '2027-02-14'

// Sessions a board on this date can see, newest first.
export const visible = (log, date, days = 42) =>
  (log || [])
    .filter((s) => s.date < iso(date) && s.date >= back(date, days))
    .sort((a, b) => (a.date < b.date ? 1 : -1))

function dose(spec, amount, load, extra = '') {
  const n = spec.sec ? `:${String(amount).padStart(2, '0')}` : amount
  return `${spec.sets} × ${n}${spec.unit}${load ? ` @ ${load}${spec.each || ''}` : ''}${extra}`
}

function nextFor(id, hits, day) {
  const spec = SPECS[id]
  const last = hits[0]
  const stuck = last.sore || last.feel === 'hard'
  // Heaviest recent weight counts, unless the last one was rough.
  const base = stuck ? last : hits.reduce((a, h) => ((h.load || 0) > (a.load || 0) ? h : a), last)
  const load = spec.loads ? base.load ?? hits.find((h) => h.load)?.load ?? spec.load : base.load || 0
  const raw = spec.sec ? base.seconds : base.reps
  const was = `${fmtDay(base.date)}: ${raw ? `${spec.sec ? ':' : ''}${raw}` : 'no reps logged'}${base.load ? ` @ ${base.load}` : ''}`
  const up = spec.loads?.find((l) => l >= load + 3)
  const down = spec.loads?.filter((l) => l < load).pop()
  const at = (amount, l, move, extra) => ({ id, dose: dose(spec, amount, l, extra), move, was })

  if (last.sore) {
    if (down) return at(spec.lo, down, 'down')
    if (spec.prev) return { ...at(spec.lo, 0, 'down'), id: spec.prev, dose: dose(SPECS[spec.prev], SPECS[spec.prev].lo, 0) }
    return at(spec.lo, load, 'down')
  }
  const now = raw ? Math.min(spec.hi, raw) : spec.lo
  if (last.feel === 'hard') return at(now, load, 'hold')
  if (spec.heavy && holdHeavy(day)) return at(now, load, 'hold')
  const easy = base.feel === 'easy'
  if (!raw && !easy) return at(spec.lo, load, 'hold')

  if ((raw || 0) >= spec.hi || easy) {
    if (spec.next && (raw || 0) >= spec.hi) return { ...at(0, 0, 'up'), id: spec.next, dose: dose(SPECS[spec.next], SPECS[spec.next].lo, 0) }
    if (up) return at(spec.lo, up, 'up')
    if (spec.band && (raw || 0) >= spec.hi) return at(spec.lo, 0, 'up', ' (next band up)')
    if ((raw || 0) >= spec.hi) return at(spec.hi, load, 'hold', spec.sec ? '' : ' (3 sec down)')
  }
  return at(Math.min(spec.hi, now + (spec.sec ? 5 : 1) * (easy ? 2 : 1)), load, 'up')
}

// { moveId: { id, dose, move: up|hold|down, was } } for every move in the log.
// id can differ from the key: a finished step on a ladder points at the next one.
export function progress(log, date) {
  const hits = {}
  for (const s of visible(log, date)) {
    for (const e of s.moves || []) {
      const spec = SPECS[e.id]
      if (!spec) continue
      ;(hits[e.id] ||= []).push({ ...e, date: s.date, feel: e.feel || s.feel || '', sore: Boolean(s.sore && spec.leg) })
    }
  }
  return Object.fromEntries(Object.entries(hits).map(([id, h]) => [id, nextFor(id, h, iso(date))]))
}

// Where I am on a ladder (Copenhagens, pull-ups): the newest logged rung,
// moved up or down if it earned it. Falls back to the given starting rung.
export function rung(log, date, ids, start) {
  const s = visible(log, date).find((x) => (x.moves || []).some((e) => ids.includes(e.id)))
  if (!s) return { id: start }
  const top = s.moves.filter((e) => ids.includes(e.id)).sort((a, b) => ids.indexOf(b.id) - ids.indexOf(a.id))[0]
  return progress(log, date)[top.id]
}

// Stick with last week's move so there's something to build on, up to four
// weeks running, then let the board deal a new one.
export function keeps(log, date, id) {
  const same = visible(log, date, 28).filter((s) => new Date(`${s.date}T12:00`).getDay() === date.getDay() && (s.moves || []).some((e) => e.id === id))
  return same.length > 0 && same.length < 4 && same[0].date >= back(date, 14)
}
