// Turns Jon's UpNote "WOD" note (exported as Markdown) into lib/sesh/inspo.json
// for /sunday-sesh: saved Instagram moves, link-only saves, and every WOD
// written out in the log.
//
//   node scripts/sesh-inspo.mjs ~/Desktop/UpNote_2026-12-06_17-51-08
//
// Pass the export folder or the .md file. Planning sections (Deets, Qs,
// Notes, People) and anything naming the crew stay out: the page is public.
import fs from 'node:fs'
import path from 'node:path'

const arg = process.argv[2]
if (!arg) {
  console.error('usage: node scripts/sesh-inspo.mjs <export folder or .md>')
  process.exit(1)
}
const file = fs.statSync(arg).isDirectory()
  ? path.join(arg, fs.readdirSync(arg).find((f) => f.endsWith('.md')))
  : arg
const raw = fs.readFileSync(file, 'utf8')

const CREW = /\b(andrew|chris|joel|nick|trenton|thomas|duncan|tom|me = |and i\b)/i
const PRIVATE_SECTIONS = new Set(['deets', 'qs', 'notes', 'people', 'hyrox', 'insta accounts'])
const LINK = /\[([^\]]*)\]\((https?:[^)]+)\)/g

const cleanUrl = (u) => {
  try {
    const x = new URL(u)
    if (x.hostname.includes('instagram.com')) return `https://www.instagram.com${x.pathname}`
    return null // Amazon, Footpath, etc. stay out
  } catch {
    return null
  }
}
const firstLink = (s) => {
  for (const m of s.matchAll(LINK)) {
    const u = cleanUrl(m[2])
    if (u) return u
  }
  const bare = s.match(/https?:\/\/www\.instagram\.com\/[^\s)\]]+/)
  return bare ? cleanUrl(bare[0]) : null
}
const text = (s) =>
  s
    .trim()
    .replace(LINK, '$1')
    .replace(/<br>/g, '')
    .replace(/\\`?/g, '')
    .replace(/[*_]+/g, '')
    .replace(/^[-•]\s+/, '')
    .replace(/^\d+\.\s+/, '')
    .replace(/^—\s*$/, '')
    .replace(/\s+-\s+need .*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()

const lines = raw.split('\n')

// Section headings in this note are short plain lines ("Exercises", "Saves",
// "_Stations_", "**Qs**") between blank lines.
const heading = (l) => {
  const t = text(l).toLowerCase()
  if (!t || t.length > 40 || /^[-•\d]/.test(l.trim()) || LINK.test(l)) return null
  return t
}

const moves = []
const saves = []
const wods = []

// Everything from the first logged session (✅) down is the WOD log,
// separated by "* * *".
const logStart = lines.findIndex((l) => l.trim().startsWith('✅'))
const head = lines.slice(0, logStart < 0 ? lines.length : logStart)
const log = logStart < 0 ? [] : lines.slice(logStart)

let section = ''
let sub = ''
for (const l of head) {
  const h = heading(l)
  if (h && !/^\s*[-•]/.test(l)) {
    section = h.replace(/[^a-z ]/g, '').trim()
    sub = ''
    continue
  }
  if (PRIVATE_SECTIONS.has(section) || section.startsWith('homemade') || section.startsWith('cass')) continue
  const t = text(l)
  if (!t || CREW.test(t)) continue
  const url = firstLink(l)
  if (section === 'exercises') {
    if (/^\s{2,}[-•]/.test(l) === false && /landmine$/i.test(t)) { sub = 'landmine'; continue }
    if (!/^\s{2,}/.test(l)) sub = ''
    moves.push({ name: sub ? `landmine ${t}` : t, url })
  } else if (url) {
    saves.push({ label: t, url, kind: section === 'stations' ? 'stations' : 'wod' })
  }
}

// Split the log into chunks.
const chunks = [[]]
for (const l of log) {
  if (l.trim() === '* * *') chunks.push([])
  else chunks[chunks.length - 1].push(l)
}
for (const c of chunks) {
  const body = c.map((l) => ({ raw: l, t: text(l) })).filter((x) => x.t)
  if (!body.length) continue
  const url = firstLink(c.filter((l) => !/^and\s/i.test(text(l))).join('\n'))
  // A chunk that's only a link is a save, not a WOD.
  if (body.length === 1 && url) {
    saves.push({ label: 'Saved session', url, kind: 'wod' })
    continue
  }
  let done = null
  const keep = []
  for (const { raw: r, t } of body) {
    if (/^and\s+\[?https?:/i.test(t) || /^and\s+https?:/i.test(r.trim())) {
      const u = firstLink(r)
      if (u) saves.push({ label: 'Saved session', url: u, kind: 'wod' })
      continue
    }
    if (t.startsWith('✅')) {
      done = t.replace('✅', '').replace(/\(.*$/, '').replace(/[^\w\s/]/g, '').trim()
      continue
    }
    if (CREW.test(t) || /^\d{1,2}(-\d{1,2})?(am|pm)/i.test(t) || /\?$/.test(t)) continue
    keep.push(t)
  }
  if (!keep.length) continue
  // Title: the first line when it reads like a format ("5 ROUNDS", "AMRAP 15").
  const fmtLine = /round|amrap|emom|for time|you go|rft|ladder/i
  let titleIdx = keep.findIndex((t) => fmtLine.test(t))
  if (titleIdx > 1) titleIdx = -1
  const title = titleIdx >= 0 ? keep[titleIdx] : done || keep[0]
  const rest = titleIdx >= 0 ? keep.filter((_, i) => i !== titleIdx) : done ? keep : keep.slice(1)
  wods.push({
    id: `wod-${wods.length + 1}`,
    title: title.replace(/\s+/g, ' '),
    lines: rest,
    url,
    logged: done && /\d/.test(done) ? done.replace(/\D*$/, '') : null,
  })
}

const seen = new Set()
const uniq = (arr, key) => arr.filter((x) => (seen.has(key(x)) ? false : seen.add(key(x))))
const outMoves = uniq(moves, (x) => `m:${x.name.toLowerCase()}`)
const outSaves = uniq(saves, (x) => `s:${x.url}`)
const out = { source: path.basename(file), exported: path.basename(path.dirname(file)), moves: outMoves, saves: outSaves, wods }
const dest = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'lib', 'sesh', 'inspo.json')
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n')
console.log(`moves ${outMoves.length}, saves ${outSaves.length}, wods ${wods.length} → lib/sesh/inspo.json`)
