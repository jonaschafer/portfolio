'use client'

import { useEffect, useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { benchmarkFor, BENCH, sundayOf, daysTo } from '../lib/sesh/generate'
import { BENCHMARKS, RACE, HYROX } from '../lib/sesh/data'
import { GIRLS, GIRL_SETS, GIRL } from '../lib/sesh/girls'
import { social, nichrome, ultra, Seg, Btn, SUBHEAD, SeshNav } from './sesh/ui'

// /sunday-sesh/challenges: the tests. The home Hyrox we're building toward
// (monthly benchmarks plus the eight garage stations) and the CrossFit Girls,
// back from v1. ?b=<benchmark> and ?g=<girl> make a pick shareable.
export default function SeshChallenges() {
  const { theme: t, ready } = useRandomTheme()
  const [pick, setPick] = useState(null)
  const [set, setSet] = useState('all')
  const [girl, setGirl] = useState(null)
  const [scaled, setScaled] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (BENCH[q.get('b')]) setPick(q.get('b'))
    if (GIRL[q.get('g')]) setGirl(q.get('g'))
    if (q.get('s') === '1') setScaled(true)
  }, [])
  useEffect(() => {
    const q = new URLSearchParams()
    if (pick) q.set('b', pick)
    if (girl) q.set('g', girl)
    if (scaled) q.set('s', '1')
    window.history.replaceState(null, '', q.toString() ? `?${q}` : window.location.pathname)
  }, [pick, girl, scaled])

  const bench = benchmarkFor(sundayOf())
  const shown = pick ? BENCH[pick] : bench
  const toRace = daysTo(RACE.date)
  const girls = set === 'all' ? GIRLS : GIRLS.filter((g) => g.set === set)
  const deal = () => {
    const pool = girls.filter((g) => g.id !== girl)
    const g = pool[Math.floor(Math.random() * pool.length)]
    setGirl(g.id)
    setTimeout(() => document.getElementById(`girl-${g.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <section className="px-[20px] md:px-[26px] pt-[32px] md:pt-[100px] pb-[32px] md:pb-[48px]">
        <h1 className={`${nichrome} text-[24px] md:text-[40px] desktop:text-[54px] leading-[1.15] tracking-[0.2px] max-w-[1340px]`}>
          Challenges. The home Hyrox we&apos;re training toward, and the CrossFit Girls for when Sunday needs a test.{' '}
          {toRace > 0 ? `${toRace} days to ${RACE.name}.` : ''}
        </h1>
      </section>

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <section className="px-[20px] md:px-[26px] pb-[32px] md:pb-[40px]">
          <SeshNav here="/sunday-sesh/challenges" t={t} />
        </section>

        <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
          <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[16px] mb-[24px] md:mb-[32px] max-w-[1100px]">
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
                {shown === bench ? 'This month\'s, for the first Sunday. ' : ''}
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

        <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
          <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[16px] max-w-[1340px]">
            <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>The Girls</h2>
            <div className="flex flex-wrap gap-[8px]">
              <Seg label="Rx or scaled" t={t} value={scaled} onChange={setScaled} options={[[false, 'Rx'], [true, 'Scaled']]} />
              <Btn t={t} solid onClick={deal}>Deal one 🎲</Btn>
            </div>
          </div>
          <p className="mt-[8px] opacity-70 max-w-[640px]">CrossFit&apos;s benchmark WODs, with notes on running them in this garage. Loads are men/women.</p>
          <div className="mt-[20px]">
            <Seg loose label="Set" t={t} value={set} onChange={setSet} options={[['all', 'All'], ...GIRL_SETS.map((s) => [s, s.replace(/^The /, '')])]} />
          </div>
          <div className="mt-[24px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[28px] max-w-[1340px]">
            {girls.map((g) => {
              const on = g.id === girl
              return (
                <div
                  key={g.id}
                  id={`girl-${g.id}`}
                  className="border-t pt-[14px] scroll-mt-[24px]"
                  style={{ borderColor: on ? t.ink : `${t.ink}40`, borderTopWidth: on ? 3 : 1 }}
                >
                  <button type="button" onClick={() => setGirl(on ? null : g.id)} className={`${ultra} text-[20px] md:text-[22px] leading-[1.1] text-left hover:opacity-80`}>
                    {g.name}
                  </button>
                  <ul className="mt-[8px] leading-[1.3]">
                    {(scaled ? g.scaled : g.rx).map((l, i) => (
                      <li key={i} className={i === 0 ? `${nichrome} italic opacity-80` : 'py-[1px]'}>{l}</li>
                    ))}
                  </ul>
                  <p className="mt-[8px] opacity-70 text-[15px]">Score: {g.score}</p>
                  {on && <p className="mt-[6px] text-[15px] max-w-[420px]">{g.note}</p>}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
