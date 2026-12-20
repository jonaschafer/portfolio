'use client'

import { useEffect, useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { GIRLS, GIRL_SETS, GIRL } from '../lib/sesh/girls'
import { social, nichrome, ultra, Seg, Btn, SeshHead, CardActions, useFaves, FavesOnly, faveCount } from './sesh/ui'

// /sunday-sesh/girls: the CrossFit Girls, back from v1, for when Sunday needs
// a test. ?g=<girl>&s=1 makes a pick shareable. (Was /sunday-sesh/challenges,
// which now redirects; its Hyrox half moved to /sunday-sesh/hyrox.)
export default function SeshGirls() {
  const { theme: t, ready } = useRandomTheme()
  const [set, setSet] = useState('all')
  const [girl, setGirl] = useState(null)
  const [scaled, setScaled] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (GIRL[q.get('g')]) setGirl(q.get('g'))
    if (q.get('s') === '1') setScaled(true)
  }, [])
  useEffect(() => {
    const q = new URLSearchParams()
    if (girl) q.set('g', girl)
    if (scaled) q.set('s', '1')
    window.history.replaceState(null, '', q.toString() ? `?${q}` : window.location.pathname)
  }, [girl, scaled])

  const { faves } = useFaves()
  const [favOnly, setFavOnly] = useState(false)
  // Faves key off the girl, so Rx and scaled share one heart.
  const girls = (set === 'all' ? GIRLS : GIRLS.filter((g) => g.set === set)).filter((g) => !favOnly || Object.values(faves).some((f) => f.page === 'girls' && f.girl === g.id))
  const deal = () => {
    const pool = girls.filter((g) => g.id !== girl)
    const g = pool[Math.floor(Math.random() * pool.length)]
    setGirl(g.id)
    setTimeout(() => document.getElementById(`girl-${g.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh/girls" t={t}>
          <Btn t={t} solid onClick={deal}>Deal one 🎲</Btn>
          <Seg label="Rx or scaled" t={t} value={scaled} onChange={setScaled} options={[[false, 'Rx'], [true, 'Scaled']]} />
          <Seg label="Set" t={t} value={set} onChange={setSet} options={[['all', 'All'], ...GIRL_SETS.map((s) => [s, s.replace(/^The /, '')])]} />
          <FavesOnly on={favOnly} onChange={setFavOnly} t={t} count={faveCount(faves, 'girls')} />
        </SeshHead>

        <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
          <p className="opacity-70 max-w-[640px]">CrossFit&apos;s benchmark WODs, with notes on running them in this garage. Loads are men/women.</p>
          <div className="mt-[24px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[28px] max-w-[1340px]">
            {girls.map((g) => {
              const on = g.id === girl
              return (
                <div
                  key={g.id}
                  id={`girl-${g.id}`}
                  className="border-t pt-[14px] scroll-mt-[200px]"
                  style={{ borderColor: on ? t.ink : `${t.ink}40`, borderTopWidth: on ? 3 : 1 }}
                >
                  <div className="flex items-start justify-between gap-[12px]">
                    <button type="button" onClick={() => setGirl(on ? null : g.id)} className={`${ultra} text-[20px] md:text-[22px] leading-[1.1] text-left hover:opacity-80`}>
                      {g.name}
                    </button>
                    <CardActions page="girls" title={g.name} lines={g.rx} copyLines={scaled ? g.scaled : g.rx} item={{ girl: g.id }} t={t} />
                  </div>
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
