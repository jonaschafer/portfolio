'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import DanaPlanHeader from './DanaPlanHeader'
import { PlanStatus } from './DanaPlanViewer'
import { useSeshLog } from './sesh/ui'
import { PLAN_URL, getCurrentWeek } from '../lib/dana-plan-utils'
import { progress, visible } from '../lib/sesh/progress'
import * as solo from '../lib/sesh/solo'
import { social, ultra, rule } from './planStyle'

// Fitness view: the strength side of the plan. What I'm training and in what
// order, how the week splits it, and how the boards build on my Strava log.
// The rules here describe lib/sesh/progress.js, so change them together.

const body = `${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`
const link = 'underline underline-offset-[3px]'

const GOALS = [
  ['Right leg', 'So the hip stays quiet as the miles go up. Glute med first (side walks, step-downs, single-leg work), then adductors (Copenhagen planks, twice a week), then hip flexors if there\'s time. Right side first, then match the left to it.'],
  ['Whole body strength', 'Deadlifts, squats, chest work.'],
  ['Rowing posture', 'Y and T raises, light and high rep, so my back stays up at the end of a 2k.'],
  ['Good for my body', 'Rows and overhead press.'],
  ['Vanity', 'Arms, chest, abs. No shame.'],
  ['Upkeep', 'Ankles (I roll them a lot), mobility, and lateral work, because running only goes one way.'],
]
const WEEK = [
  ['Tuesday', 'Right leg, then hinge and pull, then rowing posture. 30 to 40 min after the run.'],
  ['Thursday', 'Right leg, then squat and single leg, then arms, chest and abs. Legs stay moderate because the long run is three days out.'],
  ['Wednesday, Friday', '15 min of hip and knee work, plus one ankle move and one lateral move.'],
  ['Sunday', 'Long run, then the garage with the crew.'],
  ['Monday, Saturday', 'Off.'],
]
const LOOP = [
  ['The board', <>Every day in the plan links to its own <Link href="/sunday-sesh" className={link}>board</Link>, with the moves, sets, reps and weights.</>],
  ['The write-up', 'I do the workout and write it up on Strava.'],
  ['The read', 'Claude reads the write-up and pulls out each move: weight, reps and how it felt. It checks again at night in case I wrote it up late.'],
  ['The next one', 'The same day next week picks up from there, and my phone gets a note with what changed.'],
]
const RULES = [
  ['Normal', 'Add a rep. At the top of the range, go up a weight and start the reps over.'],
  ['Felt easy', 'Move up faster.'],
  ['Felt hard', 'Same thing again next time.'],
  ['Right leg is sore', 'Every leg move backs off a step.'],
  ['Forgot to write reps', 'The weight holds until I do.'],
  ['Same moves', 'A move sticks around for up to four weeks, so there\'s something to build on.'],
  ['Copenhagens', 'Short lever up to :30 a side, then long lever.'],
  ['Pull-ups', 'Barbell low on the J hooks, hanging under it with my butt just off the ground and heels out front. Feet move further away, then up on something, then slow negatives, then strict.'],
  ['Weeks 13 to 16', 'Squat and hinge weights hold so the running gets the recovery.'],
]
const WRITEUPS = ['Did the board, felt good', 'Step-downs 44#, 3x10. Copenhagens :25. RDL 35#s, 3x11, easy', 'Skipped the pull-ups. Goblet squats 44#, 3x9, hard']
const CHALLENGES = [
  ['A strict pull-up', ''],
  ['Cindy', 'Starting with 10 rounds.'],
  ['Mt. Tabor stairs', '30 repeats, with a weight vest.'],
  ['Block Rox', <><Link href="/sunday-sesh/block-rox" className={link}>Our neighborhood version of Hyrox</Link>. Practice run Mar 7, the real one Jun 6, 2027.</>],
]

const MOVES = Object.fromEntries(
  [solo.GLUTE_MED_BAND, solo.GLUTE_MED_LOADED, solo.ADDUCTORS, solo.HINGE, solo.SQUAT, solo.PULL, solo.PRESS, solo.PULLUP, solo.POSTURE, solo.ARMS.flat(), solo.CHEST, solo.ABS]
    .flat()
    .map((m) => [m.id, m.name]),
)
MOVES.pullup = 'strict pull ups'

function Section({ title, note, children }) {
  return (
    <section className="border-t pt-[16px] md:pt-[20px] pb-[48px] md:pb-[72px] md:grid md:grid-cols-12 md:gap-x-[48px]" style={rule()}>
      <div className="md:col-span-4 lg:col-span-3">
        <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>{title}</h2>
        {note && <p className={`${body} mt-[12px] max-w-[360px] opacity-70`}>{note}</p>}
      </div>
      <div className="md:col-span-8 lg:col-span-9 mt-[24px] md:mt-0">{children}</div>
    </section>
  )
}

function Rows({ rows, ordered }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List>
      {rows.map(([name, text], i) => (
        <li key={name} className={`${body} sm:grid sm:grid-cols-[200px_1fr] sm:gap-x-[24px] py-[10px] ${i ? 'border-t' : 'md:pt-0'}`} style={rule('26')}>
          <p className="text-[18px] md:text-[19px] leading-[1.2] tabular-nums">
            {ordered && <span className="opacity-60">{i + 1}. </span>}
            {name}
          </p>
          {text && <p className="mt-[2px] sm:mt-0 max-w-[620px]">{text}</p>}
        </li>
      ))}
    </List>
  )
}

const shortDay = (iso) => new Date(`${iso}T12:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

// Next dose for every move in the last two weeks of the log.
function Standing({ log }) {
  const d = new Date()
  const tomorrow = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  const recent = visible(log, tomorrow, 14)
  const ids = [...new Set(recent.flatMap((s) => s.moves.map((m) => m.id)))].filter((id) => MOVES[id])
  const next = progress(log, tomorrow)
  const rows = ids.filter((id) => next[id]).map((id) => ({ id, ...next[id], from: id }))
  if (!rows.length) return null
  return (
    <Section title="Where it stands" note={`From my Strava log. Last workout read: ${shortDay(recent[0].date)}.`}>
      <table className={`${body} w-full tabular-nums`}>
        <thead>
          <tr className="text-left border-b" style={rule()}>
            <th className="font-normal opacity-70 pb-[6px] pr-[12px]">Move</th>
            <th className="font-normal opacity-70 pb-[6px] pr-[12px]">Last</th>
            <th className="font-normal opacity-70 pb-[6px]">Next</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.from} className="border-b align-top" style={rule('26')}>
              <td className="py-[6px] pr-[12px]">{MOVES[r.from]}</td>
              <td className="py-[6px] pr-[12px] opacity-70">{r.was}</td>
              <td className="py-[6px]">
                {{ up: '↑ ', down: '↓ ', hold: '' }[r.move]}
                {next[r.from].id !== r.from ? `${MOVES[next[r.from].id]}, ` : ''}
                {r.dose}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}

export default function DanaPlanFitness() {
  const [planData, setPlanData] = useState(null)
  const [error, setError] = useState(null)
  const log = useSeshLog()

  useEffect(() => {
    fetch(PLAN_URL)
      .then((r) => {
        if (!r.ok) throw new Error(r.statusText)
        return r.json()
      })
      .then(setPlanData)
      .catch((e) => setError(e.message))
  }, [])

  if (error) return <PlanStatus error>{`Could not load the plan. ${error}`}</PlanStatus>
  if (!planData) return <PlanStatus>Loading…</PlanStatus>

  return (
    <div className="px-[20px] md:px-[26px] pb-[72px]">
      <DanaPlanHeader planData={planData} currentView="fitness" selectedWeek={getCurrentWeek(planData)} />
      <Section title="Overview">
        <div className={`${social} text-[20px] md:text-[24px] leading-[1.25] tracking-[0.2px] max-w-[760px] space-y-[14px]`}>
          <p>Each day in the plan has a focus and a board with the workout on it. I write up what I did on Strava, and next week's board builds on that.</p>
        </div>
      </Section>
      <Section title="What I'm training" note="In order.">
        <Rows rows={GOALS} ordered />
      </Section>
      <Section title="The week">
        <Rows rows={WEEK} />
      </Section>
      <Section title="How it works">
        <Rows rows={LOOP} ordered />
      </Section>
      <Section title="How it moves up">
        <Rows rows={RULES} />
      </Section>
      <Section title="What to write">
        <ul className={body}>
          {WRITEUPS.map((w, i) => (
            <li key={w} className={`py-[10px] ${i ? 'border-t' : 'md:pt-0'}`} style={rule('26')}>“{w}”</li>
          ))}
        </ul>
      </Section>
      <Standing log={log} />
      <Section title="Working toward" note="Something to point at besides more lifting.">
        <Rows rows={CHALLENGES} />
      </Section>
      <Section title="Still loose">
        <div className={`${body} max-w-[620px] space-y-[10px]`}>
          <p>Sunday boards don't read the log yet, so they don't know what we did last week.</p>
          <p>The running plan ends Feb 14. The strength side keeps going, and I haven't figured out what it wraps around next.</p>
        </div>
      </Section>
    </div>
  )
}
