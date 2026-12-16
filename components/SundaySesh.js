'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { generate, boardText, sundayOf, isoDay, benchmarkFor, BENCH, FORMATS, SAVED_WODS, INSPO, addLiveSaves, daysTo, isSolo } from '../lib/sesh/generate'
import { GLOSSARY, BENCHMARKS, RACE, HYROX } from '../lib/sesh/data'

// /sunday-sesh v2: Hyrox prep for the garage. Sunday boards run with the
// crew; weekday boards are solo with the door down (no runs). Seeded by date
// so a link shows everyone the same board. v1 lives at /sunday-sesh/v1.
const social = "font-['Social_Condensed','Haas_Grot_Disp',sans-serif]"
const nichrome = "font-['Nichrome','Haas_Grot_Disp',sans-serif] font-normal"
const ultra = "font-['Nichrome','Arial_Black',sans-serif] font-black"

const parseDay = (s) => {
  const [y, m, d] = (s || '').split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d) : null
}
const today = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function Seg({ options, value, onChange, t, label, loose }) {
  return (
    <div role="radiogroup" aria-label={label} className={loose ? 'flex flex-wrap gap-[6px]' : 'flex'}>
      {options.map(([v, text], i) => {
        const on = v === value
        return (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={`min-w-[40px] h-[38px] px-[10px] border tabular-nums transition-colors active:scale-[0.97] ${loose ? 'rounded-[4px]' : `${i ? '-ml-px' : ''} ${i === 0 ? 'rounded-l-[4px]' : ''} ${i === options.length - 1 ? 'rounded-r-[4px]' : ''}`}`}
            style={{ borderColor: t.ink, background: on ? t.ink : 'transparent', color: on ? t.bg : t.ink }}
          >
            {text}
          </button>
        )
      })}
    </div>
  )
}

function Btn({ children, onClick, t, solid }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-[38px] px-[12px] rounded-[4px] border active:scale-[0.97] transition-opacity hover:opacity-80"
      style={{ borderColor: t.ink, background: solid ? t.ink : 'transparent', color: solid ? t.bg : t.ink }}
    >
      {children}
    </button>
  )
}

function InfoDot({ open, onClick, t, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={label}
      className={`${nichrome} italic shrink-0 w-[24px] h-[24px] rounded-full border text-[14px] leading-none flex items-center justify-center active:scale-[0.97] transition-colors`}
      style={{ borderColor: t.ink, background: open ? t.ink : 'transparent', color: open ? t.bg : t.ink }}
    >
      i
    </button>
  )
}

// Sub-heads inside a saved WOD ("warm up", "finisher") read as labels.
const SUBHEAD = /^(warm ?up|stations?\b.*|ab finisher|finisher|then, in order:)$/i

function Line({ l, t }) {
  const [open, setOpen] = useState(false)
  if (SUBHEAD.test(l.text)) return <li className={`${nichrome} italic pt-[8px] pb-[2px] opacity-80`}>{l.text}</li>
  if (!l.cue) return <li className="py-[3px]">{l.text}</li>
  return (
    <li className="py-[3px]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="text-left underline decoration-dotted underline-offset-[4px] hover:opacity-80"
        style={{ textDecorationColor: `${t.ink}80` }}
      >
        {l.text}
      </button>
      {open && <p className="text-[15px] md:text-[16px] opacity-80 mt-[4px] mb-[6px] max-w-[420px]">{l.cue}</p>}
    </li>
  )
}

function PostLink({ url, t, children }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-[4px] hover:opacity-80" style={{ textDecorationColor: `${t.ink}80` }}>
      {children}
    </a>
  )
}

function Block({ b, t }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="border-t pt-[16px] md:pt-[20px]" style={{ borderColor: `${t.ink}40` }}>
      <div className="flex items-start justify-between gap-[12px]">
        <div>
          <p className={`${nichrome} italic opacity-70 text-[15px] md:text-[16px]`}>{b.format}</p>
          <h3 className={`${ultra} text-[20px] md:text-[24px] leading-[1.05] tracking-[0.3px]`}>
            {b.label ? `${b.label}. ` : ''}
            {b.title}
          </h3>
        </div>
        <InfoDot open={open} onClick={() => setOpen(!open)} t={t} label={`How ${b.format} works`} />
      </div>
      {open && (
        <div className="mt-[12px] p-[14px] rounded-[4px] text-[15px] md:text-[16px] leading-[1.35]" style={{ background: `${t.ink}14` }}>
          <p>{b.what}</p>
          <p className="mt-[8px]">{b.group}</p>
        </div>
      )}
      <ul className="mt-[12px] text-[18px] md:text-[20px] leading-[1.25]">
        {b.lines.map((l, i) => (
          <Line key={`${b.key}-${i}-${l.text}`} l={l} t={t} />
        ))}
      </ul>
      {(b.source || b.url) && (
        <p className="mt-[10px] text-[15px] md:text-[16px] opacity-80">
          {b.source}
          {b.url && (
            <>
              {b.source ? ' · ' : ''}
              <PostLink url={b.url} t={t}>the post</PostLink>
            </>
          )}
        </p>
      )}
      {!open && <p className="mt-[10px] text-[15px] md:text-[16px] opacity-70 max-w-[460px]">{b.group}</p>}
    </li>
  )
}

function Wod({ w, t }) {
  return (
    <div id={w.code ? `save-${w.code}` : undefined} className="border-t pt-[14px] scroll-mt-[24px]" style={{ borderColor: `${t.ink}40` }}>
      {w.thumb && (
        <a href={w.url} target="_blank" rel="noopener noreferrer">
          <img src={w.thumb} alt="" className="mb-[10px] w-[96px] h-[128px] object-cover" loading="lazy" />
        </a>
      )}
      <p className={`${ultra} text-[18px] md:text-[20px] leading-[1.1]`}>{w.title}</p>
      <ul className="mt-[8px] leading-[1.3]">
        {w.lines.map((l, i) => (
          <li key={i} className={SUBHEAD.test(l) ? `${nichrome} italic pt-[6px] opacity-80` : 'py-[1px]'}>{l}</li>
        ))}
      </ul>
      <p className="mt-[8px] opacity-70 text-[15px]">
        {w.source}
        {w.done && ' · done ✓'}
        {w.tags?.length > 0 && ` · ${w.tags.join(', ')}`}
        {w.url && (
          <>
            {' · '}
            <PostLink url={w.url} t={t}>the post</PostLink>
          </>
        )}
      </p>
    </div>
  )
}

export default function SundaySesh() {
  const { theme: t, ready } = useRandomTheme()
  const [mode, setMode] = useState('sunday')
  const [day, setDay] = useState(null)
  const [n, setN] = useState(5)
  const [minutes, setMinutes] = useState(60)
  const [roll, setRoll] = useState(0)
  const [format, setFormat] = useState('mix')
  const [ran, setRan] = useState(true)
  const [warm, setWarm] = useState(true)
  const [finisher, setFinisher] = useState(true)
  const [copied, setCopied] = useState(false)
  const [pick, setPick] = useState(null)
  const [allWods, setAllWods] = useState(false)
  const [saveFilter, setSaveFilter] = useState('all')
  const [tag, setTag] = useState(null)
  const [live, setLive] = useState(0)

  // Instagram saves shared from the phone (see lib/sesh/ingest.js).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const f = q.get('saves')
    const code = q.get('save')
    if (code) setAllWods(true)
    if (['insta', 'mine', 'done'].includes(f)) setSaveFilter(f)
    if (q.get('tag')) setTag(q.get('tag'))
    fetch('/api/sesh/saves')
      .then((r) => r.json())
      .then((rows) => {
        addLiveSaves(
          rows.map((s) => ({
            id: s.id,
            title: s.wod.title,
            lines: [s.wod.format, ...s.wod.lines].filter(Boolean),
            url: s.url,
            code: s.url.split('/').filter(Boolean).pop(),
            thumb: s.thumb,
            source: `Insta${s.author ? ` @${s.author}` : ''}`,
            insta: true,
            tags: s.wod.tags || [],
            done: Boolean(s.done_at),
          })),
        )
        setLive(rows.length)
        // From an ntfy push: jump to the save that just landed.
        const target = (code && `save-${code}`) || (f && 'saves')
        if (target) setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' }), 400)
      })
      .catch(() => {})
  }, [])

  // ?m=&n=&t=&d=&f=&r=&ran=&w=&fin=&b=
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const qm = q.get('m') === 'weekday' ? 'weekday' : 'sunday'
    setMode(qm)
    const qn = Number(q.get('n'))
    const qt = Number(q.get('t'))
    if (qn >= 1 && qn <= 8) setN(qn)
    if ([20, 30, 40, 45, 60].includes(qt)) setMinutes(qt)
    else if (qm === 'weekday') setMinutes(30)
    setRoll(Number(q.get('r')) || 0)
    if (FORMATS[q.get('f')]) setFormat(q.get('f'))
    if (q.get('ran') === '0') setRan(false)
    if (q.get('w') === '0') setWarm(false)
    if (q.get('fin') === '0') setFinisher(false)
    if (BENCH[q.get('b')]) setPick(q.get('b'))
    setDay(parseDay(q.get('d')) || (qm === 'sunday' ? sundayOf() : today()))
  }, [])

  useEffect(() => {
    if (!day) return
    const q = new URLSearchParams({ d: isoDay(day), t: String(minutes) })
    if (mode === 'weekday') q.set('m', 'weekday')
    else q.set('n', String(n))
    if (format !== 'mix') q.set('f', format)
    if (roll) q.set('r', String(roll))
    if (mode === 'sunday' && !ran) q.set('ran', '0')
    if (!warm) q.set('w', '0')
    if (!finisher) q.set('fin', '0')
    if (pick) q.set('b', pick)
    window.history.replaceState(null, '', `?${q}`)
  }, [day, mode, n, minutes, roll, format, ran, warm, finisher, pick])

  // Solo boards (weekday, or Sunday alone) come from the plan: shorter, and
  // only two formats make sense.
  const solo = isSolo(mode, n)
  const LENGTHS = solo ? [20, 30, 40] : [30, 45, 60]
  const mins = LENGTHS.includes(minutes) ? minutes : solo ? 30 : 45
  const fmt = solo ? (format === 'inspo' ? 'inspo' : 'mix') : format
  const sesh = useMemo(
    () => (day ? generate({ date: day, mode, n, minutes: mins, format: fmt, roll, warm, finisher, ran }) : null),
    [day, mode, n, mins, fmt, roll, warm, finisher, ran, live],
  )
  const bench = day ? benchmarkFor(day) : null
  const shown = pick ? BENCH[pick] : bench
  const toRace = daysTo(RACE.date)

  const switchMode = (m) => {
    setMode(m)
    setRoll(0)
    setDay(m === 'sunday' ? sundayOf() : today())
    if (m === 'weekday') setMinutes(30)
  }
  const shift = (k) => {
    const d = new Date(day)
    d.setDate(d.getDate() + k * (mode === 'sunday' ? 7 : 1))
    setDay(d)
    setRoll(0)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(boardText(day, mode, sesh.blocks))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  const label = !sesh ? '' : sesh.format === 'solo' ? sesh.day.name : sesh.format === 'bench' ? 'Benchmark Sunday' : FORMATS[sesh.format].name
  const what = !sesh ? '' : sesh.format === 'solo' ? sesh.day.what : sesh.format === 'bench' ? 'First Sunday of the month: this month\'s benchmark is the main block.' : FORMATS[sesh.format].what
  const FILTERS = { all: () => true, insta: (w) => w.insta, mine: (w) => !w.insta, done: (w) => w.done || w.logged }
  const tagCount = {}
  for (const w of SAVED_WODS) for (const g of w.tags || []) tagCount[g] = (tagCount[g] || 0) + 1
  const tagList = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a])
  const liveUrls = new Set(SAVED_WODS.filter((w) => w.insta).map((w) => w.url))
  const filtered = SAVED_WODS.filter(FILTERS[saveFilter]).filter((w) => !tag || (w.tags || []).includes(tag))
  const wods = allWods ? filtered : filtered.slice(0, 6)

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <section className="px-[20px] md:px-[26px] pt-[32px] md:pt-[100px] pb-[40px] md:pb-[64px]">
        <h1 className={`${nichrome} text-[24px] md:text-[40px] desktop:text-[54px] leading-[1.15] tracking-[0.2px] max-w-[1340px]`}>
          Sunday sesh, Hyrox prep. A garage board for the crew on Sundays and for me on weekdays, built around compromised running and the eight race stations.{' '}
          {toRace > 0 ? `${toRace} days to ${RACE.name}.` : ''} 🏁
        </h1>
      </section>

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <section className="px-[20px] md:px-[26px] pb-[40px] md:pb-[56px]">
          <div className="flex flex-wrap items-end gap-x-[28px] gap-y-[18px]">
            <div>
              <p className="mb-[6px] opacity-70">Board</p>
              <Seg label="Board" t={t} value={mode} onChange={switchMode} options={[['sunday', 'Sunday crew'], ['weekday', 'Weekday solo']]} />
            </div>
            <div>
              <p className="mb-[6px] opacity-70">{mode === 'sunday' ? 'Sunday' : 'Day'}</p>
              <div className="flex items-center gap-[6px]">
                <Btn t={t} onClick={() => shift(-1)}>‹</Btn>
                <span className="min-w-[112px] text-center tabular-nums text-[18px]">
                  {day ? day.toLocaleDateString('en-US', { weekday: mode === 'weekday' ? 'short' : undefined, month: 'short', day: 'numeric' }) : ''}
                </span>
                <Btn t={t} onClick={() => shift(1)}>›</Btn>
              </div>
            </div>
            {mode === 'sunday' && (
              <div>
                <p className="mb-[6px] opacity-70">How many of us</p>
                <Seg label="Headcount" t={t} value={n} onChange={setN} options={[1, 2, 3, 4, 5, 6, 7, 8].map((v) => [v, v])} />
              </div>
            )}
            <div>
              <p className="mb-[6px] opacity-70">Length</p>
              <Seg label="Length" t={t} value={mins} onChange={setMinutes} options={LENGTHS.map((v) => [v, `${v} min`])} />
            </div>
            {mode === 'sunday' && !solo && (
              <div>
                <p className="mb-[6px] opacity-70">Legs already ran</p>
                <Seg label="Legs already ran" t={t} value={ran} onChange={setRan} options={[[true, 'Yes'], [false, 'No']]} />
              </div>
            )}
            <div>
              <p className="mb-[6px] opacity-70">Warmup</p>
              <Seg label="Warmup" t={t} value={warm} onChange={setWarm} options={[[true, 'On'], [false, 'Off']]} />
            </div>
            <div>
              <p className="mb-[6px] opacity-70">{solo ? 'Engine' : 'Finisher'}</p>
              <Seg label="Finisher" t={t} value={finisher} onChange={setFinisher} options={[[true, 'On'], [false, 'Off']]} />
            </div>
            <div>
              <p className="mb-[6px] opacity-70">Format</p>
              <Seg
                loose
                label="Format"
                t={t}
                value={fmt}
                onChange={(v) => { setFormat(v); setRoll(0) }}
                options={solo ? [['mix', 'The plan'], ['inspo', 'From the saves']] : [['mix', 'Mix'], ...Object.entries(FORMATS).map(([k, v]) => [k, v.name])]}
              />
            </div>
            <div className="flex gap-[8px]">
              <Btn t={t} onClick={() => setRoll(roll + 1)}>Reroll 🎲</Btn>
              <Btn t={t} solid onClick={copy}>{copied ? 'Copied' : 'Copy board'}</Btn>
            </div>
          </div>
        </section>

        {sesh && (
          <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
            <div className="flex items-baseline justify-between gap-[16px] mb-[24px] md:mb-[32px]">
              <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>
                {mode === 'sunday' ? 'Sunday sesh' : 'Garage'} {day.getMonth() + 1}/{day.getDate()}
              </h2>
              <span className="opacity-70 tabular-nums whitespace-nowrap">~{sesh.total} min</span>
            </div>
            <p className="-mt-[12px] md:-mt-[16px] mb-[24px] md:mb-[32px] max-w-[640px]">
              <span className={`${nichrome} italic`}>{label}{format === 'mix' && !['bench', 'solo'].includes(sesh.format) ? ' this week' : ''}: </span>
              {what}{' '}
              {solo
                ? 'Solo, door down, no runs. Right leg first, every time.'
                : ran
                  ? 'Legs already ran this morning, so runs stay at 400m. Lunges and jumps stay in the mix.'
                  : ''}
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[40px] md:gap-y-[56px]">
              {sesh.blocks.map((b) => (
                <Block key={`${b.key}-${roll}-${n}-${mins}-${fmt}-${mode}-${ran}-${warm}-${finisher}-${isoDay(day)}`} b={b} t={t} />
              ))}
            </ul>
            <p className="mt-[32px] opacity-70 max-w-[640px]">
              Tap an underlined move for a cue.{solo ? '' : ' Non-runners bike about 3× the run distance.'}
            </p>
          </section>
        )}

        {shown && (
          <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
            <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[16px] mb-[24px] md:mb-[32px]">
              <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>Road to {RACE.name}</h2>
              <Seg loose label="Benchmark" t={t} value={pick || bench.id} onChange={(v) => setPick(v === bench.id ? null : v)} options={BENCHMARKS.map((b) => [b.id, b.name])} />
            </div>
            <div className="border-t pt-[16px] md:pt-[20px] grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[48px] gap-y-[16px] max-w-[1100px]" style={{ borderColor: `${t.ink}40` }}>
              <div>
                <p className={`${ultra} text-[20px] md:text-[24px] leading-[1.05]`}>{shown.name}</p>
                <ul className="mt-[12px] text-[18px] md:text-[20px] leading-[1.25]">
                  {shown.lines.map((l) => (
                    <li key={l} className={SUBHEAD.test(l) ? `${nichrome} italic pt-[6px] opacity-80` : 'py-[3px]'}>{l}</li>
                  ))}
                </ul>
              </div>
              <div className="max-w-[460px]">
                <p>
                  <span className={`${nichrome} italic`}>Score: </span>
                  {shown.score}
                </p>
                <p className="mt-[8px]">{shown.note}</p>
                <p className="mt-[8px] opacity-70">
                  {shown === bench ? 'This month\'s. On Mix it runs as the main block on the first Sunday. ' : ''}
                  Dec and Jan: Half Rox A. Feb: Half Rox B. Mar: A again. Apr: the full sim. May: race week, so a 1k row and rest.
                </p>
              </div>
            </div>
            <div className="mt-[32px] max-w-[1100px]">
              <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>The eight, garage versions</p>
              <ol className="mt-[8px] grid grid-cols-1 md:grid-cols-2 gap-x-[48px]">
                {HYROX.map((x) => (
                  <li key={x.id} className="border-t py-[8px]" style={{ borderColor: `${t.ink}40` }}>
                    <span className="tabular-nums opacity-70">{x.hyrox}. </span>
                    {x.name}
                    <span className="block opacity-70 text-[15px]">{x.cue}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section id="saves" className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px] scroll-mt-[24px]">
          <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px] mb-[12px]`}>The saves</h2>
          <p className="mb-[24px] md:mb-[32px] max-w-[640px] opacity-80">
            Where the ideas come from: WODs from my log and a Hyrox class, plus the Instagram posts I&apos;ve saved. &ldquo;From the saves&rdquo; deals one of these as the main block.
          </p>
          <div className="flex flex-wrap gap-[8px] mb-[24px]">
            {[['all', 'All'], ['insta', 'Insta'], ['mine', 'Mine'], ['done', 'Done']].map(([k, l]) => (
              <Btn key={k} t={t} solid={saveFilter === k} onClick={() => setSaveFilter(k)}>{l}</Btn>
            ))}
          </div>
          {tagList.length > 0 && (
            <div className="flex flex-wrap gap-[8px] mb-[24px] -mt-[12px]">
              {tagList.map((g) => (
                <Btn key={g} t={t} solid={tag === g} onClick={() => setTag(tag === g ? null : g)}>
                  {g} {tagCount[g]}
                </Btn>
              ))}
            </div>
          )}
          {!wods.length && <p className="opacity-70">Nothing here yet.</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[24px] max-w-[1340px]">
            {wods.map((w) => (
              <Wod key={w.id} w={w} t={t} />
            ))}
          </div>
          {filtered.length > 6 && (
            <div className="mt-[24px]">
              <Btn t={t} onClick={() => setAllWods(!allWods)}>{allWods ? 'Show fewer' : `All ${filtered.length} WODs`}</Btn>
            </div>
          )}
          <div className="mt-[48px] grid grid-cols-1 md:grid-cols-2 gap-x-[48px] gap-y-[32px] max-w-[1100px]">
            <div>
              <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>Saved sessions + station ideas</p>
              <ul className="mt-[8px]">
                {INSPO.saves.filter((x) => !liveUrls.has(x.url)).map((x) => (
                  <li key={x.url} className="border-t py-[8px]" style={{ borderColor: `${t.ink}40` }}>
                    <PostLink url={x.url} t={t}>{x.label}</PostLink>
                    {x.kind === 'stations' && <span className="opacity-70"> · stations</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>Moves</p>
              <ul className="mt-[8px]">
                {INSPO.moves.map((x) => (
                  <li key={x.name} className="border-t py-[8px]" style={{ borderColor: `${t.ink}40` }}>
                    {x.url ? <PostLink url={x.url} t={t}>{x.name}</PostLink> : x.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
          <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px] mb-[24px] md:mb-[32px]`}>Board speak</h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px]">
            {GLOSSARY.map(([term, def]) => (
              <div key={term} className="border-t py-[12px]" style={{ borderColor: `${t.ink}40` }}>
                <dt className={`${nichrome} italic text-[18px] md:text-[19px]`}>{term}</dt>
                <dd className="mt-[2px] opacity-90">{def}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-[40px] opacity-70">
            The first version, with landmine stations, the CrossFit Girls and five shapes, is at <Link href="/sunday-sesh/v1" className="underline underline-offset-[4px]">/sunday-sesh/v1</Link>.
          </p>
        </section>
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
