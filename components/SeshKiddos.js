'use client'

import { useEffect, useMemo, useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { kiddosBoard, kiddosText } from '../lib/sesh/kiddos'
import { social, ultra, Seg, Btn, Block, SeshHead, useFaves, FavesOnly, FavedBlocks, faveCount } from './sesh/ui'

// /sunday-sesh/kiddos: a board for working out with the kids (12 and 15),
// plus a friend and their dad sometimes. Pick how many, how long, reroll.
// ?n=&t=&r= make a board shareable.
const LENGTHS = [20, 30, 45]

export default function SeshKiddos() {
  const { theme: t, ready } = useRandomTheme()
  const [n, setN] = useState(3)
  const [minutes, setMinutes] = useState(30)
  const [roll, setRoll] = useState(0)
  const [copied, setCopied] = useState(false)
  const [day, setDay] = useState(null)
  const [favOnly, setFavOnly] = useState(false)
  const { faves } = useFaves()

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const qn = Number(q.get('n'))
    const qt = Number(q.get('t'))
    if (qn >= 2 && qn <= 5) setN(qn)
    if (LENGTHS.includes(qt)) setMinutes(qt)
    setRoll(Number(q.get('r')) || 0)
    const d = new Date()
    setDay(new Date(d.getFullYear(), d.getMonth(), d.getDate()))
  }, [])
  useEffect(() => {
    if (!day) return
    const q = new URLSearchParams()
    if (n !== 3) q.set('n', String(n))
    if (minutes !== 30) q.set('t', String(minutes))
    if (roll) q.set('r', String(roll))
    window.history.replaceState(null, '', q.toString() ? `?${q}` : window.location.pathname)
  }, [day, n, minutes, roll])

  const blocks = useMemo(() => (day ? kiddosBoard({ date: day, n, minutes, roll }) : []), [day, n, minutes, roll])
  const copy = async () => {
    await navigator.clipboard.writeText(kiddosText(day, blocks))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh/kiddos" t={t}>
          <Seg label="How many" t={t} value={n} onChange={(v) => { setN(v); setRoll(0) }} options={[2, 3, 4, 5].map((v) => [v, v])} />
          <Seg label="Length" t={t} value={minutes} onChange={(v) => { setMinutes(v); setRoll(0) }} options={LENGTHS.map((v) => [v, `${v} min`])} />
          <Btn t={t} onClick={() => setRoll(roll + 1)}>Reroll 🎲</Btn>
          <Btn t={t} solid onClick={copy}>{copied ? 'Copied' : 'Copy board'}</Btn>
          <FavesOnly on={favOnly} onChange={setFavOnly} t={t} count={faveCount(faves, 'kiddos')} />
        </SeshHead>

        {favOnly && <FavedBlocks page="kiddos" t={t} />}

        {!favOnly && day && (
          <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
            <div className="flex flex-wrap items-baseline gap-x-[16px] gap-y-[4px] mb-[16px]">
              <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>
                With the kids {day.getMonth() + 1}/{day.getDate()}
              </h2>
              <span className="opacity-70">~{minutes} min, {n} of us</span>
            </div>
            <p className="mb-[28px] md:mb-[36px] max-w-[640px] opacity-80">
              Fun first. Kids use the 20 lb bells and sandbag and the 10 lb DBs; grown-ups go heavier if they want. Something gets scored every time, and somebody wins.
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[40px] md:gap-y-[56px]">
              {blocks.map((b) => (
                <Block key={`${b.key}-${roll}-${n}-${minutes}`} b={b} t={t} page="kiddos" />
              ))}
            </ul>
            <p className="mt-[32px] opacity-70 max-w-[640px]">Tap an underlined move for a cue, or an i for how a block runs.</p>
          </section>
        )}
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
