// Solo boards: just me in the garage, door down. Built on the Back to 40 plan
// (/dana-plan-v2), not on the Sunday formats.
//
// Every solo board leads with the right leg, in priority order:
//   1. Glute med: a banded move and a loaded single-leg move, every session
//   2. Adductors: Copenhagen planks on Tuesday and Thursday (twice a week)
//   3. Hip flexors: psoas work once a week (Thursday), optional
// Then the day's compound lift, then one goal block (see the training approach
// doc, Dropbox health/fitness/training-approach.md):
//   Tue: hinge + pull (pull-up progression), then rowing posture (Y/T raises)
//   Thu: squat + single leg, then arms, chest and abs
//   PT days: glute med, plus ankles and lateral work
// Then an optional engine piece with no running, for Block Rox.
//
// Day of the week picks the board, because the plan does:
//   Tue: easy run + lift. Sunday hit legs, so pull, press and single leg.
//   Thu: hills + lift. Long run is 3 days out, so legs moderate.
//   Wed/Fri: PT, 15 min. Mon/Sat: off (PT board if you want one).
//   Sunday alone: the long run came first, so upper, carries and the plan's
//   Sunday add-ons.

//
// Doses come from the Strava log when there is one (progress.js).
import { progress, rung, keeps } from './progress'

// x(name, dose, cue): a line on the board.
const x = (id, name, dose, cue, extra = {}) => ({ id, name, dose, cue, ...extra })

const RIGHT_FIRST = 'Right side first, then match the left to it. Add a fourth set on the right.'

export const GLUTE_MED_BAND = [
  x('sidewalk', 'banded side walks', '3 × 15 steps each way', 'Band above the knees, stay low, toes forward. Lead with the right leg first, then come back leading with the left.'),
  x('monster', 'monster walks', '3 × 10 steps each way', 'Band at the ankles or above the knees, quarter squat, step out on the diagonal. Knees stay out over the toes.'),
  x('abduction', 'side-lying hip abduction', '3 × 12–15 per side', 'From the plan: heel slightly back, toes level or down, lift only as high as you can without the hip rolling back. Slow down.'),
  x('sidelift', 'side plank, top-leg lift', '3 × 8–10 per side', 'Hips high, lift the top leg without rolling back. Right leg on top is the glute med set.'),
]
export const GLUTE_MED_LOADED = [
  x('stepdown', 'step-downs', '3 × 8 per side, slow', 'Off the box with a DB or bell, 3 sec down, heel taps and back up. Knee tracks over the second toe.', { legs: 1 }),
  x('slrdl', 'SL KB RDL', '3 × 8 per side', 'Bell in the opposite hand, hinge on one leg, hips square to the floor. Slow lower.', { legs: 1 }),
  x('stepup', 'SL step ups', '3 × 6–8 per side', '24" box, whole foot on, drive through the heel, 3 sec down. No push off the back leg.', { legs: 2 }),
  x('slbridge', 'SL glute bridge', '3 × 12 per side', 'Bell or plate on the hip, other knee hugged in. Squeeze at the top for a beat.', { legs: 1 }),
  x('slbalance', 'SL balance + KB', '3 × :30 per side', 'Stand on one leg with a 20: halo, side to side, front to back. Hip stays level, the foot grips the floor.', { legs: 0 }),
  x('lmslrdl', 'SL landmine RDL', '3 × 8 per side', 'Bar end in the opposite hand, reach the back leg long. The bar helps the balance so the glute does the work.', { legs: 1 }),
]
export const ADDUCTORS = [
  x('copen-short', 'Copenhagen plank, short lever', '3 × :20–:30 per side', 'Side plank with the top knee on the bench, bottom leg hanging. When :30 feels easy, move to the foot on the bench (long lever).'),
  x('copen-long', 'Copenhagen plank, long lever', '3 × :15–:25 per side', 'Top foot on the bench, body straight, bottom leg free. Drop back to the knee if the groin talks.'),
  x('adduction', 'side-lying adduction', '3 × 15–20 per side', 'Lie on the right side, top foot planted in front, lift the bottom leg. Slow.'),
]
export const HIP_FLEXORS = [
  x('psoasmarch', 'seated banded hip flexor march', '3 × 20 per leg', 'Sit tall on the bench, band around the feet, lift one knee against it. Don\'t lean back.'),
  x('psoasplank', 'psoas plank', '3 × :30 per side', 'On your back, one foot on the bench, drive the other knee up and hold it past 90°. Low back stays down.'),
  x('kneeraise', 'hanging knee raises', '3 × 8', 'From the bar, knees up past the hips, slow down. No swinging.'),
]
// Plan warmup add-ons: Tue lift-offs, Thu hip switches.
export const WARM = {
  tue: [x('row', 'easy row', '3 min', 'Wake up, don\'t work.'), x('liftoff', '90/90 isometrics or lift-offs', '2 × 5', 'In 90/90, lift the back knee and foot without leaning. Right side matters most.')],
  thu: [x('row', 'easy row', '3 min', 'Wake up, don\'t work.'), x('switch', '90/90 hip switches', '2 × 10', 'Sit tall, rotate both knees side to side without hands if you can.')],
}

// Strength. Loads are from the Strava log and stay at RPE 7.
export const HINGE = [
  x('trapdl', 'trap bar DL', '3 × 8 @ ~115', 'Brace, push the floor away, stand tall. RPE 7, no grinding.', { legs: 2 }),
  x('kbrdl', 'DBL KB RDL', '3 × 10 @ 35s', 'Bells slide down the thighs, hips back, flat back.', { legs: 1 }),
  x('gladdl', 'gladiator DL', '3 × 5 per side @ 44', 'One bell beside one foot, deadlift it without leaning toward it. Grip and obliques.', { legs: 1 }),
]
export const SQUAT = [
  x('goblet', 'goblet squats', '3 × 8 @ 44', 'Bell at the chest, elbows inside the knees. Moderate.', { legs: 2 }),
  x('lmhack', 'landmine hack squat', '3 × 8', 'Lean back into the bar, feet a little forward, sit straight down.', { legs: 2 }),
]
export const PULL = [
  x('csrow', 'chest-supported DB row', '3 × 10 @ 20s', 'Chest on the incline bench, pull the bells to the hip pockets.'),
  x('lmrow', 'landmine T row', '3 × 10', 'Towel under the bar end for handles, hinge and row to the chest.'),
  x('pullup', 'pull ups', '3 × 5', 'Band if needed. Full hang to chin over.'),
  x('sarow', 'SA DB row', '3 × 8 per side @ 25', 'Hand on the bench, pull to the hip pocket.'),
  x('ringrow', 'ring rows', '3 × 10', 'Body straight, rings to the ribs.'),
]
export const PRESS = [
  x('incline', 'incline DB press', '3 × 8 @ 25s', 'Shoulder blades pinned, lower to the chest.'),
  x('lmpress', 'half-kneeling landmine press', '3 × 8 per side', 'Right knee down first. Squeeze that glute so the hip stays open.'),
  x('arnold', 'Arnold press', '3 × 10 @ 15s', 'Palms in at the bottom, rotate out on the way up.'),
  x('pushup', 'push ups', '3 × 12', 'Body in one line. Feet on the bench to make it harder.'),
]
export const CARRY_CORE = [
  x('suitcase', 'suitcase carry', '3 × 30–40m per side @ 44', 'From the plan. One bell, don\'t lean. Right hand loaded makes the left side work, then switch.'),
  x('pallof', 'pallof press', '3 × 8 per side, 2 sec hold', 'Band at chest height, press out and hold without rotating.'),
  x('deadbug', 'weighted dead bugs', '3 × 8 per side', 'Light DB in each hand, low back glued down.'),
  x('farmhold', 'farmers hold', '3 × :45 @ 44s', 'Stand tall in the garage, grip for the farmers carry.'),
]

// Pull-up progression, the Tuesday pull. Strict pull-up is a 2027 challenge.
export const PULLUP = [
  x('lowpull-near', 'on-ground pull ups, feet close', '3 × 5', 'Barbell low on the J hooks. Hang under it, butt just off the ground, feet flat out front with the knees bent. Pull the chest to the bar. Feet help as little as they can.'),
  x('lowpull-far', 'on-ground pull ups, feet far', '3 × 5', 'Same low bar, legs long and heels further out, so the arms take more. Chest to the bar, slow down.'),
  x('lowpull-up', 'on-ground pull ups, feet up', '3 × 5', 'Same bar, heels up on the box or bench. Raise the bar a notch if the butt touches.'),
  x('negatives', 'pull-up negatives', '4 × 3', 'Jump or step to chin over the bar, lower for 5 sec. Rest a full minute.'),
]
// The top rung, once the negatives are solid.
const STRICT = x('pullup', 'strict pull ups', '4 × 2', 'Full hang to chin over, no kip. Stop a rep short of failing.')
// Rowing posture: light, high rep, the stuff that keeps the back up on the erg.
export const POSTURE = [
  x('yraise', 'Y raises', '3 × 12', 'Chest on the incline bench, 5s or 10s, thumbs up, arms long to a Y. Light is right.'),
  x('traise', 'T raises', '3 × 12', 'Same bench, arms straight out to a T, squeeze the shoulder blades together.'),
  x('facepull', 'band face pulls', '3 × 15', 'Band at head height, pull to the eyebrows, elbows high, pause.'),
  x('pullapart', 'band pull-aparts', '3 × 20', 'Arms straight, pull the band to the chest, slow back.'),
  x('wraise', 'prone W raises', '3 × 10', 'On the bench, elbows bent to a W, squeeze down and back.'),
]
// Arms, chest, abs. 8 to 12 reps: add a rep each week, at 12 go up a weight.
export const ARMS = [
  [x('hammer', 'hammer curls', '3 × 8–12 @ 20s', 'Elbows pinned, no swing.'), x('ohtri', 'overhead DB triceps extension', '3 × 8–12 @ 25', 'One DB in both hands, elbows point up, lower behind the head.')],
  [x('curl', 'DB curls', '3 × 8–12 @ 20s', 'Turn the pinky up at the top, slow down.'), x('skull', 'DB skull crushers', '3 × 8–12 @ 15s', 'Flat bench, elbows still, bells to the temples.')],
  [x('kbcurl', 'KB curls', '3 × 8–12 @ 20', 'Bell hangs by the horns, slow down.'), x('cgpush', 'close-grip push ups', '3 × 8–12', 'Hands under the shoulders, elbows brush the ribs.')],
]
export const CHEST = [
  x('flatpress', 'DB bench press', '3 × 8–12 @ 35s', 'Shoulder blades pinned, lower to the chest.'),
  x('fly', 'DB flys', '3 × 10–12 @ 15s', 'Soft elbows, open wide, hug a tree on the way up.'),
  x('incline', 'incline DB press', '3 × 8–12 @ 25s', 'Bench on the low incline, lower to the upper chest.'),
  x('pushup', 'push ups', '3 × max, stop 2 short', 'Body in one line. Feet on the bench when 20 is easy.'),
]
export const ABS = [
  x('kneeraise', 'hanging knee raises', '3 × 8–12', 'No swinging, curl the hips up.'),
  x('hollow', 'hollow hold', '3 × :20–:30', 'Low back glued down, arms by the ears.'),
  x('trident', 'KB tridents', '3 × 10', 'The ab circuit favorite: around the world, chop, pass-through.'),
  x('deadbug', 'weighted dead bugs', '3 × 8 per side', 'Light DB in each hand, low back glued down.'),
]
// The plan's PT list, right hip and knee. The board is the one place it lives.
export const PT = [
  x('switch', '90/90 hip switches', '2 × 10', 'Sit tall, rotate both knees side to side without hands if you can.'),
  x('stepdown', 'step-downs', '2 × 10 per side, slow', 'Off the box, no weight on PT days. Knee tracks over the second toe.'),
  x('wallsit', 'wall sit', '3 × :45–:60', 'Thighs level, whole foot down, knees over the toes.'),
  x('slbridge', 'SL glute bridge', '2 × 12 per side', 'Other knee hugged in. Squeeze at the top for a beat.'),
]
// Ankles and lateral: PT days. Ankles roll a lot, and running is multi-plane.
export const ANKLES = [
  x('slbalance-eyes', 'SL balance, eyes closed', '3 × :30 per side', 'Barefoot. Hip stays level, the foot does the work.'),
  x('slantcalf', 'slant board calf raises', '3 × 15, 3 sec down', 'Steepest setting, all the way up, slow down. Single leg when it\'s easy.'),
  x('tib', 'tib raises', '3 × 20', 'Back against the wall, heels out, lift the toes.'),
  x('alphabet', 'ankle alphabet', '1 × per side', 'Trace A to Z with the big toe. Slow.'),
]
export const LATERAL = [
  x('latlunge', 'lateral lunges', '3 × 8 per side', 'Sit back into the hip, the other leg long. Goblet a 20 when bodyweight is easy.'),
  x('skater', 'skater hops', '3 × 8 per side', 'Land soft and stick it for a beat. Small and controlled.'),
  x('cossack', 'cossack squats', '3 × 6 per side', 'As deep as the hip lets you, heel down.'),
]

// Engine: Block Rox conditioning with the door down. Short, after the lifting.
const ENGINE = [
  { title: 'EMOM 8', lines: ['odd: 12 cal row', 'even: 10 DB thrusters @ 15s'], cue: 'Unbroken sets of 10 on the thrusters, the race strategy.' },
  { title: '3 rds for time', lines: ['500m row', '15 med ball slams', '10 KB swings @ 44'], cue: 'Steady, not all-out. You ran this morning.' },
  { title: 'EMOM 6', lines: ['10 DB thrusters @ 15s', 'rest the rest'], cue: 'Wall ball practice until there\'s a wall ball.' },
  { title: '2 rds', lines: ['1:00 band ski pulls', '250m row', ':45 farmers hold'], cue: 'Hyrox stations 1, 5 and 6 in small.' },
]

export const SOLO_DAYS = {
  2: { key: 'tue', name: 'Tuesday lift', what: 'After the run. Right leg, then hinge and pull (pull-up progression), then rowing posture. Copenhagen #1 of the week.', copen: true, flexor: false, legs: 1 },
  4: { key: 'thu', name: 'Thursday lift', what: 'After the hills. Right leg, then squat and single leg (moderate, the long run is three days out), then arms, chest and abs. Copenhagen #2, plus the weekly hip flexor work.', copen: true, flexor: true, legs: 2 },
  3: { key: 'pt', name: 'PT day', what: 'Row day in the plan, plus 15 min of PT: glute med first, then ankles and lateral work.', pt: true },
  5: { key: 'pt', name: 'PT day', what: 'Shakeout day in the plan, plus 15 min of PT: glute med first, then ankles and lateral work.', pt: true },
  1: { key: 'off', name: 'Rest day', what: 'Off in the plan. If you want to move, here\'s 15 min of right leg PT.', pt: true },
  6: { key: 'off', name: 'Rest day', what: 'Off in the plan. Walk Sadie, or do this 15 min of right leg PT.', pt: true },
  0: { key: 'sun', name: 'Sunday, solo', what: 'The long run came first, so the legs get the plan\'s Sunday add-ons and the rest is upper body, carries and a short row piece.', copen: false, flexor: false, legs: 0 },
}

const pick = (r, arr) => arr[Math.floor(r() * arr.length)]
const shuffle = (r, arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const toLines = (moves) => moves.map((m) => ({ text: `${m.dose} ${m.name}`, cue: m.cue }))

// The right leg list, same as the plan's (the plan points here for it).
// Tue: side walks, step-downs, Copenhagen. Thu: side-lying abduction, suitcase
// carry, Copenhagen, then the optional hip flexor move (the loaded single-leg
// work is in Thursday's superset). A reroll swaps the glute med moves.
const byId = (pool, id) => pool.find((m) => m.id === id)
function rightLeg(r, day, roll, copen) {
  const loaded = pick(r, GLUTE_MED_LOADED.filter((m) => (m.legs || 0) <= 1))
  const band = pick(r, GLUTE_MED_BAND)
  const flex = pick(r, HIP_FLEXORS)
  if (day.key === 'tue') return [roll ? band : byId(GLUTE_MED_BAND, 'sidewalk'), roll ? loaded : byId(GLUTE_MED_LOADED, 'stepdown'), copen]
  return [roll ? band : byId(GLUTE_MED_BAND, 'abduction'), byId(CARRY_CORE, 'suitcase'), copen, { ...flex, name: `${flex.name} (optional)` }]
}

function block(key, format, title, lines, what, extra = {}) {
  return { key, format, title, lines, what, group: extra.group || 'Solo.', ...extra }
}

export function soloBoard({ date, minutes = 30, roll = 0, warm = true, finisher = true, r, inspo, log = [] }) {
  const day = SOLO_DAYS[date.getDay()]
  const blocks = []
  const prog = progress(log, date)
  const changes = []
  // A move with its next dose from the log, noted for the "since last time" line.
  const dosed = (m, p = prog[m.id]) => {
    if (!p?.dose) return m
    changes.push({ name: m.name.replace(' (optional)', ''), dose: p.dose, move: p.move, was: p.was })
    return { ...m, dose: p.dose, cue: `${m.cue} Last logged ${p.was}.` }
  }
  const ladder = (pool, ids, start) => {
    const p = rung(log, date, ids, start)
    return dosed(byId(pool, p.id), p)
  }
  // Always deal first so a kept move never shifts the picks after it.
  const deal = (pool, has = (m) => [m.id]) => {
    const dealt = pick(r, pool)
    return (!roll && pool.find((m) => has(m).some((id) => keeps(log, date, id)))) || dealt
  }

  // PT and rest days: one 15 min block, glute med first.
  if (day.pt) {
    const moves = [...PT, pick(r, ANKLES), pick(r, LATERAL), x('roll', 'foam roll outer quad + TFL, kneeling TFL stretch', '60 s each', 'The outer-knee ache lives here.')]
    blocks.push(block('pt', 'Right leg PT', '15 min: hip, knee, ankle, lateral', toLines(moves), `${RIGHT_FIRST} Then an ankle move (they roll a lot) and a lateral one, for running in more than one direction. No Copenhagens today, those are Tuesday and Thursday.`, { group: 'Straight sets, short rest.' }))
    return { blocks, day, total: 15, changes }
  }

  if (warm && day.key !== 'sun') {
    blocks.push(block('warm', 'Warmup', 'Warmup, 5 min', toLines(WARM[day.key]), 'From the plan\'s add-ons. The run already warmed you up, this just wakes the hip.'))
  }

  // A. Right leg, always first.
  const rl = day.key === 'sun'
    ? [x('sidelift', 'side plank, top-leg lift', '3 × 8–10 per side', 'From the plan\'s Sunday add-ons. Hips high.'), x('slrdl', 'SL RDL or step-ups', '3 × 8, slow lower', 'Light. The long run already loaded the legs.'), GLUTE_MED_BAND[0]]
    : rightLeg(r, day, roll, ladder(ADDUCTORS, ['copen-short', 'copen-long'], 'copen-short')).map((m) => (m.id.startsWith('copen') ? m : dosed(m)))
  const rlWhat = `Priority order: glute med, then adductors${day.flexor ? ', then hip flexors' : ''}. ${RIGHT_FIRST}${day.copen ? ' Copenhagen: stay on the short lever until :30 a side is easy, then go long lever.' : ''}${day.flexor ? ' Hip flexors are the optional one: skip them if the time\'s tight.' : ''}`
  blocks.push(block('right', 'Right leg first', 'A. Right leg', toLines(rl), rlWhat, { group: 'Straight sets, 45–60 sec rest. About 12 min.' }))

  // B. The day's compound lift. C. The day's goal block.
  if (inspo) {
    blocks.push(block('inspo', 'From the saves', `B. ${inspo.title}`, inspo.lines.map((t) => ({ text: t })), 'A saved WOD, after the right leg work. Keep it at RPE 7, the run came first.', { url: inspo.url, source: inspo.source }))
  } else if (day.key === 'sun') {
    const moves = [pick(r, PULL), pick(r, PRESS), pick(r, CARRY_CORE)]
    blocks.push(block('strength', 'Strength', 'B. Circuit, 3 rds', moves.map((m) => ({ text: `${m.dose.replace(/^3 × /, '')} ${m.name}`, cue: m.cue })), 'Upper body and a carry. The long run already did the legs.', { group: '3 rounds through, rest 60–90 sec. About 12 min.' }))
  } else {
    const rounds = minutes >= 30 ? 3 : 2
    const compound = day.key === 'tue'
      ? [dosed(deal(HINGE)), ladder([...PULLUP, STRICT], ['lowpull-near', 'lowpull-far', 'lowpull-up', 'negatives', 'pullup'], 'lowpull-near')]
      : [dosed(deal(SQUAT)), dosed(deal(GLUTE_MED_LOADED.filter((m) => m.id === 'stepup' || m.id === 'lmslrdl')))]
    blocks.push(
      block(
        'strength',
        day.key === 'tue' ? 'Hinge + pull' : 'Squat + single leg',
        `B. Superset, ${rounds} rds`,
        compound.map((m) => ({ text: `${m.dose.replace(/^\d × /, '')} ${m.name}`, cue: m.cue })),
        day.key === 'tue'
          ? 'The heavy part. The pull is the pull-up progression: strict pull-up is a 2027 goal. RPE 7 to 8, breathe out through the hard part, no grinding.'
          : 'Legs stay moderate, the long run is three days out. RPE 7, breathe out through the hard part.',
        { group: `${rounds} rounds, rest 90 sec. About ${rounds * 4} min.` },
      ),
    )
    if (minutes >= 30) {
      const mixed = day.key === 'tue' ? shuffle(r, POSTURE) : []
      const posture = roll ? mixed : [...mixed.filter((m) => keeps(log, date, m.id)), ...mixed.filter((m) => !keeps(log, date, m.id))]
      const goal = day.key === 'tue'
        ? { name: 'Rowing posture', title: 'C. Rowing posture', moves: posture.slice(0, minutes >= 40 ? 3 : 2).map((m) => dosed(m)), what: 'Light and high rep. This is what keeps the back up through the back half of a 2k.' }
        : { name: 'Arms, chest, abs', title: 'C. Arms, chest, abs', moves: [...deal(ARMS, (p) => p.map((m) => m.id)), deal(CHEST), ...(minutes >= 40 ? [deal(ABS)] : [])].map((m) => dosed(m)), what: 'The vanity block. 8 to 12 reps: add a rep each week, and when every set hits 12, go up a weight.' }
      blocks.push(block('goal', goal.name, goal.title, goal.moves.map((m) => ({ text: `${m.dose.replace(/^3 × /, '')} ${m.name}`, cue: m.cue })), goal.what, { group: `${goal.moves.length > 2 ? 'Circuit' : 'Superset'}, 3 rounds, short rest. About 8 min.` }))
    }
  }

  // C. Engine, no running.
  if (finisher && (minutes >= 40 || day.key === 'sun')) {
    const e = pick(r, ENGINE)
    blocks.push(block('engine', 'Engine', `${blocks.some((b) => b.key === 'goal') ? 'D' : 'C'}. ${e.title}`, e.lines.map((t) => ({ text: t })), `Block Rox prep with the door down. ${e.cue}`, { group: 'Optional. Skip it if the run was hard.' }))
  }

  return { blocks, day, total: minutes, changes }
}
