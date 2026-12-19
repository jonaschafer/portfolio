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

export function Block({ b, t }) {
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

export function Wod({ w, t }) {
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


// Tab name as the h1, then the tabs. scroll={false} keeps the scroll position
// when switching tabs.
export const SESH_TABS = [
  ['/sunday-sesh', 'Weekly'],
  ['/sunday-sesh/saves', 'Insta saves'],
  ['/sunday-sesh/girls', 'Girls'],
  ['/sunday-sesh/exercises', 'Exercises'],
  ['/sunday-sesh/hyrox', 'Hyrox'],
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
