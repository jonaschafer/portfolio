'use client'

import { useState } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import useRandomTheme from './useRandomTheme'
import { INSPO } from '../lib/sesh/generate'
import { STATIONS, HYROX, WARMUP_GENERAL, WARMUP_HIP, HIP_AFTER } from '../lib/sesh/data'
import { GLUTE_MED_BAND, GLUTE_MED_LOADED, ADDUCTORS, HIP_FLEXORS, WARM, HINGE, SQUAT, PULL, PRESS, CARRY_CORE } from '../lib/sesh/solo'
import { social, nichrome, ultra, Btn, PostLink, SeshHead, SeshSearch, FaveBtn, CopyBtn, copyText, useFaves, FavesOnly, faveCount } from './sesh/ui'

// /sunday-sesh/exercises: every move the boards deal, with a dose and a cue,
// grouped by what it's for. Right leg first, because that's where Tuesday and
// Thursday start. The single moves I bookmarked on Instagram (UpNote) are
// filed into the same groups, with a link to the post.
const dedupe = (list) => {
  const seen = new Set()
  return list.filter((x) => {
    const k = x.name.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
const extras = STATIONS.filter((s) => !s.hyrox).map((s) => ({ name: s.name, cue: s.cue }))
const GROUPS = [
  {
    id: 'leg',
    name: 'Right leg',
    note: 'In priority order: glute med, then adductors, then hip flexors. Right side first, then match the left.',
    parts: [
      ['Glute med, banded', GLUTE_MED_BAND],
      ['Glute med, loaded single leg', GLUTE_MED_LOADED],
      ['Adductors', ADDUCTORS],
      ['Hip flexors', HIP_FLEXORS],
    ],
  },
  {
    id: 'strength',
    name: 'Strength',
    note: 'RPE 7, no maxes. Loads come from the Strava log.',
    parts: [
      ['Hinge', dedupe([...HINGE, ...extras.filter((x) => /DL|swing/i.test(x.name))])],
      ['Squat + single leg', dedupe([...SQUAT, ...extras.filter((x) => /goblet|step|wall sit/i.test(x.name))])],
      ['Pull', PULL],
      ['Press', PRESS],
      ['Arms', []],
      ['Carry, grip + core', dedupe([...CARRY_CORE, ...extras.filter((x) => /suitcase|hang|sit ups/i.test(x.name))])],
    ],
  },
  {
    id: 'mobility',
    name: 'Warmup + mobility',
    note: 'Before and after. The hip ones come from the Back to 40 plan.',
    parts: [
      ['Warmup', WARMUP_GENERAL],
      ['Hip prep', dedupe([...WARMUP_HIP, ...WARM.thu.filter((x) => x.id === 'switch')])],
      ['Ankles + balance', []],
      ['After', HIP_AFTER],
    ],
  },
  {
    id: 'hyrox',
    name: 'Hyrox stations',
    note: 'The eight race stations, garage versions, in race order.',
    parts: [
      ['The eight', HYROX.map((s) => ({ name: s.name, dose: s.full ? `race: ${s.full} ${s.unit}` : '', cue: s.cue }))],
      ['Engine', []],
    ],
  },
]

// Bookmarked moves from UpNote: [name there, group, part, name here]. A name
// here that already exists just gets the post link added to it.
const FILE = [
  ['Glute bridge, bend hip marches', 'leg', 'Glute med, loaded single leg', 'glute bridge, bent-hip marches'],
  ['Glute ball', 'leg', 'Glute med, banded', 'glute ball'],
  ['Kneel lunge raise', 'leg', 'Hip flexors', 'kneeling lunge raise'],
  ['landmine RDL elevated, SL', 'leg', 'Glute med, loaded single leg', 'SL landmine RDL'],
  ['Copenhagen plank', 'leg', 'Adductors', 'Copenhagen plank, short lever'],
  ['Row @ 2:10 pace', 'hyrox', 'Engine', 'row @ 2:10 pace'],
  ['Med ball slams', 'hyrox', 'Engine', 'med ball slams'],
  ['Box jumps', 'hyrox', 'Engine', 'box jumps'],
  ['Thrusters, 2 DB', 'hyrox', 'The eight', 'DB thrusters'],
  ['Gladiator deadlift', 'strength', 'Hinge', 'gladiator DL'],
  ['Side lunge', 'strength', 'Squat + single leg', 'side lunge'],
  ['Lunges, 2 DB', 'strength', 'Squat + single leg', 'DB lunges'],
  ['Surrenders (Landmine)', 'strength', 'Squat + single leg', 'landmine surrenders'],
  ['landmine Squat lunge', 'strength', 'Squat + single leg', 'landmine squat to lunge'],
  ['landmine Hack squat (lean back)', 'strength', 'Squat + single leg', 'landmine hack squat'],
  ['landmine curtsy squat', 'strength', 'Squat + single leg', 'landmine curtsy squat'],
  ['landmine quads', 'strength', 'Squat + single leg', 'landmine quad moves'],
  ['landmine lunge (2nd)', 'strength', 'Squat + single leg', 'landmine lunge'],
  ['landmine squat press', 'strength', 'Squat + single leg', 'landmine squat press'],
  ['landmine 4 moves - SOTTS press', 'strength', 'Press', 'landmine SOTS press (4 moves)'],
  ['Arnold press', 'strength', 'Press', 'Arnold press'],
  ['Arm circuit: curl, hammer curl, raise, side raise, OH — 2 DB', 'strength', 'Arms', 'DB arm circuit: curl, hammer curl, front raise, side raise, overhead'],
  ['Weighted dead bugs', 'strength', 'Carry, grip + core', 'weighted dead bugs'],
  ['landmine abs', 'strength', 'Carry, grip + core', 'landmine abs'],
  ['Half-kneeling wood chops', 'strength', 'Carry, grip + core', 'half-kneeling wood chops'],
  ['Farmers variations', 'strength', 'Carry, grip + core', 'farmers carry variations'],
  ['Cass grip moves', 'strength', 'Carry, grip + core', 'grip moves'],
  ['Forearms', 'strength', 'Carry, grip + core', 'forearms'],
  ['Movement patterns', 'mobility', 'Warmup', 'movement patterns'],
  ['Ankles', 'mobility', 'Ankles + balance', 'ankle work'],
  ['SL balance (3 moves)', 'mobility', 'Ankles + balance', 'SL balance (3 moves)'],
]
for (const [from, gid, label, as] of FILE) {
  const src = INSPO.moves.find((m) => m.name === from)
  if (!src) continue
  const part = GROUPS.find((g) => g.id === gid).parts.find(([l]) => l === label)
  // Copy first: these lists are the generator's own (lib/sesh/solo.js).
  const list = (part[1] = [...part[1]])
  const at = list.findIndex((x) => x.name.toLowerCase() === as.toLowerCase())
  if (at >= 0) list[at] = { ...list[at], url: list[at].url || src.url }
  else list.push({ name: as, url: src.url })
}

// Hyrox stations live on /sunday-sesh/hyrox; the group stays here so
// bookmarked moves can be filed into it.
export const HYROX_GROUP = GROUPS.find((g) => g.id === 'hyrox')
const SHOWN = GROUPS.filter((g) => g.id !== 'hyrox')

export function Ex({ x, t, page = 'moves' }) {
  const [open, setOpen] = useState(false)
  const { isFave, toggle } = useFaves()
  const id = `${page}:${x.name.toLowerCase()}`
  const name = (
    <>
      <span className={x.cue ? 'underline decoration-dotted underline-offset-[4px]' : ''} style={{ textDecorationColor: `${t.ink}80` }}>
        {x.name}
      </span>
      {x.dose && <span className="opacity-70"> · {x.dose}</span>}
    </>
  )
  return (
    <li className="border-t py-[8px] flex items-start justify-between gap-[12px]" style={{ borderColor: `${t.ink}40` }}>
      <div>
      {x.cue ? (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="text-left hover:opacity-80">
          {name}
        </button>
      ) : (
        name
      )}
      {x.url && (
        <>
          <span className="opacity-70"> · </span>
          <PostLink url={x.url} t={t}>the post</PostLink>
        </>
      )}
      {open && x.cue && <p className="text-[15px] md:text-[16px] opacity-80 mt-[4px] max-w-[460px]">{x.cue}</p>}
      </div>
      <FaveBtn small on={isFave(id)} onClick={() => toggle(id, { page, name: x.name })} t={t} />
    </li>
  )
}

export default function SeshExercises() {
  const { theme: t, ready } = useRandomTheme()
  const [q, setQ] = useState('')
  const [favOnly, setFavOnly] = useState(false)
  const { faves } = useFaves()

  // Search matches the name, dose, cue or the part it sits in ("adductor").
  const needle = q.trim().toLowerCase()
  const hit = (x, label = '') => (!favOnly || faves[`moves:${x.name.toLowerCase()}`]) && (!needle || [x.name, x.dose, x.cue, label].some((v) => v && v.toLowerCase().includes(needle)))
  const groups = SHOWN.map((g) => ({
    ...g,
    parts: g.parts.map(([label, list]) => [label, list.filter((x) => hit(x, `${g.name} ${label}`))]).filter(([, list]) => list.length),
  })).filter((g) => g.parts.length)
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const sections = groups.map((g) => [g.id, g.name])

  return (
    <main style={{ backgroundColor: t.bg, color: t.ink, visibility: ready ? 'visible' : 'hidden' }}>
      <Navigation backgroundColor={t.bg} textColor={t.ink} />

      <div className={`${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`}>
        <SeshHead here="/sunday-sesh/exercises" t={t}>
          <SeshSearch value={q} onChange={setQ} t={t} placeholder="Search moves" />
          {sections.map(([id, name]) => (
            <Btn key={id} t={t} onClick={() => jump(id)}>{name}</Btn>
          ))}
          <FavesOnly on={favOnly} onChange={setFavOnly} t={t} count={faveCount(faves, 'moves')} />
        </SeshHead>

        {!sections.length && <p className="px-[20px] md:px-[26px] pb-[80px] opacity-70">{favOnly && !needle ? 'No faves yet. Tap the heart on a move.' : <>No moves match &ldquo;{q}&rdquo;.</>}</p>}

        {groups.map((g) => (
          <section key={g.id} id={g.id} className="px-[20px] md:px-[26px] pb-[56px] md:pb-[80px] scroll-mt-[200px]">
            <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>{g.name}</h2>
            <p className="mt-[8px] opacity-70 max-w-[640px]">{g.note}</p>
            <div className="mt-[20px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[48px] gap-y-[28px] max-w-[1340px]">
              {g.parts.map(([label, list]) => (
                <div key={label || g.id}>
                  <div className="flex items-center justify-between gap-[12px]">
                    <p className={`${nichrome} italic text-[18px] md:text-[19px]`}>{label || g.name}</p>
                    <CopyBtn small t={t} text={copyText(label || g.name, list.map((x) => (x.dose ? `${x.name}, ${x.dose}` : x.name)))} />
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
        ))}

      </div>

      <Footer colophon theme={t} />
    </main>
  )
}
