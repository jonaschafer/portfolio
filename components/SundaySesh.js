'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { generate, boardText, sundayOf, isoDay, FORMATS, isSolo } from '../lib/sesh/generate'
import { social, nichrome, ultra, Seg, Btn, Block, SeshHead, useLiveSaves, useSeshLog, useFaves, FavesOnly, FavedBlocks, faveCount } from './sesh/ui'

// /sunday-sesh: today's board. Sundays open on the crew board (stations, ab
// circuit), every other day on my solo plan. Everything I rarely touch sits
// behind Tweak. Saves and challenges have their own pages. v1: /sunday-sesh/v1.
const parseDay = (s) => {
  const [y, m, d] = (s || '').split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d) : null
}
const today = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
// Mix: a different shape each reroll, from the rotation and the crew-able saves.
const CREW_FORMAT = 'mix'

export default function SundaySesh() {
  const { theme: t, ready } = useRandomTheme()
  const [mode, setMode] = useState('sunday')
  const [day, setDay] = useState(null)
  const [n, setN] = useState(5)
  const [minutes, setMinutes] = useState(60)
  const [roll, setRoll] = useState(0)
  const [format, setFormat] = useState(null)
  const [ran, setRan] = useState(true)
  const [warm, setWarm] = useState(true)
  const [finisher, setFinisher] = useState('abs')
  const [copied, setCopied] = useState(false)
  const [tweak, setTweak] = useState(false)
  const live = useLiveSaves()
  const log = useSeshLog()
  const [favOnly, setFavOnly] = useState(false)
  const { faves } = useFaves()

  // ?m=&n=&t=&d=&f=&r=&ran=&w=&fin=. No m: Sunday opens the crew board, other days mine.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    // Old share-sheet links (?saves=, ?save=) now live on the saves page.
    if (q.has('saves') || q.has('save')) return window.location.replace(`/sunday-sesh/saves?${q}`)
    const qm = q.get('m') || (today().getDay() === 0 ? 'sunday' : 'weekday')
    setMode(qm === 'weekday' ? 'weekday' : 'sunday')
    const qn = Number(q.get('n'))
    const qt = Number(q.get('t'))
    if (qn >= 1 && qn <= 8) setN(qn)
    if ([20, 30, 40, 45, 60].includes(qt)) setMinutes(qt)
    else if (qm === 'weekday') setMinutes(30)
    setRoll(Number(q.get('r')) || 0)
    if (FORMATS[q.get('f')] || q.get('f') === 'mix') setFormat(q.get('f'))
    if (q.get('ran') === '0') setRan(false)
    if (q.get('w') === '0') setWarm(false)
    if (q.get('fin') === '0') setFinisher(false)
    if (q.get('fin') === 'r') setFinisher('random')
    if (['f', 't', 'ran', 'w', 'fin'].some((k) => q.has(k) && !(k === 't' && qm === 'weekday'))) setTweak(true)
    setDay(parseDay(q.get('d')) || (qm === 'weekday' ? today() : sundayOf()))
  }, [])

  const solo = isSolo(mode, n)
  const LENGTHS = solo ? [20, 30, 40] : [30, 45, 60]
  const mins = LENGTHS.includes(minutes) ? minutes : solo ? 30 : 45
  const fmt = solo ? (format === 'inspo' ? 'inspo' : 'mix') : format || CREW_FORMAT

  useEffect(() => {
    if (!day) return
    const q = new URLSearchParams()
    q.set('m', mode)
    if (mode === 'sunday') q.set('n', String(n))
    const def = mode === 'weekday' ? today() : sundayOf()
    if (isoDay(day) !== isoDay(def)) q.set('d', isoDay(day))
    if (mins !== (solo ? 30 : 60)) q.set('t', String(mins))
    if (format && fmt !== (solo ? 'mix' : CREW_FORMAT)) q.set('f', fmt)
    if (roll) q.set('r', String(roll))
    if (mode === 'sunday' && !ran) q.set('ran', '0')
    if (!warm) q.set('w', '0')
    if (!finisher) q.set('fin', '0')
    if (finisher === 'random') q.set('fin', 'r')
    window.history.replaceState(null, '', `?${q}`)
  }, [day, mode, n, mins, roll, fmt, format, ran, warm, finisher, solo])

  const sesh = useMemo(
    () => (day ? generate({ date: day, mode, n, minutes: mins, format: fmt, roll, warm, finisher, ran, log }) : null),
    [day, mode, n, mins, fmt, roll, warm, finisher, ran, live, log],
  )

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
  const Field = ({ name, children }) => (
    <div>
      <p className="mb-[6px] opacity-70">{name}</p>
      {children}
    </div>
  )

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh" t={t}>
          <Seg label="Board" t={t} value={mode} onChange={switchMode} options={[['sunday', 'Sunday crew'], ['weekday', 'Me']]} />
          {mode === 'sunday' && <Seg label="Headcount" t={t} value={n} onChange={setN} options={[1, 2, 3, 4, 5, 6, 7, 8].map((v) => [v, v])} />}
          <Btn t={t} onClick={() => setRoll(roll + 1)}>Reroll 🎲</Btn>
          <Btn t={t} solid onClick={copy}>{copied ? 'Copied' : 'Copy board'}</Btn>
          <Btn t={t} solid={tweak} onClick={() => setTweak(!tweak)}>Tweak</Btn>
          <FavesOnly on={favOnly} onChange={setFavOnly} t={t} count={faveCount(faves, 'board')} />
        </SeshHead>

        <section className={`px-[20px] md:px-[26px] ${tweak ? 'pb-[40px] md:pb-[56px]' : ''}`}>
          {tweak && (
            <div className="flex flex-wrap items-end gap-x-[28px] gap-y-[18px]" style={{ borderColor: `${t.ink}40` }}>
              <Field name={mode === 'sunday' ? 'Sunday' : 'Day'}>
                <div className="flex items-center gap-[6px]">
                  <Btn t={t} onClick={() => shift(-1)}>‹</Btn>
                  <span className="min-w-[112px] text-center tabular-nums text-[18px]">
                    {day ? day.toLocaleDateString('en-US', { weekday: mode === 'weekday' ? 'short' : undefined, month: 'short', day: 'numeric' }) : ''}
                  </span>
                  <Btn t={t} onClick={() => shift(1)}>›</Btn>
                </div>
              </Field>
              <Field name="Length">
                <Seg label="Length" t={t} value={mins} onChange={setMinutes} options={LENGTHS.map((v) => [v, `${v} min`])} />
              </Field>
              {!solo && (
                <Field name="Legs already ran">
                  <Seg label="Legs already ran" t={t} value={ran} onChange={setRan} options={[[true, 'Yes'], [false, 'No']]} />
                </Field>
              )}
              <Field name="Warmup">
                <Seg label="Warmup" t={t} value={warm} onChange={setWarm} options={[[true, 'On'], [false, 'Off']]} />
              </Field>
              <Field name={solo ? 'Engine' : 'Finisher'}>
                <Seg
                  label="Finisher"
                  t={t}
                  value={solo ? Boolean(finisher) : finisher}
                  onChange={(v) => setFinisher(v === true ? 'abs' : v)}
                  options={solo ? [[true, 'On'], [false, 'Off']] : [['abs', 'Abs'], ['random', 'Random'], [false, 'Off']]}
                />
              </Field>
              <Field name="Format">
                <Seg
                  loose
                  label="Format"
                  t={t}
                  value={fmt}
                  onChange={(v) => { setFormat(v); setRoll(0) }}
                  options={solo ? [['mix', 'The plan'], ['inspo', 'From the saves']] : [...Object.entries(FORMATS).map(([k, v]) => [k, v.name]), ['mix', 'Mix']]}
                />
              </Field>
            </div>
          )}
        </section>

        {favOnly && <FavedBlocks page="board" t={t} />}

        {!favOnly && sesh && (
          <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
            <div className="flex items-baseline justify-between gap-[16px] mb-[24px] md:mb-[32px]">
              <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>
                {mode === 'sunday' ? 'Sunday sesh' : 'Garage'} {day.getMonth() + 1}/{day.getDate()}
              </h2>
              <span className="opacity-70 tabular-nums whitespace-nowrap">~{sesh.total} min</span>
            </div>
            <p className="-mt-[12px] md:-mt-[16px] mb-[24px] md:mb-[32px] max-w-[640px]">
              <span className={`${nichrome} italic`}>{label}: </span>
              {what}{' '}
              {solo
                ? 'Solo, door down, no runs. Right leg first, every time.'
                : 'No runs: the rower, plus moves everyone can do at once.'}
            </p>
            {solo && sesh.changes?.some((c) => c.move !== 'hold') && (
              <p className="-mt-[12px] md:-mt-[16px] mb-[24px] md:mb-[32px] max-w-[640px]">
                <span className={`${nichrome} italic`}>From my Strava log: </span>
                {sesh.changes.filter((c) => c.move !== 'hold').map((c) => `${c.move === 'up' ? '↑' : '↓'} ${c.name}, ${c.dose}`).join('; ')}.
              </p>
            )}
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[40px] md:gap-y-[56px]">
              {sesh.blocks.map((b) => (
                <Block key={`${b.key}-${roll}-${n}-${mins}-${fmt}-${mode}-${ran}-${warm}-${finisher}-${isoDay(day)}`} b={b} t={t} />
              ))}
            </ul>
            <p className="mt-[32px] opacity-70 max-w-[640px]">
              Tap an underlined move for a cue, or an i for how a block runs.
            </p>
            <p className="mt-[40px] opacity-70">
              The first version is at <Link href="/sunday-sesh/v1" className="underline underline-offset-[4px]">/sunday-sesh/v1</Link>.
            </p>
          </section>
        )}
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
