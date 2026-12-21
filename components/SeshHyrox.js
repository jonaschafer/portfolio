'use client'

import { useEffect, useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { benchmarkFor, BENCH, sundayOf, daysTo } from '../lib/sesh/generate'
import { BENCHMARKS, RACE } from '../lib/sesh/data'
import { HYROX_GROUP, Ex } from './SeshExercises'
import { social, nichrome, ultra, Seg, Btn, SUBHEAD, SeshHead, CardActions, CopyBtn, copyText } from './sesh/ui'

// /sunday-sesh/hyrox: Hyrox-style training, pointed at Block Rox. The monthly
// benchmark (?b= to share one) and the stations: the eight race stations in
// garage form plus the engine moves, with bookmarked posts filed in.
export default function SeshHyrox() {
  const { theme: t, ready } = useRandomTheme()
  const [pick, setPick] = useState(null)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (BENCH[q.get('b')]) setPick(q.get('b'))
  }, [])
  useEffect(() => {
    window.history.replaceState(null, '', pick ? `?b=${pick}` : window.location.pathname)
  }, [pick])

  const bench = benchmarkFor(sundayOf())
  const shown = pick ? BENCH[pick] : bench
  const toRace = daysTo(RACE.date)
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh/hyrox" t={t}>
          <Btn t={t} onClick={() => jump('benchmark')}>Benchmark</Btn>
          <Btn t={t} onClick={() => jump('stations')}>Stations</Btn>
          {toRace > 0 && <span className="opacity-70 whitespace-nowrap px-[4px]">{toRace} days to {RACE.name}</span>}
        </SeshHead>

        <section id="benchmark" className="px-[20px] md:px-[26px] pb-[56px] md:pb-[80px] scroll-mt-[200px]">
          <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[16px] mb-[24px] md:mb-[32px] max-w-[1100px]">
            <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>Benchmark</h2>
            <Seg loose label="Benchmark" t={t} value={pick || bench.id} onChange={(v) => setPick(v === bench.id ? null : v)} options={BENCHMARKS.map((b) => [b.id, b.name])} />
          </div>
          <div className="border-t pt-[16px] md:pt-[20px] grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[48px] gap-y-[16px] max-w-[1100px]" style={{ borderColor: `${t.ink}40` }}>
            <div>
              <div className="flex items-start justify-between gap-[12px]">
                <p className={`${ultra} text-[20px] md:text-[24px] leading-[1.05]`}>{shown.name}</p>
                <CardActions page="hyrox" title={shown.name} lines={shown.lines} item={{ bench: shown.id }} t={t} />
              </div>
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
                Dec and Jan: Half Rox A. Feb: Half Rox B. Mar 7: the Block Rox practice run. Apr and May: Half Rox A and B again. Jun 6: Block Rox.
              </p>
            </div>
          </div>
        </section>

        <section id="stations" className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px] scroll-mt-[200px]">
          <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>Stations</h2>
          <p className="mt-[8px] opacity-70 max-w-[640px]">The eight Hyrox stations, garage versions, in race order. Block Rox uses six of them. Tap one for how to do it here.</p>
          <div className="mt-[20px] grid grid-cols-1 md:grid-cols-2 gap-x-[48px] gap-y-[28px] max-w-[1100px]">
            {HYROX_GROUP.parts.map(([label, list]) => (
              <div key={label}>
                <div className="flex items-center justify-between gap-[12px]">
                  <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>{label}</p>
                  <CopyBtn small t={t} text={copyText(label === 'The eight' ? 'Hyrox stations' : label, list.map((x) => x.name))} />
                </div>
                <ul className="mt-[8px]">
                  {list.map((x) => (
                    <Ex key={x.name} x={x} t={t} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
