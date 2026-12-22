'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { addLiveSaves } from '../../lib/sesh/generate'

// Shared bits for the /sunday-sesh pages: today, saves, challenges.
export const social = "font-['Social_Condensed','Haas_Grot_Disp',sans-serif]"
export const nichrome = "font-['Nichrome','Haas_Grot_Disp',sans-serif] font-normal"
export const ultra = "font-['Nichrome','Arial_Black',sans-serif] font-black"

export function Seg({ options, value, onChange, t, label, loose }) {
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

export function Btn({ children, onClick, t, solid }) {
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

export function InfoDot({ open, onClick, t, label }) {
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


// ---- Faves + copy ----------------------------------------------------------
// Faves work like the personal log: a round heart, red when on, and a heart
// in the pinned bar that shows faves only. Stored on this device
// (localStorage) as a snapshot, so a faved board survives rerolls.
const FAVE_KEY = 'sesh-faves'
const FAVE_RED = '#FF000F'
const readFaves = () => {
  try {
    return JSON.parse(localStorage.getItem(FAVE_KEY) || '{}')
  } catch {
    return {}
  }
}
export function useFaves() {
  const [faves, setFaves] = useState({})
  useEffect(() => {
    setFaves(readFaves())
    const sync = () => setFaves(readFaves())
    window.addEventListener('storage', sync)
    window.addEventListener('sesh-faves', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('sesh-faves', sync)
    }
  }, [])
  const toggle = (id, item) => {
    const next = readFaves()
    if (next[id]) delete next[id]
    else next[id] = { ...item, faved: Date.now() }
    localStorage.setItem(FAVE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('sesh-faves'))
  }
  return { faves, isFave: (id) => Boolean(faves[id]), toggle }
}
// A stable id from a page and the card's content.
export const faveId = (page, title, lines) => {
  const str = `${title}|${lines.join('|')}`
  let h = 0
  for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) | 0
  return `${page}:${(h >>> 0).toString(36)}`
}

export function FaveBtn({ on, onClick, t, small }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={on ? 'Unfave' : 'Fave'}
      className={`${small ? 'w-[30px] h-[30px] text-[16px]' : 'w-[38px] h-[38px] text-[19px]'} shrink-0 rounded-full border leading-none flex items-center justify-center active:scale-[0.94] transition-colors`}
      style={{ borderColor: on ? FAVE_RED : `${t.ink}60`, color: on ? FAVE_RED : t.ink }}
    >
      {on ? '♥' : '♡'}
    </button>
  )
}
// The pinned-bar toggle: faves only.
export function FavesOnly({ on, onChange, t, count }) {
  return (
    <span className="inline-flex items-center gap-[6px]">
      <button
        type="button"
        onClick={() => onChange(!on)}
        aria-pressed={on}
        aria-label="Show faves only"
        className="w-[38px] h-[38px] shrink-0 rounded-full border text-[19px] leading-none flex items-center justify-center active:scale-[0.94] transition-colors"
        style={{ borderColor: on ? FAVE_RED : t.ink, color: on ? FAVE_RED : t.ink }}
      >
        {on ? '♥' : '♡'}
      </button>
      {count > 0 && <span className="tabular-nums opacity-70">{count}</span>}
    </span>
  )
}

// Plain text for texting someone: the headline and the moves. No cues, no
// "how it works", no links.
export const copyText = (title, lines) => [title, ...lines.filter(Boolean)].join('\n')
export function CopyBtn({ text, t, small }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(typeof text === 'function' ? text() : text)
    setDone(true)
    setTimeout(() => setDone(false), 1400)
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`${small ? 'h-[30px] px-[10px] text-[15px]' : 'h-[38px] px-[12px]'} shrink-0 rounded-full border active:scale-[0.97] transition-opacity hover:opacity-80`}
      style={{ borderColor: `${t.ink}60`, color: t.ink }}
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  )
}
// Heart + copy, side by side, for the top right of a card.
export function CardActions({ page, title, lines, copyLines, item, t, small = true }) {
  const { isFave, toggle } = useFaves()
  const id = faveId(page, title, lines)
  return (
    <div className="flex items-center gap-[6px] shrink-0">
      <CopyBtn text={copyText(title, copyLines || lines)} t={t} small={small} />
      <FaveBtn on={isFave(id)} onClick={() => toggle(id, { page, title, lines, ...item })} t={t} small={small} />
    </div>
  )
}

// Sub-heads inside a saved WOD ("warm up", "finisher") read as labels.
export const SUBHEAD = /^(warm ?up|stations?\b.*|ab finisher|finisher|then, in order:)$/i

export function Line({ l, t }) {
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
      {l.url && (
        <>
          <span className="opacity-70"> · </span>
          <PostLink url={l.url} t={t}>saved</PostLink>
        </>
      )}
      {open && <p className="text-[15px] md:text-[16px] opacity-80 mt-[4px] mb-[6px] max-w-[420px]">{l.cue}</p>}
    </li>
  )
}

export function PostLink({ url, t, children }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-[4px] hover:opacity-80" style={{ textDecorationColor: `${t.ink}80` }}>
      {children}
    </a>
  )
}

const blockSnap = (b) => ({ key: b.key, format: b.format, title: b.title, label: b.label, lines: b.lines, what: b.what, group: b.group, url: b.url || null, source: b.source || null })
export function Block({ b, t, page = 'board' }) {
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
        <div className="flex items-center gap-[6px]">
          <CardActions page={page} title={b.title} lines={b.lines.map((l) => l.text)} item={{ block: blockSnap(b) }} t={t} />
          <InfoDot open={open} onClick={() => setOpen(!open)} t={t} label={`How ${b.format} works`} />
        </div>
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

export function Wod({ w, t }) {
  return (
    <div id={w.code ? `save-${w.code}` : undefined} className="border-t pt-[14px] scroll-mt-[24px]" style={{ borderColor: `${t.ink}40` }}>
      {w.thumb && (
        <a href={w.url} target="_blank" rel="noopener noreferrer">
          <img src={w.thumb} alt="" className="mb-[10px] w-[96px] h-[128px] object-cover" loading="lazy" />
        </a>
      )}
      <div className="flex items-start justify-between gap-[12px]">
        <p className={`${ultra} text-[18px] md:text-[20px] leading-[1.1]`}>{w.title}</p>
        <CardActions page="saves" title={w.title} lines={w.lines} item={{ wid: w.id }} t={t} />
      </div>
      <ul className="mt-[8px] leading-[1.3]">
        {w.lines.map((l, i) => (
          <li key={i} className={SUBHEAD.test(l) ? `${nichrome} italic pt-[6px] opacity-80` : 'py-[1px]'}>{l}</li>
        ))}
      </ul>
      <p className="mt-[8px] opacity-70 text-[15px]">
        {w.source}
        {w.done && ' · done ✓'}
        {w.fit && ` · ${w.fit === 'solo' ? 'solo only' : 'crew-able'}`}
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


// Faves-only view for the board pages (Weekly, Kiddos): every faved block
// from that page, newest first.
export function FavedBlocks({ page, t }) {
  const { faves } = useFaves()
  const list = Object.values(faves).filter((f) => f.page === page && f.block).sort((a, b) => b.faved - a.faved)
  return (
    <section className="px-[20px] md:px-[26px] pb-[80px] md:pb-[120px]">
      <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px] mb-[24px] md:mb-[32px]`}>Faves</h2>
      {list.length ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[40px] md:gap-y-[56px]">
          {list.map((f) => (
            <Block key={f.faved} b={f.block} t={t} page={page} />
          ))}
        </ul>
      ) : (
        <p className="opacity-70">No faves yet. Tap the heart on a block you liked.</p>
      )}
    </section>
  )
}
export const faveCount = (faves, page) => Object.values(faves).filter((f) => f.page === page).length

// Tab name as the h1, then the tabs. scroll={false} keeps the scroll position
// when switching tabs.
export const SESH_TABS = [
  ['/sunday-sesh', 'Weekly'],
  ['/sunday-sesh/saves', 'Insta saves'],
  ['/sunday-sesh/girls', 'Girls'],
  ['/sunday-sesh/exercises', 'Exercises'],
  ['/sunday-sesh/block-rox', 'Block Rox'],
  ['/sunday-sesh/hyrox', 'Hyrox'],
  ['/sunday-sesh/kiddos', 'Kiddos'],
]
export function SeshHead({ here, t, children }) {
  const name = SESH_TABS.find(([href]) => href === here)?.[1]
  return (
    <>
      <section className="px-[20px] md:px-[26px] pt-[32px] md:pt-[100px] pb-[20px] md:pb-[28px]">
        <h1 className={`${ultra} text-[40px] md:text-[64px] leading-none tracking-[0.3px]`}>{name}</h1>
      </section>
      <div id="sesh-bar-anchor" />
      {/* Tabs plus the page's own sub nav stay pinned under the site nav. */}
      <div className="sticky top-[58px] md:top-[67px] z-40 px-[20px] md:px-[26px] py-[12px] mb-[28px] md:mb-[36px] border-b" style={{ backgroundColor: t.bg, borderColor: `${t.ink}40` }}>
        <nav className="flex gap-[8px] overflow-x-auto md:flex-wrap -mx-[20px] px-[20px] md:mx-0 md:px-0 [scrollbar-width:none] [&>*]:shrink-0" aria-label="Sunday sesh">
          {SESH_TABS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              scroll={false}
              aria-current={here === href ? 'page' : undefined}
              className="h-[38px] px-[12px] rounded-[4px] border flex items-center active:scale-[0.97] transition-opacity hover:opacity-80"
              style={{ borderColor: t.ink, background: here === href ? t.ink : 'transparent', color: here === href ? t.bg : t.ink }}
            >
              {label}
            </Link>
          ))}
        </nav>
        {children && <div className="mt-[10px] flex items-center gap-[8px] overflow-x-auto md:flex-wrap -mx-[20px] px-[20px] md:mx-0 md:px-0 [scrollbar-width:none] [&>*]:shrink-0">{children}</div>}
      </div>
    </>
  )
}

export function SeshSearch({ value, onChange, t, placeholder }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => {
        onChange(e.target.value)
        // Filtering shrinks the page, so pull the results back under the bar.
        requestAnimationFrame(() => {
          const top = document.getElementById('sesh-bar-anchor')?.offsetTop
          const nav = document.querySelector('nav.fixed')?.offsetHeight || 0
          if (top != null && window.scrollY > top - nav) window.scrollTo({ top: top - nav })
        })
      }}
      placeholder={placeholder}
      aria-label={placeholder}
      className="h-[38px] w-[170px] md:w-[240px] px-[12px] rounded-[4px] border bg-transparent outline-none placeholder:text-current placeholder:opacity-60"
      style={{ borderColor: t.ink, color: t.ink }}
    />
  )
}

// Instagram saves shared from the phone (lib/sesh/ingest.js), merged into
// SAVED_WODS once loaded. Returns how many came back, so pages can re-render.
// Past strength sessions, for the solo boards' next doses. Empty until loaded.
export function useSeshLog() {
  const [log, setLog] = useState([])
  useEffect(() => {
    fetch('/api/sesh/log')
      .then((r) => r.json())
      .then((rows) => Array.isArray(rows) && setLog(rows))
      .catch(() => {})
  }, [])
  return log
}

export function useLiveSaves() {
  const [live, setLive] = useState(0)
  useEffect(() => {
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
            fit: s.wod.fit || null,
            focus: s.wod.focus || null,
            moves: s.wod.moves || [],
            done: Boolean(s.done_at),
            created: s.created_at,
          })),
        )
        setLive(rows.length || -1)
      })
      .catch(() => setLive(-1))
  }, [])
  return live
}
