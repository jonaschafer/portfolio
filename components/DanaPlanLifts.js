'use client'

import { useState, useEffect } from 'react'
import DanaPlanHeader from './DanaPlanHeader'
import { PlanStatus } from './DanaPlanViewer'
import { PLAN_URL, getCurrentWeek } from '../lib/dana-plan-utils'
import { T, social, ultra, rule } from './planStyle'

// RPE view: plate math from lifts.json. The strength work itself lives on the
// /sunday-sesh boards.

const body = `${social} text-[16px] md:text-[17px] leading-[1.3] tracking-[0.17px]`

function Loads({ lift }) {
  return (
    <div>
      <h3 className={`${social} text-[20px] md:text-[21px] leading-[1.2] tracking-[0.21px]`}>
        {lift.name}
        {lift.oneRM && (
          <span className="opacity-60">
            {' '}
            · 1RM {lift.oneRM} lb{lift.oneRMNote ? `, ${lift.oneRMNote}` : ''}
          </span>
        )}
      </h3>
      <table className={`${body} w-full mt-[10px] tabular-nums`}>
        <thead>
          <tr className="text-left border-b" style={{ borderColor: T.ink }}>
            <th className="font-normal opacity-70 py-[6px] pr-[12px]">%</th>
            <th className="font-normal opacity-70 py-[6px] pr-[12px]">Weight</th>
            <th className="font-normal opacity-70 py-[6px] pr-[12px]">Plates</th>
            <th className="font-normal opacity-70 py-[6px] hidden sm:table-cell">Note</th>
          </tr>
        </thead>
        <tbody>
          {lift.loads.map((row, i) => (
            <tr key={i} className="border-b align-top" style={rule('26')}>
              <td className="py-[6px] pr-[12px]">{row.pct != null ? `${row.pct}%` : '–'}</td>
              <td className="py-[6px] pr-[12px]">{row.weight != null ? `${row.weight} lb` : '–'}</td>
              <td className="py-[6px] pr-[12px]">{row.plates || '–'}</td>
              <td className="py-[6px] hidden sm:table-cell opacity-70">{row.note || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function DanaPlanLifts() {
  const [planData, setPlanData] = useState(null)
  const [liftsData, setLiftsData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      fetch(PLAN_URL).then((r) => {
        if (!r.ok) throw new Error(r.statusText)
        return r.json()
      }),
      fetch('/dana-plan/lifts.json').then((r) => {
        if (!r.ok) throw new Error(r.statusText)
        return r.json()
      }),
    ])
      .then(([plan, lifts]) => {
        setPlanData(plan)
        setLiftsData(lifts?.lifts ?? [])
        setError(null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PlanStatus>Loading…</PlanStatus>
  if (error || !planData) return <PlanStatus error>{`Could not load the plate math. ${error || ''}`}</PlanStatus>

  const week = getCurrentWeek(planData)

  return (
    <div className="px-[20px] md:px-[26px] pb-[120px]">
      <DanaPlanHeader planData={planData} currentView="lifts" selectedWeek={week} />
      {liftsData.length > 0 && (
        <section className="border-t pt-[16px] md:pt-[20px]" style={rule()}>
          <div className="md:grid md:grid-cols-12 md:gap-x-[48px]">
            <div className="md:col-span-4 lg:col-span-3">
              <h2 className={`${ultra} text-[26px] md:text-[30px] leading-none tracking-[0.3px]`}>Plate math</h2>
              <p className={`${body} mt-[12px] max-w-[360px] opacity-70`}>Old 1RMs, so treat the top rows as history. Nothing above 80% in this plan.</p>
            </div>
            <div className="md:col-span-8 lg:col-span-9 mt-[24px] md:mt-0 grid grid-cols-1 lg:grid-cols-2 gap-x-[48px] gap-y-[40px]">
              {liftsData.map((l) => (
                <Loads key={l.id} lift={l} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
