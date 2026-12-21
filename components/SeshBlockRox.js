'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { THEMES, setThemeIcon } from '../lib/themes'
import { BLOCK_ROX as B } from '../lib/sesh/blockrox'
import { social, nichrome, ultra, Seg, Btn, PostLink, SeshHead, CardActions } from './sesh/ui'

// /sunday-sesh/block-rox: the neighborhood Hyrox, families welcome. Two views:
// Grown-ups (format, how it runs, sled gear) and Kids at
// /sunday-sesh/block-rox/kids, a printable family sheet with both versions of
// every step, to check off in order. That one's the link to send people.
const H2 = ({ children }) => <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>{children}</h2>
const Sub = ({ children }) => <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>{children}</p>

// 100m and 200m get a street landmark.
const whereOf = (dose) => B.where[parseInt(dose, 10)] && /m$/.test(dose) ? B.where[parseInt(dose, 10)] : ''
const kidLine = (k) => `${k.dose} ${k.name}${k.load ? ` @ ${k.load}` : ''}`
const bigLine = (s) => `${s.dose} ${s.name}${s.load && s.load !== 'bodyweight' ? ` @ ${s.load}` : ''}`
// One sheet per family. Family k starts at station k and wraps around, so with
// one rower and one trap bar, no two families are on the same station.
export const FAMILIES = B.stations.length
const stepsFor = (fam) =>
  B.stations.map((_, i) => (i + fam - 1) % B.stations.length).flatMap((si, i) => {
    const s = B.stations[si]
    return [
      { id: `run-${i}`, run: true, big: `${B.run} run or ride`, kid: `${B.run} run or ride, together` },
      { id: `st-${si}`, n: i + 1, big: bigLine(s), bigNote: whereOf(s.dose), kid: kidLine(s.kid), cue: [whereOf(s.kid.dose), s.kid.cue].filter(Boolean).join(' ') },
    ]
  })

// Race day, loud. Plus the countdown and the March practice run.
const toDate = (iso) => new Date(`${iso}T08:00:00`)
const longDate = (iso) => toDate(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const shortDate = (iso) => toDate(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const daysUntil = (iso) => Math.ceil((toDate(iso) - new Date()) / 86400000)

function DateBanner({ t }) {
  const [now, setNow] = useState(null)
  useEffect(() => setNow(true), [])
  if (!B.date) return null
  const d = now ? daysUntil(B.date) : null
  const p = now && B.practice ? daysUntil(B.practice) : null
  return (
    <section className="px-[20px] md:px-[26px] pb-[40px] md:pb-[64px]">
      <div className="border-y-[3px] py-[20px] md:py-[28px]" style={{ borderColor: t.ink }}>
        <p className={`${nichrome} italic text-[18px] md:text-[22px]`}>Block Rox is on</p>
        <p className={`${ultra} text-[56px] md:text-[104px] desktop:text-[136px] leading-[0.92] tracking-[0.5px] mt-[6px]`}>
          {longDate(B.date).replace(/, \d{4}$/, '')}
        </p>
        <p className="mt-[12px] text-[18px] md:text-[22px] leading-[1.25] tabular-nums">
          {toDate(B.date).getFullYear()}, 8am, from our driveway.{d != null && d > 0 && <> <span className={`${ultra}`}>{d} days</span> to go.</>}
          {d === 0 && <> <span className={`${ultra}`}>Today.</span></>}
        </p>
        {B.practice && (
          <p className="mt-[16px] max-w-[720px] text-[16px] md:text-[18px] leading-[1.3]">
            <span className={`${ultra}`}>Practice run: {shortDate(B.practice)}.</span> The full thing, same order, same sheets, at a Sunday sesh. Write your time down so June has something to beat.
            {p != null && p > 0 && <span className="opacity-70 tabular-nums"> {p} days out.</span>}
          </p>
        )}
      </div>
    </section>
  )
}

function SubTabs({ view, t }) {
  return (
    <div className="flex" role="tablist" aria-label="Block Rox version">
      {[['grownups', 'Grown-ups', '/sunday-sesh/block-rox'], ['kids', 'Kids', '/sunday-sesh/block-rox/kids']].map(([v, label, href], i) => {
        const on = v === view
        return (
          <Link
            key={v}
            href={href}
            scroll={false}
            role="tab"
            aria-selected={on}
            className={`h-[38px] px-[12px] border flex items-center ${i ? '-ml-px rounded-r-[4px]' : 'rounded-l-[4px]'}`}
            style={{ borderColor: t.ink, background: on ? t.ink : 'transparent', color: on ? t.bg : t.ink }}
          >
            {label}
          </Link>
        )
      })}
    </div>
  )
}

// The family sheet: one per family, printed. Grown-ups' column, kids' column,
// a box to check for each. Checks also save on this device, per family.
function Sheet({ fam, t, printing }) {
  const key = `blockrox-sheet-${fam}`
  const [done, setDone] = useState({})
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(key) || '{}'))
    } catch {}
  }, [key])
  const flip = (k) => {
    const next = { ...done, [k]: !done[k] }
    setDone(next)
    localStorage.setItem(key, JSON.stringify(next))
  }
  const steps = stepsFor(fam)
  const rule = { borderColor: `${t.ink}40` }
  const Box = ({ k, label }) => (
    <button
      type="button"
      onClick={() => flip(k)}
      aria-pressed={Boolean(done[k])}
      aria-label={`Done: ${label}`}
      className="sheet-box w-[26px] h-[26px] shrink-0 border-2 rounded-[4px] flex items-center justify-center text-[16px] leading-none"
      style={{ borderColor: t.ink, background: done[k] && !printing ? t.ink : 'transparent', color: t.bg }}
    >
      {done[k] && !printing ? '✓' : ''}
    </button>
  )
  return (
    <div className="family-sheet">
      <div className="flex items-start justify-between gap-[12px]">
        <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>Block Rox, family {fam}</h2>
        <div className="sheet-hide">
          <CardActions page="blockrox-kids" title={`Block Rox, family ${fam}`} lines={steps.map((x) => x.kid)} t={t} />
        </div>
      </div>
      <p className="mt-[10px] max-w-[640px]">
        {B.date && <><span className={ultra}>{longDate(B.date)}, 8am.</span>{' '}</>}Everyone starts together. Go top to bottom on this sheet (it starts at station {fam}, so families aren&apos;t on the same gear) and check each box when it&apos;s done. Kids run or ride and stick together. Whoever finishes a station first cheers on the rest until the next run or ride. No winners, no losers, just done.
      </p>
      <p className="mt-[14px] sheet-only">Family: ______________________________</p>
      <div className="mt-[20px] grid grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)] gap-x-[12px] md:gap-x-[20px] items-end pb-[6px]">
        <span />
        <span className={`${nichrome} italic opacity-80`}>Grown-ups</span>
        <span className={`${nichrome} italic opacity-80`}>Kids</span>
      </div>
      <ol>
        {steps.map((x) => (
          <li key={x.id} className="border-t py-[10px] grid grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)] gap-x-[12px] md:gap-x-[20px] items-start" style={rule}>
            <span className="tabular-nums opacity-70 pt-[2px]">{x.run ? '' : x.n}</span>
            <div className="flex items-start gap-[10px]">
              <Box k={`${x.id}-big`} label={x.big} />
              <div>
                <span className={x.run ? 'opacity-80' : 'text-[17px] md:text-[18px]'}>{x.big}</span>
                {x.bigNote && <p className="sheet-cue text-[14px] md:text-[15px] opacity-70 mt-[2px]">{x.bigNote}</p>}
              </div>
            </div>
            <div className="flex items-start gap-[10px]">
              <Box k={`${x.id}-kid`} label={x.kid} />
              <div>
                <span className={x.run ? 'opacity-80' : 'text-[17px] md:text-[18px]'}>{x.kid}</span>
                {x.cue && <p className="sheet-cue text-[14px] md:text-[15px] opacity-70 mt-[2px]">{x.cue}</p>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className="border-t pt-[12px] mt-[4px] opacity-80" style={rule}>
        All checked? High fives. That&apos;s Block Rox.
      </p>
      <div className="sheet-hide mt-[24px]">
        <Btn t={t} onClick={() => { setDone({}); localStorage.removeItem(key) }}>Clear checks</Btn>
      </div>
    </div>
  )
}

// Print: each family's sheet fits one letter page.
const SHEET_CSS = `
        .sheet-only { display: none; }
        @media print {
          @page { size: letter; margin: 10mm 12mm; }
          body * { visibility: hidden !important; }
          #family-sheets, #family-sheets * { visibility: visible !important; color: #000 !important; }
          #family-sheets { position: absolute; left: 0; top: 0; width: 100%; padding: 0; background: #fff; font-size: 12px; line-height: 1.25; }
          #family-sheets .family-sheet { break-after: page; break-inside: avoid; }
          #family-sheets .family-sheet:last-child { break-after: auto; }
          #family-sheets h2 { font-size: 22px !important; }
          #family-sheets .family-sheet > p { margin-top: 6px !important; font-size: 12px !important; }
          #family-sheets li { padding-top: 8px !important; padding-bottom: 8px !important; border-color: #999 !important; }
          #family-sheets li span, #family-sheets li div { font-size: 15px !important; }
          #family-sheets .sheet-cue { font-size: 12px !important; margin-top: 1px !important; }
          #family-sheets .sheet-box { width: 20px !important; height: 20px !important; border-width: 1.5px !important; background: #fff !important; border-color: #000 !important; }
          #family-sheets p { border-color: #999 !important; }
          .sheet-hide { display: none !important; }
          .sheet-only { display: block; }
        }
`

// Pick a family (?f=1–6 is the permalink), or print every family's sheet,
// one per page.
function FamilySheets({ t, fam, printAll }) {
  return (
    <section id="family-sheets" className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px] max-w-[900px]">
      {printAll ? (
        Array.from({ length: FAMILIES }, (_, i) => <Sheet key={i} fam={i + 1} t={t} printing />)
      ) : (
        <Sheet key={fam} fam={fam} t={t} />
      )}
      <style dangerouslySetInnerHTML={{ __html: SHEET_CSS }} />
    </section>
  )
}

// Block Rox always wears the grey and blue theme, so printouts and links look the same.
const BLUE = [THEMES.find((x) => x.bg === '#F2F2F2')]

export default function SeshBlockRox({ view = 'grownups' }) {
  const { theme: t, ready } = useRandomTheme(BLUE)
  useEffect(() => {
    document.documentElement.style.setProperty('--page-bg', BLUE[0].bg)
    document.documentElement.style.setProperty('--page-ink', BLUE[0].ink)
    setThemeIcon(BLUE[0])
  }, [])
  const [fam, setFam] = useState(1)
  const [printAll, setPrintAll] = useState(false)
  useEffect(() => {
    const f = Number(new URLSearchParams(window.location.search).get('f'))
    if (f >= 1 && f <= FAMILIES) setFam(f)
  }, [])
  const pickFam = (f) => {
    setFam(f)
    window.history.replaceState(null, '', `?f=${f}`)
  }
  // Render every sheet, print, then go back to the one.
  useEffect(() => {
    if (!printAll) return
    const id = setTimeout(() => {
      window.print()
      setPrintAll(false)
    }, 100)
    return () => clearTimeout(id)
  }, [printAll])
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const r = B.roster
  const rule = { borderColor: `${t.ink}40` }

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh/block-rox" t={t}>
          <SubTabs view={view} t={t} />
          {view === 'kids' ? (
            <>
              <Seg label="Family" t={t} value={fam} onChange={pickFam} options={Array.from({ length: FAMILIES }, (_, i) => [i + 1, `Family ${i + 1}`])} />
              <Btn t={t} onClick={() => window.print()}>Print this one</Btn>
              <Btn t={t} solid onClick={() => setPrintAll(true)}>Print all {FAMILIES}</Btn>
            </>
          ) : (
            <>
              <Btn t={t} onClick={() => jump('format')}>Format</Btn>
              <Btn t={t} onClick={() => jump('plan')}>How it runs</Btn>
              <Btn t={t} onClick={() => jump('sled')}>Sled gear</Btn>
              <span className="opacity-70 whitespace-nowrap px-[4px]">{r.in} in{r.maybe ? `, ${r.maybe} maybe` : ''}</span>
            </>
          )}
        </SeshHead>

        <DateBanner t={t} />
        {view === 'kids' && <FamilySheets t={t} fam={fam} printAll={printAll} />}
        {view !== 'kids' && (
        <>

        <section id="format" className="px-[20px] md:px-[26px] pb-[56px] md:pb-[80px] scroll-mt-[200px] max-w-[1100px]">
          <div className="flex items-center justify-between gap-[12px]">
            <H2>Format</H2>
            <CardActions
              page="blockrox"
              title="Block Rox"
              lines={B.stations.flatMap((s) => [`${B.run} run or ride`, bigLine(s)])}
              t={t}
            />
          </div>
          <p className="mt-[8px] opacity-70 max-w-[640px]">
            Like the race: a {B.run} run or ride, then a station, six times. Six stations, the ones we have gear for. Kids do their own version alongside:{' '}
            <Link href="/sunday-sesh/block-rox/kids" className="underline underline-offset-[4px]">the family sheet</Link>. {B.date ? `${longDate(B.date)}, with a practice run ${shortDate(B.practice)}.` : 'Date TBD.'}
          </p>
          <ol className="mt-[20px]">
            {B.stations.map((s, i) => [
              <li key={`run-${i}`} className="border-t py-[8px] flex gap-[12px] opacity-70" style={rule}>
                <span className="w-[22px] shrink-0" />
                <span>
                  {B.run} run <span className="text-[15px]">(or bike)</span>
                </span>
              </li>,
              <li key={s.name} className="border-t py-[10px] flex gap-[12px]" style={rule}>
                <span className="tabular-nums opacity-70 w-[22px] shrink-0">{i + 1}</span>
                <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-x-[32px] gap-y-[4px] w-full">
                  <div>
                    <p className="text-[18px] md:text-[20px] leading-[1.2]">
                      {s.dose} {s.name}
                    </p>
                    {s.load && <p className="opacity-70">{s.load}</p>}
                  </div>
                  <div className="text-[15px] md:text-[16px]">
                    <p>{[whereOf(s.dose), s.cue].filter(Boolean).join(' ')}</p>
                    <p className="opacity-70 mt-[2px]">Gear: {s.gear}</p>
                  </div>
                </div>
              </li>,
            ])}
            <li className="border-t border-b py-[10px] flex gap-[12px] opacity-70" style={rule}>
              <span className="w-[22px]" />
              <span>Stop the clock after the thrusters. Six 1ks in all.</span>
            </li>
          </ol>
        </section>

        <section id="plan" className="px-[20px] md:px-[26px] pb-[56px] md:pb-[80px] scroll-mt-[200px] max-w-[1100px]">
          <H2>How it runs</H2>
          <p className="mt-[8px] opacity-70 max-w-[640px]">Not a race. Everyone finishes, nobody wins.</p>
          <ol className="mt-[16px] max-w-[720px]">
            {[
              ['Everyone starts together', 'One go, all families, first run or ride. No stagger.'],
              ['Go in order, your order', 'Each family gets its own printed sheet that starts at a different station and wraps around, so families never land on the same gear. Run or ride, station, top to bottom, and nobody has to ask what\'s next.'],
              ['Mark it done', 'Check the box after every run or ride and every station. Grown-ups and kids each have a column.'],
              ['Kids stick together', 'They run or ride the loop as a group and do the kids\' version of the same station.'],
              ['Finish first? Cheer', 'Whoever finishes a station first cheers on the rest until the next run or ride.'],
              ['More families than stations?', 'Six sheets for six stations. A seventh family doubles up on a sheet and goes a station behind, or splits the meters at the rower with their partner.'],
            ].map(([k, v], i) => (
              <li key={k} className="border-t py-[10px] grid md:grid-cols-[220px_minmax(0,1fr)] gap-x-[24px]" style={rule}>
                <p>
                  <span className="tabular-nums opacity-70">{i + 1}. </span>
                  {k}
                </p>
                <p className="opacity-80">{v}</p>
              </li>
            ))}
          </ol>
          <div className="mt-[28px]">
            <Sub>Who&apos;s in</Sub>
            <p className="mt-[6px]">
              {r.in} grown-ups so far, {r.maybe} maybe, {r.unlikely} unlikely. {B.riders} riding. Kids on top of that.
            </p>
          </div>
        </section>

        <section id="sled" className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px] scroll-mt-[200px] max-w-[1100px]">
          <H2>Sled gear</H2>
          <p className="mt-[8px] opacity-70 max-w-[640px]">The two race stations we can&apos;t do yet. Buy, make, or skip; Block Rox works without them.</p>
          <div className="mt-[20px] grid md:grid-cols-2 gap-x-[48px] gap-y-[28px]">
            {B.sled.map((x) => (
              <div key={x.name} className="border-t pt-[12px]" style={rule}>
                <p className={`${ultra} text-[20px] md:text-[22px] leading-[1.1]`}>{x.name}</p>
                <ul className="mt-[10px]">
                  {x.options.map((o) => (
                    <li key={o.label} className="py-[3px]">
                      {o.url ? (
                        <PostLink url={o.url} t={t}>{o.label}</PostLink>
                      ) : (
                        o.label
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-[10px] text-[15px] md:text-[16px]">
                  <span className={`${nichrome} italic`}>The driveway: </span>
                  {x.driveway}
                </p>
              </div>
            ))}
          </div>
        </section>
        </>
        )}
      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
