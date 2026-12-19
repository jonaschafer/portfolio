// Solo boards: just me in the garage, door down. Built on the Back to 40 plan
// (/dana-plan-v2), not on the Sunday formats.
//
// Every solo board leads with the right leg, in priority order:
//   1. Glute med: a banded move and a loaded single-leg move, every session
//   2. Adductors: Copenhagen planks on Tuesday and Thursday (twice a week)
//   3. Hip flexors: psoas work once a week (Thursday), optional
// Then a short strength block inside the plan's lift guardrails (hinge or
// squat, a pull, a press, a carry or core move, RPE 7, no maxes), then an
// optional engine piece with no running so Hyrox prep keeps ticking.
//
// Day of the week picks the board, because the plan does:
//   Tue: easy run + lift. Sunday hit legs, so pull, press and single leg.
//   Thu: hills + lift. Long run is 3 days out, so legs moderate.
//   Wed/Fri: PT, 15 min. Mon/Sat: off (PT board if you want one).
//   Sunday alone: the long run came first, so upper, carries and the plan's
//   Sunday add-ons.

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
  x('stepdown', 'step-downs', '3 × 8 per side, slow', 'Off the box with a 35 lb DB, 3 sec down, heel taps and back up. Knee tracks over the second toe.', { legs: 1 }),
  x('slrdl', 'SL KB RDL', '3 × 8 per side', '44 in the opposite hand, hinge on one leg, hips square to the floor. Slow lower.', { legs: 1 }),
  x('stepup', 'SL step ups', '3 × 6–8 per side', '24" box, whole foot on, drive through the heel, 3 sec down. No push off the back leg.', { legs: 2 }),
  x('slbridge', 'SL glute bridge', '3 × 12 per side', 'Plate or a 20 on the hip, other knee hugged in. Squeeze at the top for a beat.', { legs: 1 }),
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

// Engine: Hyrox conditioning with the door down. Short, after the lifting.
const ENGINE = [
  { title: 'EMOM 8', lines: ['odd: 12 cal row', 'even: 10 DB thrusters @ 15s'], cue: 'Unbroken sets of 10 on the thrusters, the race strategy.' },
  { title: '3 rds for time', lines: ['500m row', '15 med ball slams', '10 KB swings @ 44'], cue: 'Steady, not all-out. You ran this morning.' },
  { title: 'EMOM 6', lines: ['10 DB thrusters @ 15s', 'rest the rest'], cue: 'Wall ball practice until there\'s a wall ball.' },
  { title: '2 rds', lines: ['1:00 band ski pulls', '250m row', ':45 farmers hold'], cue: 'Hyrox stations 1, 5 and 6 in small.' },
]

export const SOLO_DAYS = {
  2: { key: 'tue', name: 'Tuesday lift', what: 'After the easy run. Sunday hit legs, so pull, press and single leg. Copenhagen #1 of the week.', copen: true, flexor: false, legs: 1 },
  4: { key: 'thu', name: 'Thursday lift', what: 'After the hills. The long run is three days out, so legs stay moderate. Copenhagen #2, plus the weekly hip flexor work.', copen: true, flexor: true, legs: 2 },
  3: { key: 'pt', name: 'PT day', what: 'Row day in the plan, plus 15 min of right hip and knee PT. This is that PT, led by the glute med.', pt: true },
  5: { key: 'pt', name: 'PT day', what: 'Shakeout day in the plan, plus 15 min of PT. This is that PT, led by the glute med.', pt: true },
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

// Tue: one banded + one loaded glute med move, then the Copenhagen.
// Thu: the plan's side-lying abduction, a second banded move at 30+ min,
// one loaded move, the Copenhagen, then the optional hip flexor move.
function rightLeg(r, day, minutes) {
  const loaded = pick(r, GLUTE_MED_LOADED.filter((m) => (m.legs || 0) <= 1))
  if (day.key === 'tue') return [pick(r, GLUTE_MED_BAND.filter((m) => m.id !== 'abduction')), loaded, ADDUCTORS[0]]
  const moves = [GLUTE_MED_BAND.find((m) => m.id === 'abduction')]
  if (minutes >= 30) moves.push(pick(r, GLUTE_MED_BAND.filter((m) => m.id === 'sidewalk' || m.id === 'monster')))
  const flex = pick(r, HIP_FLEXORS)
  moves.push(loaded, ADDUCTORS[0], { ...flex, name: `${flex.name} (optional)` })
  return moves
}

function block(key, format, title, lines, what, extra = {}) {
  return { key, format, title, lines, what, group: extra.group || 'Solo.', ...extra }
}

export function soloBoard({ date, minutes = 30, roll = 0, warm = true, finisher = true, r, inspo }) {
  const day = SOLO_DAYS[date.getDay()]
  const blocks = []

  // PT and rest days: one 15 min block, glute med first.
  if (day.pt) {
    const band = shuffle(r, GLUTE_MED_BAND).slice(0, 2)
    const loaded = pick(r, GLUTE_MED_LOADED.filter((m) => (m.legs || 0) <= 1))
    const moves = [...band, loaded, x('wallsit', 'wall sit', '3 × :45–:60', 'Thighs parallel. From the plan\'s PT.'), x('roll', 'foam roll outer quad + TFL, kneeling TFL stretch', '60 s each', 'The outer-knee ache lives here.')]
    blocks.push(block('pt', 'Right leg PT', '15 min, glute med first', toLines(moves), `${RIGHT_FIRST} No Copenhagens today, those are Tuesday and Thursday.`, { group: 'Straight sets, short rest.' }))
    return { blocks, day, total: 15 }
  }

  if (warm && day.key !== 'sun') {
    blocks.push(block('warm', 'Warmup', 'Warmup, 5 min', toLines(WARM[day.key]), 'From the plan\'s add-ons. The run already warmed you up, this just wakes the hip.'))
  }

  // A. Right leg, always first.
  const rl = day.key === 'sun'
    ? [x('sidelift', 'side plank, top-leg lift', '3 × 8–10 per side', 'From the plan\'s Sunday add-ons. Hips high.'), x('slrdl', 'SL RDL or step-ups', '3 × 8, slow lower', 'Light. The long run already loaded the legs.'), GLUTE_MED_BAND[0]]
    : rightLeg(r, day, minutes)
  const rlWhat = `Priority order: glute med, then adductors${day.flexor ? ', then hip flexors' : ''}. ${RIGHT_FIRST}${day.copen ? ' Copenhagen: stay on the short lever until :30 a side is easy, then go long lever.' : ''}${day.flexor ? ' Hip flexors are the optional one: skip them if the time\'s tight.' : ''}`
  blocks.push(block('right', 'Right leg first', 'A. Right leg', toLines(rl), rlWhat, { group: 'Straight sets, 45–60 sec rest. About 12 min.' }))

  // B. Strength, sized to the time left. Pull and press always; legs per the day.
  const strengthMoves = []
  strengthMoves.push(pick(r, PULL))
  strengthMoves.push(pick(r, PRESS))
  if (day.key === 'thu') strengthMoves.push(pick(r, [...HINGE, SQUAT[0]]))
  if (day.key === 'tue' && minutes >= 30) strengthMoves.push(pick(r, HINGE.filter((m) => m.legs <= 1)))
  // Thursday's plan add-ons include the suitcase carry.
  if (minutes >= 30 || day.key === 'sun') strengthMoves.push(day.key === 'thu' ? CARRY_CORE[0] : pick(r, CARRY_CORE))

  if (inspo) {
    blocks.push(block('inspo', 'From the saves', `B. ${inspo.title}`, inspo.lines.map((t) => ({ text: t })), 'A saved WOD, after the right leg work. Keep it at RPE 7, the run came first.', { url: inspo.url, source: inspo.source }))
  } else {
    const rounds = minutes >= 30 ? 3 : 2
    blocks.push(
      block(
        'strength',
        'Strength',
        `B. ${strengthMoves.length > 2 ? 'Circuit' : 'Superset'}, ${rounds} rds`,
        strengthMoves.map((m) => ({ text: `${m.dose.replace(/^3 × /, '')} ${m.name}`, cue: m.cue })),
        'Inside the plan\'s guardrails: a pull, a press, legs only as the day allows, a carry or core move. RPE 7, breathe out through the hard part, no maxes.',
        { group: `${rounds} rounds through, rest 60–90 sec between rounds. About ${rounds * 4} min.` },
      ),
    )
  }

  // C. Engine, no running.
  if (finisher && (minutes >= 40 || day.key === 'sun')) {
    const e = pick(r, ENGINE)
    blocks.push(block('engine', 'Engine', `C. ${e.title}`, e.lines.map((t) => ({ text: t })), `Hyrox prep with the door down. ${e.cue}`, { group: 'Optional. Skip it if the run was hard.' }))
  }

  return { blocks, day, total: minutes }
}
