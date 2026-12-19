'use client'

import { useEffect, useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { SAVED_WODS, INSPO } from '../lib/sesh/generate'
import { social, nichrome, ultra, Btn, Wod, PostLink, SeshNav, useLiveSaves } from './sesh/ui'

// /sunday-sesh/saves: the library. Instagram saves shared from the phone
// (lib/sesh/ingest.js) grouped by what they train, plus my logged WODs and the
// Hyrox class. A share-sheet push lands here with ?save=<code>.
// Each save lands in one group, by what it mostly trains.
const has = (w, ...xs) => xs.some((x) => (w.tags || []).includes(x))
const GROUPS = [
  ['leg', 'Right leg', 'Glute, adductor, hip flexor and hamstring work. Where Tuesday and Thursday start.', (w) => has(w, 'glute', 'adductor', 'hip flexor', 'hamstring') && !has(w, 'upper', 'engine')],
  ['engine', 'Engine + Hyrox', 'Conditioning, runs, rows and race-style pieces.', (w) => has(w, 'engine', 'hyrox', 'run', 'row')],
  ['core', 'Core', null, (w) => has(w, 'core') && !has(w, 'legs', 'upper')],
  ['upper', 'Upper', null, (w) => has(w, 'upper', 'grip') && !has(w, 'legs')],
  ['strength', 'Full body strength', null, () => true],
]
// Claude's focus pick (set on save) wins; the tag rules cover older saves.
const groupOf = (w) => (!w.insta ? 'mine' : w.focus === 'full' ? 'strength' : w.focus || GROUPS.find(([, , , match]) => match(w))[0])

export default function SeshSaves() {
  const { theme: t, ready } = useRandomTheme()
  const live = useLiveSaves()
  const [fit, setFit] = useState('all')
  const [tag, setTag] = useState(null)
  const [open, setOpen] = useState({})

  // From an ntfy push: open the save's group and jump to it.
  useEffect(() => {
    if (!live) return
    const q = new URLSearchParams(window.location.search)
    if (q.get('tag')) setTag(q.get('tag'))
    const code = q.get('save')
    const hit = code && SAVED_WODS.find((w) => w.code === code)
    if (hit) {
      setOpen((o) => ({ ...o, [groupOf(hit)]: true }))
      setTimeout(() => document.getElementById(`save-${code}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
    }
  }, [live])

  const FIT = { all: () => true, crew: (w) => w.fit !== 'solo', solo: (w) => w.fit === 'solo', done: (w) => w.done || w.logged }
  const pool = SAVED_WODS.filter(FIT[fit]).filter((w) => !tag || (w.tags || []).includes(tag))
  const tagCount = {}
  for (const w of SAVED_WODS) for (const g of w.tags || []) tagCount[g] = (tagCount[g] || 0) + 1
  const tagList = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a])
  const liveUrls = new Set(SAVED_WODS.filter((w) => w.insta).map((w) => w.url))
  const videoOnly = INSPO.saves.filter((x) => !liveUrls.has(x.url))
  const sections = [...GROUPS, ['mine', 'Logged + Hyrox class', 'Sessions we did, from my log and a Hyrox class.', []]]
    .map(([id, name, note]) => ({ id, name, note, wods: pool.filter((w) => groupOf(w) === id) }))
    .filter((s) => s.wods.length)
  const insta = SAVED_WODS.filter((w) => w.insta).length

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <section className="px-[20px] md:px-[26px] pt-[32px] md:pt-[100px] pb-[32px] md:pb-[48px]">
        <h1 className={`${nichrome} text-[24px] md:text-[40px] desktop:text-[54px] leading-[1.15] tracking-[0.2px] max-w-[1340px]`}>
          The saves. {insta ? `${insta} workouts` : 'Workouts'} I&apos;ve shared from Instagram, sorted by what they train, plus the ones we&apos;ve logged. Source material for Tuesday, Thursday and Sunday.
        </h1>
      </section>

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <section className="px-[20px] md:px-[26px] pb-[32px] md:pb-[40px]">
          <SeshNav here="/sunday-sesh/saves" t={t} />
        </section>

        <section className="px-[20px] md:px-[26px] pb-[40px] md:pb-[56px] max-w-[1340px]">
          <div className="flex flex-wrap gap-[8px]">
            {[['all', 'All'], ['crew', 'Crew-able'], ['solo', 'Solo only'], ['done', 'Done']].map(([k, l]) => (
              <Btn key={k} t={t} solid={fit === k} onClick={() => setFit(k)}>{l}</Btn>
            ))}
          </div>
          <p className="mt-[10px] opacity-70 max-w-[640px]">
            Crew-able works for five to eight of us on one garage of gear, as stations or everyone at once. Solo only needs a pair of bells or a bar for the whole thing, so it goes on my days.
          </p>
          {tagList.length > 0 && (
            <div className="mt-[20px] flex flex-wrap gap-[8px]">
              {tagList.map((g) => (
                <Btn key={g} t={t} solid={tag === g} onClick={() => setTag(tag === g ? null : g)}>
                  {g} {tagCount[g]}
                </Btn>
              ))}
            </div>
          )}
        </section>

        {!live && <p className="px-[20px] md:px-[26px] pb-[40px] opacity-70">Loading the saves…</p>}
        {live !== 0 && !sections.length && <p className="px-[20px] md:px-[26px] pb-[40px] opacity-70">Nothing matches that.</p>}

        {sections.map((s) => {
          const all = open[s.id] || tag
          const shown = all ? s.wods : s.wods.slice(0, 3)
          return (
            <section key={s.id} className="px-[20px] md:px-[26px] pb-[56px] md:pb-[80px]">
              <div className="flex items-baseline justify-between gap-[16px] max-w-[1340px]">
                <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>{s.name}</h2>
                <span className="opacity-70 tabular-nums">{s.wods.length}</span>
              </div>
              {s.note && <p className="mt-[8px] opacity-70 max-w-[640px]">{s.note}</p>}
              <div className="mt-[20px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[24px] max-w-[1340px]">
                {shown.map((w) => (
                  <Wod key={w.id} w={w} t={t} />
                ))}
              </div>
              {s.wods.length > 3 && !tag && (
                <div className="mt-[20px]">
                  <Btn t={t} onClick={() => setOpen({ ...open, [s.id]: !open[s.id] })}>{open[s.id] ? 'Show fewer' : `All ${s.wods.length}`}</Btn>
                </div>
              )}
            </section>
          )
        })}

        <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[48px] gap-y-[32px] max-w-[1100px]">
            <div>
              <h2 className={`${ultra} text-[22px] md:text-[24px] leading-none tracking-[0.3px]`}>Video only</h2>
              <p className="mt-[8px] opacity-70">Saves where the workout is in the reel and not the caption.</p>
              <ul className="mt-[12px]">
                {videoOnly.map((x) => (
                  <li key={x.url} className="border-t py-[8px]" style={{ borderColor: `${t.ink}40` }}>
                    <PostLink url={x.url} t={t}>{x.label}</PostLink>
                    {x.kind === 'stations' && <span className="opacity-70"> · stations</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={`${ultra} text-[22px] md:text-[24px] leading-none tracking-[0.3px]`}>Moves to try</h2>
              <p className="mt-[8px] opacity-70">Single moves I bookmarked. These feed the Tuesday and Thursday plan.</p>
              <ul className="mt-[12px]">
                {INSPO.moves.map((x) => (
                  <li key={x.name} className="border-t py-[8px]" style={{ borderColor: `${t.ink}40` }}>
                    {x.url ? <PostLink url={x.url} t={t}>{x.name}</PostLink> : x.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
