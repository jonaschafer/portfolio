import { HAS, ENGINES, BIKE_NOTE, STATIONS, STATION, HYROX, WARMUP_GENERAL, WARMUP_HIP, HIP_AFTER, FINISHERS, BENCHMARKS, BENCH_BY_MONTH, CLASS_WODS } from './data'
import INSPO from './inspo.json'
import { soloBoard } from './solo'

// Seeded so the same day and settings always deal the same board.
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const shuffle = (r, arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pickOne = (r, arr) => arr[Math.floor(r() * arr.length)]

export const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function sundayOf(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  d.setDate(d.getDate() - d.getDay() + (d.getDay() === 0 ? 0 : 7))
  return d
}
export const isFirstSunday = (d) => d.getDay() === 0 && d.getDate() <= 7
export const benchmarkFor = (d) => BENCHMARKS.find((b) => b.id === (BENCH_BY_MONTH[d.getMonth()] || 'half-a'))
export const BENCH = Object.fromEntries(BENCHMARKS.map((b) => [b.id, b]))

// "400m run", "20 KB swings", ":60 band ski pulls", "6/6 SL KB RDL"
function fmt(mv, amt = mv.amt) {
  if (mv.id === 'push' && !HAS.sled) return `${amt} rds wall drives + goblet squats`
  if (mv.unit === 'm') return `${amt}m ${mv.name}`
  if (mv.unit === 'side') return `${amt}/${amt} ${mv.name}`
  if (mv.unit === 'sec') return amt >= 60 ? `${Math.floor(amt / 60)}:${String(amt % 60).padStart(2, '0')} ${mv.name}` : `:${amt} ${mv.name}`
  if (mv.unit === 'rds') return `${amt} rds ${mv.name}`
  return `${amt} ${mv.name}`
}
// Board-friendly numbers: reps to 5s past 10, meters to 10s (25s past 100),
// time to :15s, per-side reps capped at 10.
const tidy = (v, unit) => {
  if (unit === 'm') return v > 100 ? Math.round(v / 25) * 25 : Math.max(10, Math.round(v / 10) * 10)
  if (unit === 'sec') return Math.max(15, Math.round(v / 15) * 15)
  if (unit === 'side') return Math.min(10, Math.max(3, Math.round(v)))
  return v > 10 ? Math.round(v / 5) * 5 : Math.max(1, Math.round(v))
}
const round5 = tidy
const dose = (mv, k, ran) => {
  let amt = mv.amt * k
  // Lunges and jumps stay full dose on Sundays, even after the morning run.
  if (mv.unit === 'rds') return Math.max(2, Math.round(amt))
  if (mv.id === 'push' || mv.id === 'pull') return Math.min(50, Math.max(12.5, Math.round(amt / 12.5) * 12.5))
  if (mv.full) amt = Math.min(amt, mv.full)
  return tidy(amt, mv.unit)
}
const line = (mv, amt, extra = '') => ({ text: fmt(mv, amt) + extra, cue: mv.cue + (mv.alt ? ` No rope? ${mv.alt}.` : '') })

// The engine between stations. Sundays run; weekdays (garage can't sit open)
// and runs that would fight over the one rower swap to row, slams or band ski.
function engine(r, { mode, ran }, k = 1, avoidRow = false) {
  if (mode === 'sunday') {
    const run = ENGINES.run
    const amt = ran ? Math.min(400, run.amt * k) : run.amt * k
    return { ...line(run, round5(amt, 'm')), cue: `${run.cue} ${BIKE_NOTE}` }
  }
  const opts = avoidRow ? [ENGINES.slam, ENGINES.bandski] : [ENGINES.row, ENGINES.row, ENGINES.slam, ENGINES.bandski]
  const mv = pickOne(r, opts)
  return line(mv, round5(mv.amt * k, mv.unit))
}

// Stations for a block: lean Hyrox, one rower piece max, no knee-heavy pile-up.
function pickStations(r, count, { ran }, used = new Set()) {
  const hy = shuffle(r, HYROX.filter((x) => !used.has(x.id)))
  const acc = shuffle(r, STATIONS.filter((x) => !x.hyrox && !used.has(x.id)))
  const out = []
  let knees = 0
  const take = (x) => {
    if (out.includes(x)) return false
    if (x.knee && knees >= 2) return false
    out.push(x)
    if (x.knee) knees++
    used.add(x.id)
    return true
  }
  // About two thirds race stations, the rest accessories.
  const nHy = Math.max(1, Math.round(count * 0.67))
  for (const x of hy) if (out.length < nHy) take(x)
  for (const x of acc) if (out.length < count) take(x)
  for (const x of hy) if (out.length < count) take(x)
  // Race order reads better on the board.
  return out.sort((a, b) => (a.hyrox || 9) - (b.hyrox || 9))
}

// ---- Formats ---------------------------------------------------------------
export const FORMATS = {
  rounds: { name: 'Compromised rounds', what: 'Rounds for time: an engine, then three or four stations, again and again. The race in miniature.' },
  chipper: { name: 'Hyrox chipper', what: 'An engine between every station, for time, done once. Bigger doses, closest to race day.' },
  sandwich: { name: 'Erg sandwich', what: 'Engine, station, engine, station. The engine never goes away, so neither does the heart rate.' },
  rotation: { name: 'Station rotation', what: 'Everyone on a different station for two minutes, then run (or row, bike, slam) and move down one. Block Rox in small.' },
  inspo: { name: 'From the saves', what: 'A WOD from the UpNote log or a Hyrox class, as written. Link to the post when there is one.' },
}
// Mix walks this cycle week to week; the first Sunday of the month is the benchmark.
const CYCLE = { sunday: ['rounds', 'rotation', 'chipper', 'sandwich'], weekday: ['rounds', 'sandwich', 'inspo', 'chipper'] }

function groupNote(fmtId, n, mode) {
  if (mode === 'weekday' || n === 1) return 'Solo. Write down your time and beat it next time.'
  if (fmtId === 'rotation') return `${n} people, ${n} stations: one each, everyone moves down one on the clock.`
  if (n >= 4) return 'Start everyone on a different station, then go in order and wrap around. Station taken? 10 burpees, then wait.'
  return 'Partners, you go / I go: one works the line, the other holds a plank or a farmers hold until they\'re done.'
}

function blockRounds(r, o, work) {
  const nSt = work >= 35 ? 4 : 3
  const st = pickStations(r, nSt, o)
  const perRound = 2.5 + nSt * 1.6
  const rounds = Math.max(2, Math.min(5, Math.round(work / perRound)))
  return {
    key: 'rounds',
    format: FORMATS.rounds.name,
    title: `${rounds} rds for time`,
    lines: [engine(r, o), ...st.map((x) => line(x, dose(x, 1, o.ran)))],
    what: FORMATS.rounds.what,
    group: groupNote('rounds', o.n, o.mode),
    mins: Math.round(rounds * perRound),
  }
}
function blockChipper(r, o, work) {
  const nSt = Math.max(3, Math.min(6, Math.round(work / 7)))
  const st = pickStations(r, nSt, o)
  const k = 2.2
  const lines = []
  st.forEach((x) => {
    lines.push(engine(r, o, o.mode === 'sunday' ? 2 : 1.5))
    lines.push(line(x, dose(x, k, o.ran)))
  })
  lines.push(engine(r, o, o.mode === 'sunday' ? 2 : 1.5))
  return { key: 'chipper', format: FORMATS.chipper.name, title: 'For time', lines, what: FORMATS.chipper.what, group: groupNote('chipper', o.n, o.mode), mins: work }
}
function blockSandwich(r, o, work) {
  const nSt = work >= 35 ? 4 : 3
  const st = pickStations(r, nSt, o)
  const lines = []
  // On Sundays with a crew the erg can't be everyone's, so alternate run and the stand-ins.
  st.forEach((x, i) => {
    lines.push(o.mode === 'sunday' && i % 2 ? engine(r, { ...o, mode: 'weekday' }, 1, o.n > 1) : engine(r, o))
    lines.push(line(x, dose(x, 1.5, o.ran)))
  })
  lines.push(engine(r, o))
  const rounds = work >= 40 ? 2 : 1
  return { key: 'sandwich', format: FORMATS.sandwich.name, title: rounds > 1 ? '2 rds for time' : 'For time', lines, what: FORMATS.sandwich.what, group: groupNote('sandwich', o.n, o.mode), mins: work }
}
function blockRotation(r, o, work) {
  const nSt = Math.max(4, Math.min(8, o.n))
  const st = pickStations(r, nSt, o)
  const per = 2
  const eng = engine(r, o, 1, true)
  const laps = Math.max(1, Math.min(2, Math.floor(work / (nSt * (per + 2.5)))))
  const lines = [
    { ...eng, text: `each move: ${eng.text}, then 2:00 at the next station` },
    ...st.map((x) => ({ text: `${x.id === 'push' && !HAS.sled ? 'wall drives + goblet squats' : x.name}, 2:00`, cue: x.cue })),
  ]
  return { key: 'rotation', format: FORMATS.rotation.name, title: `${nSt} stations, ${laps > 1 ? `${laps} laps` : 'one lap'}`, lines, what: FORMATS.rotation.what, group: groupNote('rotation', o.n, o.mode), mins: Math.round(laps * nSt * (per + 2.5)) }
}
// Every WOD in the saves: the UpNote log plus the Hyrox class ones.
export const SAVED_WODS = [
  ...INSPO.wods.map((x) => ({ ...x, source: x.logged ? `Logged ${x.logged}` : 'UpNote' })),
  ...CLASS_WODS,
]
// Live Instagram saves from /api/sesh/saves, added once the page loads them.
// A live save replaces the UpNote copy of the same post, keeping its "Logged" date.
export function addLiveSaves(list) {
  for (const w of list) {
    if (SAVED_WODS.some((x) => x.id === w.id)) continue
    const i = SAVED_WODS.findIndex((x) => x.url && x.url === w.url)
    if (i >= 0) {
      const [old] = SAVED_WODS.splice(i, 1)
      if (old.logged) Object.assign(w, { logged: old.logged, source: `${w.source} · logged ${old.logged}` })
    }
    SAVED_WODS.unshift(w)
  }
}
function blockInspo(r, o) {
  // Weekdays skip anything that needs a run outside.
  // Solo boards also skip partner WODs (you go / I go, athlete A/B, pairs).
  const partner = (x) => [x.title, ...x.lines].some((l) => /you go|i go|athlete [ab]|\bpairs?\b|people only/i.test(l))
  // Crew boards skip saves marked solo only (built for one person's gear).
  const pool = SAVED_WODS.filter(
    (x) =>
      (o.mode === 'sunday' || !x.lines.some((l) => /\brun\b/i.test(l) && !/row/i.test(l))) &&
      (o.n > 1 ? x.fit !== 'solo' : !partner(x)),
  )
  const wod = pickOne(r, pool)
  return {
    key: 'inspo',
    format: FORMATS.inspo.name,
    title: wod.title,
    lines: wod.lines.map((t) => ({ text: t })),
    url: wod.url || null,
    source: wod.source,
    what: FORMATS.inspo.what,
    group: groupNote('inspo', o.n, o.mode),
    mins: null,
  }
}
function blockBench(b) {
  return { key: 'bench', format: 'Benchmark', title: b.name, lines: b.lines.map((t) => ({ text: t })), what: `Score: ${b.score}. ${b.note}`, group: 'This month\'s benchmark. Write the score down.', mins: null }
}

function warmup(r, o) {
  const gen = [WARMUP_GENERAL[0], ...shuffle(r, WARMUP_GENERAL.slice(1)).slice(0, 2)]
  return {
    key: 'warm',
    format: 'Warmup',
    title: 'Warmup + right hip',
    lines: [...gen, ...WARMUP_HIP].map((x) => ({ text: `${x.dose} ${x.name}`, cue: x.cue })),
    what: 'Easy first, then the right hip add-ons from the Back to 40 plan: lift-offs, side walks, slow step-downs.',
    group: o.mode === 'sunday' ? 'Everyone together. One on the rower, the rest jog or bike.' : 'Solo, about 8 min.',
    mins: 8,
  }
}
function finisherBlock(r, o, mains) {
  const onBoard = mains.flatMap((b) => b.lines.map((l) => l.text.toLowerCase())).join(' ')
  const pool = FINISHERS.filter((f) => !(f.name === 'Wall ball practice' && /thruster|wall ball/.test(onBoard)) && !(f.name === '1000m row comp' && (o.mode === 'weekday' || o.n < 2)))
  // Crew default is the ab circuit (bells or DBs, everyone at once). 'random' deals any.
  const f = o.fin === 'random' ? pickOne(r, pool) : pool.find((x) => x.name === 'Ab circuit') || pickOne(r, pool)
  return { key: 'fin', format: 'Finisher', title: f.name, lines: f.lines.map((t) => ({ text: t })), what: 'Short and spicy, after the main work.', group: o.mode === 'weekday' || o.n === 1 ? 'Solo.' : f.group, mins: 6 }
}
function hipAfter(o) {
  return {
    key: 'hip',
    format: 'Cooldown',
    title: 'Right hip, after',
    lines: HIP_AFTER.map((x) => ({ text: `${x.dose} ${x.name}`, cue: x.cue })),
    what: 'From the Back to 40 plan. Sunday add-ons, after the sesh or slotted into the board.',
    group: o.ran ? 'Legs already ran today, so this matters more, not less.' : 'Five minutes, worth it.',
    mins: 5,
  }
}

export function formatFor(date, mode, choice) {
  if (choice !== 'mix') return choice
  const cyc = CYCLE[mode]
  const wk = Math.floor(date.getTime() / (7 * 864e5))
  return cyc[((wk % cyc.length) + cyc.length) % cyc.length]
}

export const isSolo = (mode, n) => mode === 'weekday' || n === 1

export function generate({ date, mode = 'sunday', n = 4, minutes = 45, format = 'mix', roll = 0, warm = true, finisher = true, ran = true }) {
  const o = { mode, n: mode === 'weekday' ? 1 : n, ran: mode === 'sunday' && ran, fin: finisher }
  const r = rng(`${isoDay(date)}|${mode}|${o.n}|${minutes}|${format}|${roll}|${o.ran}`)
  // Just me: a real solo board from the plan, right leg first.
  if (isSolo(mode, o.n)) {
    const inspo = format === 'inspo' ? blockInspo(r, { ...o, mode: 'weekday', n: 1 }) : null
    const b = soloBoard({ date, minutes, roll, warm, finisher: Boolean(finisher), r, inspo: inspo && { title: inspo.title, lines: inspo.lines.map((l) => l.text), url: inspo.url, source: inspo.source } })
    return { blocks: b.blocks, format: 'solo', day: b.day, total: b.total }
  }
  const fmtId = formatFor(date, mode, format)
  const bench = mode === 'sunday' && format === 'mix' && isFirstSunday(date) ? benchmarkFor(date) : null
  let work = minutes - (warm ? 8 : 0) - (finisher ? 6 : 0) - (mode === 'sunday' ? 5 : 0)
  work = Math.max(12, work)
  const main = bench
    ? blockBench(bench)
    : { rounds: blockRounds, chipper: blockChipper, sandwich: blockSandwich, rotation: blockRotation, inspo: blockInspo }[fmtId](r, o, work)
  const blocks = []
  if (warm) blocks.push(warmup(r, o))
  blocks.push({ ...main, label: 'A' })
  if (finisher) blocks.push(finisherBlock(r, o, [main]))
  if (mode === 'sunday') blocks.push(hipAfter(o))
  return { blocks, format: bench ? 'bench' : fmtId, bench, total: minutes }
}

export function boardText(date, mode, blocks) {
  const head = `${mode === 'sunday' ? 'SUNDAY SESH' : 'GARAGE'} ${date.getMonth() + 1}/${date.getDate()}`
  const body = blocks.map((b) => [`${b.label ? `${b.label}. ` : ''}${b.title}`.toUpperCase(), ...b.lines.map((l) => `  ${l.text}`)].join('\n'))
  return [head, ...body].join('\n\n')
}

export const daysTo = (iso, from = new Date()) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.ceil((new Date(y, m - 1, d) - new Date(from.getFullYear(), from.getMonth(), from.getDate())) / 864e5)
}
export { INSPO }
