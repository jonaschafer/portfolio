// /sunday-sesh v2: Hyrox-style prep for the garage, pointed at Block Rox. The generator in ./generate.js
// deals from these. v1 (five shapes, landmine stations, the Girls) lives in
// ./v1 and at /sunday-sesh/v1.
//
// Flip these when the gear shows up and the board swaps the stand-ins out.
export const HAS = {
  sled: false, // push sled; until then: wall drives + goblet squats
  wallball: false, // 14 lb wall ball; until then: DB thrusters
  ski: false, // no SkiErg; band ski pulls stand in
}

// The target: Block Rox, the neighborhood event (HYROX Portland dropped Dec 21,
// 2026). Its date and the March practice run live in ./blockrox.js.
import { BLOCK_ROX } from './blockrox'
export const RACE = { name: 'Block Rox', date: BLOCK_ROX.date, practice: BLOCK_ROX.practice, where: 'our driveway' }

// Engines go between stations. Runs only happen on Sundays with the crew
// (the garage can't sit open while one person runs a 1k). Weekdays swap them.
// amt: the dose for one round of compromised rounds; chipper and benchmark
// doses scale from it.
const e = (id, name, amt, unit, cue, extra = {}) => ({ id, name, amt, unit, cue, ...extra })
export const ENGINES = {
  run: e('run', 'run', 400, 'm', 'Out the driveway and back. Hold the pace you could hold for all eight in May, not today\'s best.', { out: true }),
  row: e('row', 'row', 500, 'm', 'Legs, hips, arms. Sit around a 2:10 split and keep it there; this is the run you can do with the door down.'),
  slam: e('slam', 'med ball slams', 20, 'reps', 'Ball overhead, slam with the whole body, squat to pick it up. Breathe out on the slam.'),
  bandski: e('bandski', 'band ski pulls', 60, 'sec', 'Band over the pull-up bar, arms long overhead, hinge and drive the hands to the hips. The SkiErg stand-in.'),
  burpee: e('burpee', 'burpees', 10, 'reps', 'Chest to the floor, jump at the top. Steady, not sprinting.'),
  jacks: e('jacks', 'jumping jacks', 40, 'reps', 'Everyone at once, no gear. Keeps the heart rate up between stations.'),
}
// Crew boards don't run (runs are where people get hurt), so the engine is
// the one rower plus things everyone can do at the same time.
export const CREW_ENGINES = ['row', 'burpee', 'bandski', 'jacks', 'slam']
// Non-runners bike about 3× the run distance.
export const BIKE_NOTE = 'No running today? Bike about 3× the distance, or row it.'

// Stations. hyrox: the eight race stations in garage form, in race order.
// knee: lunges, jumps and quad-heavy pushes, trimmed when legs already ran.
// amt is one round's worth; `full` is the race dose.
const s = (id, name, amt, unit, cue, extra = {}) => ({ id, name, amt, unit, cue, ...extra })
export const STATIONS = [
  s('ski', HAS.ski ? 'SkiErg' : 'band ski pulls', 60, 'sec', 'Band over the pull-up bar, hinge and pull to the hips. Race station 1 is 1,000m on a SkiErg, about 4 min.', { hyrox: 1, full: 240 }),
  s('push', HAS.sled ? 'sled push' : 'wall drives + goblet squats', HAS.sled ? 12.5 : 2, HAS.sled ? 'm' : 'rds', HAS.sled ? 'Hands low on the handles, body at 45°, short choppy steps. Don\'t stop mid-lane; restarting is the hardest part.' : 'Per round: :30 wall drives (hands on the garage wall, lean at 45°, drive the knees) then 10 goblet squats @ 44. Same angle and legs-and-lungs burn as a sled push.', { hyrox: 2, full: HAS.sled ? 50 : 4, knee: true }),
  s('pull', 'KB rows + sumo high pulls', 2, 'rds', 'Per round: 10/10 KB rows, then 10 sumo high pulls with the 44. The sled pull stand-in: back, grip and a low hinge. Race is 4 × 12.5m.', { hyrox: 3, full: 4 }),
  s('bbj', 'burpee broad jumps', 8, 'reps', 'Chest to the ground, step or jump up, broad jump forward. Land soft. Race is 80m, about 50 reps.', { hyrox: 4, full: 50, knee: true, out: true }),
  s('rowst', 'row', 500, 'm', 'Race station 5 is 1,000m. Settle into a pace you can hold, the farmers carry is next.', { hyrox: 5, full: 1000 }),
  s('farmers', 'farmers carry', 50, 'm', 'Trap bar loaded to ~105, or the 44s. Tall, quick steps. Race is 200m at 2 × 53 lb.', { hyrox: 6, full: 200, out: true }),
  s('lunge', 'sandbag lunges', 20, 'm', '52 lb bag on the shoulders (the 20 to scale), back knee touches every rep. Race is 100m. Knee says no? Goblet squats instead.', { hyrox: 7, full: 100, knee: true, out: true }),
  s('wallball', HAS.wallball ? 'wall balls' : 'DB thrusters', 20, 'reps', HAS.wallball ? '14 lb ball to the 10 ft mark. Sets of 10 with short breaks from the start beats going to failure.' : 'Two 15s, squat and drive them overhead. Sets of 10 with 10 to 15 sec breaks, starting from the first set. Race is 100 wall balls.', { hyrox: 8, full: 100 }),

  // Hyrox-adjacent: grip, hinge, legs, core.
  s('swing', 'KB swings', 20, 'reps', '44 lb bell. Hike it back, snap the hips. Plan the sets (25/25) before the grip decides for you.'),
  s('goblet', 'goblet squats', 15, 'reps', 'Bell at the chest, elbows inside the knees.'),
  s('suitcase', 'suitcase carry', 30, 'm', 'One 44, one side, switch halfway. Don\'t lean.', { out: true }),
  s('hang', 'dead hang', 30, 'sec', 'Grip for the farmers carry and sled pull. Just hang.'),
  s('trapdl', 'trap bar DL', 8, 'reps', 'Brace, push the floor away. Moderate weight, this is a station, not a max.'),
  s('gladdl', 'gladiator DL', 5, 'side', 'One heavy bell beside one foot, deadlift it without leaning toward it.'),
  s('slrdl', 'SL KB RDL', 6, 'side', 'Bell in the opposite hand, hinge on one leg, hips square. Right hip work.'),
  s('stepup', 'SL step ups', 6, 'side', 'Whole foot on the box, 3 sec down. Knee tracks over the toes.'),
  s('situp', 'sit ups', 20, 'reps', 'Feet weighted under a bell.'),
  s('wallsit', 'wall sit', 45, 'sec', 'Thighs parallel. The quads-on-fire feeling from the sled, without the sled.'),
]
// Moves bookmarked from Instagram (UpNote), dosed as stations so the crew
// boards deal them alongside the race stations. post: the UpNote name, for the link.
const sv = (id, name, amt, unit, cue, post, extra = {}) => ({ id, name, amt, unit, cue, post, saved: true, ...extra })
export const SAVED_STATIONS = [
  sv('lm-squatpress', 'landmine squat press', 8, 'side', 'Bar at the shoulder, squat, drive up and press in one move.', 'landmine squat press', { knee: true }),
  sv('lm-hack', 'landmine hack squat', 10, 'reps', 'Bar at the chest, lean back into it, sit deep.', 'landmine Hack squat (lean back)', { knee: true }),
  sv('lm-curtsy', 'landmine curtsy squat', 6, 'side', 'Cross the back leg behind, sit straight down.', 'landmine curtsy squat', { knee: true }),
  sv('lm-sots', 'landmine SOTS press', 8, 'side', 'Half kneeling, press the bar up and across. Ribs down.', 'landmine 4 moves - SOTTS press'),
  sv('lm-abs', 'landmine rainbows', 8, 'side', 'Arms long, bar from hip to hip over the head. Hips stay square.', 'landmine abs'),
  sv('surrender', 'landmine surrenders', 5, 'side', 'Kneel down one knee at a time and back up, bar at the chest.', 'Surrenders (Landmine)', { knee: true }),
  sv('arnold', 'Arnold press', 10, 'reps', 'DBs at the chin, palms in, rotate out as you press.', 'Arnold press'),
  sv('sidelunge', 'side lunge', 6, 'side', 'Sit into one hip, other leg straight. Goblet hold if it\'s easy.', 'Side lunge', { knee: true }),
  sv('dblunge', 'DB lunges', 8, 'side', 'Two DBs at the sides, back knee kisses the floor.', 'Lunges, 2 DB', { knee: true }),
  sv('chop', 'half-kneeling wood chops', 8, 'side', 'Band or KB, high to low across the body. Hips stay put.', 'Half-kneeling wood chops'),
  sv('deadbug', 'weighted dead bugs', 10, 'side', 'Low back glued down, light DB or KB held overhead.', 'Weighted dead bugs'),
  sv('boxjump', 'box jumps', 8, 'reps', 'Step down, don\'t jump down.', 'Box jumps', { knee: true }),
  sv('armcircuit', 'DB arm circuit', 6, 'reps', 'Curl, hammer curl, front raise, side raise, press. 6 of each, light DBs.', 'Arm circuit: curl, hammer curl, raise, side raise, OH — 2 DB'),
  sv('farmersvar', 'farmers carry, mixed holds', 40, 'm', 'Suitcase, rack, overhead, a length each.', 'Farmers variations', { out: true }),
]
export const STATION = Object.fromEntries([...STATIONS, ...SAVED_STATIONS].map((x) => [x.id, x]))
export const HYROX = STATIONS.filter((x) => x.hyrox).sort((a, b) => a.hyrox - b.hyrox)

// Warmup: general, then the right hip add-ons from the Back to 40 plan
// (/dana-plan-v2): lift-offs, side walks, slow step-downs.
const w = (name, dose, cue) => ({ name, dose, cue })
export const WARMUP_GENERAL = [
  w('easy row or jacks', '3 min', 'One on the rower, everyone else jumping jacks or skips. Swap every minute.'),
  w('world\'s greatest stretch', '3/3', 'Long lunge, elbow to instep, rotate that arm to the sky.'),
  w('inchworms', '5', 'Walk the hands out to a plank and back.'),
  w('band pull aparts', '15', 'Wake up the upper back.'),
  w('goblet squat + pry', '5', 'Sit at the bottom, push the knees out with the elbows.'),
  w('glute bridges', '12', 'Squeeze and lift.'),
  w('movement patterns', '1 round', 'Squat, hinge, lunge, push, pull, slow and bodyweight, one of each.'),
  w('cat cow + thread the needle', '5/5', 'All fours, move the spine, then reach under and open up.'),
  w('Cossack squats', '5/5', 'Wide stance, sit into one side, other leg straight.'),
  w('arm circuits', '10 each way', 'Small to big circles, both directions.'),
]
export const WARMUP_HIP = [
  w('90/90 isometrics or lift-offs', '2 × 5', 'In 90/90, lift the back knee and foot off the floor without leaning. Right side is the one that matters.'),
  w('banded side walks', '15 each way', 'Band above the knees, stay low, toes forward.'),
  w('step-downs', '8/8 slow', 'Off a low step, 3 sec down, knee over the second toe.'),
  w('monster walks', '10 each way', 'Band at the ankles, step forward and out.'),
  w('glute ball', ':45/side', 'Lacrosse or glute ball on the side of the hip, roll slow.'),
  w('kneeling lunge raise', '6/6', 'Squeeze the back glute, raise the arm. Hip flexor.'),
  w('clamshells', '15/15', 'Band above the knees, heels together, open without rolling back.'),
  w('SL balance', ':30/side', 'Stand on the right leg, eyes on a spot. Then the left.'),
  w('Copenhagen plank, short lever', '2 × :15/side', 'Knee on the bench, lift the hips. Adductors.'),
]
// Which hip warmups always show up; the rest rotate.
export const WARMUP_HIP_CORE = ['90/90 isometrics or lift-offs']
// After the sesh, from the plan's Sunday add-ons.
export const HIP_AFTER = [
  w('side plank, top-leg lift', '3 × 8–10/side', 'Hips high, lift the top leg without rolling back.'),
  w('SL RDL or step-ups', '3 × 8, slow lower', 'Right hip, slow on the way down.'),
  w('foam roll outer quad + TFL, kneeling TFL stretch', '60 s each', 'The outer-knee ache lives here.'),
]

// Ab circuit moves. The finisher deals 5 of these, so it changes each week.
// Tridents and leg raises are from the circuit that worked; the rest from the saves.
export const AB_MOVES = [
  'leg raises', 'KB tridents', 'KB wood chops (L/R)', 'KB pass-throughs (alt.)', 'KB halos (alt.)',
  'weighted dead bugs', 'hollow hold :30', 'Russian twists (L/R)', 'sit ups, feet under a bell', 'side plank :30/side',
  'plank pull-throughs (alt.)', 'V-ups', 'flutter kicks :30', 'KB around the worlds (alt.)', 'mountain climbers (L/R)',
  'bear crawl hold :30', 'bicycle crunches (L/R)', 'reverse crunches',
]

// Finishers, from the UpNote log and the old Sunday sessions.
export const FINISHERS = [
  {
    name: 'Ab circuit',
    lines: ['3 rds, 10 each, 1 KB, :60 rest', 'leg raises', 'KB tridents', 'KB wood chops (L/R)', 'KB pass-throughs (alt.)', 'KB halos (alt.)'],
    group: 'Everyone at once, one bell each.',
  },
  {
    name: 'Wall ball practice',
    lines: ['EMOM 6', HAS.wallball ? '10 wall balls' : '10 DB thrusters'],
    group: 'Practice the race strategy: unbroken sets of 10, rest the rest of the minute. Stagger by 30 sec if gear is short.',
  },
  {
    name: 'Grip',
    lines: ['3 rds', 'max dead hang', ':45 farmers hold', ':60 rest'],
    group: 'Two on the bar at a time, the rest hold bells.',
  },
  {
    name: 'Squat ladder',
    lines: ['Add 1 air squat every :10', 'until you miss or 6 min is up'],
    group: 'Everyone at once. Someone calls the :10s.',
  },
  {
    name: '1000m row comp',
    lines: ['1000m row, best you can with good form'],
    group: 'One at a time, everyone else cheers. Write it down; the score carries to next week.',
  },
]

// Benchmarks. One a month on the first Sunday, building to Block Rox: the March
// practice run (Mar 7) and the real thing (Jun 6) are both first Sundays.
export const BENCHMARKS = [
  {
    id: 'half-a',
    name: 'Half Rox A',
    lines: ['4 rds for time', '1k run', 'then, in order:', '50 KB swings @ 44', '200m farmers carry', '50m sandbag lunges @ 52', `50 ${HAS.wallball ? 'wall balls' : 'DB thrusters'}`],
    score: 'Total time, plus each 1k split',
    note: 'One station after each run. Baseline Dec 6, 2026: 4 runs at 8:41/mi, swings and thrusters were the limiters, lunges were bodyweight (use the bag next time).',
  },
  {
    id: 'half-b',
    name: 'Half Rox B',
    lines: ['4 rds for time', '1k run', 'then, in order:', `4:00 ${HAS.ski ? 'SkiErg' : 'band ski pulls'}`, HAS.sled ? '50m sled push' : '4 rds :30 wall drives + 10 goblet squats', '4 rds 10/10 KB rows + 10 sumo high pulls', '40 burpee broad jumps'],
    score: 'Total time',
    note: 'The first half of the race, garage version. The sled work is where most first-timers lose time.',
  },
  {
    id: 'row-1k',
    name: '1000m row',
    lines: ['1000m row for time'],
    score: 'Time (it lands on /row)',
    note: 'Race station 5. One at a time while everyone else does 3 rds of 10 goblet squats + 10 swings.',
  },
  {
    id: 'blockrox',
    name: 'Block Rox',
    lines: [`6 rds for time`, `${BLOCK_ROX.run} run or ride`, 'then, in order:', ...BLOCK_ROX.stations.map((x) => `${x.dose} ${x.name}${x.load && x.load !== 'bodyweight' ? ` @ ${x.load}` : ''}`)],
    score: 'Total time, plus each 1k split',
    note: 'The real format, practice or race day. Families go on their own sheets (sunday-sesh/block-rox/kids) so nobody shares gear. Write the time down: March sets the number June has to beat.',
  },
  {
    id: 'full',
    name: 'Full Rox (all eight)',
    lines: ['8 × 1k run, one station after each', ...HYROX.map((x) => `${x.hyrox}. ${fmtFull(x)}`)],
    score: 'Total time. First-timers land 1:20–1:45.',
    note: 'Everyone starts on the run, then each person starts at a different station and rotates. Kids judge stations and call no-reps. Non-runners bike ~3k per 1k.',
  },
]
function fmtFull(x) {
  if (x.id === 'push' && !HAS.sled) return '4 rds :30 wall drives + 10 goblet squats'
  if (x.unit === 'sec') return `${x.full / 60}:00 ${x.name}`
  if (x.unit === 'm') return `${x.full}m ${x.name}`
  if (x.unit === 'rds') return `${x.full} rds ${x.name}`
  return `${x.full} ${x.name}`
}
// Which benchmark lands on the first Sunday of each month (0 = Jan).
export const BENCH_BY_MONTH = { 11: 'half-a', 0: 'half-a', 1: 'half-b', 2: 'blockrox', 3: 'half-a', 4: 'half-b', 5: 'blockrox', 6: 'row-1k', 7: 'half-a', 8: 'half-b', 9: 'row-1k', 10: 'half-a' }

// Hyrox class WODs a friend shared (CrossFit gym, Hyrox relay). Dealt like
// UpNote saves. Loads are men/women.
export const CLASS_WODS = [
  { id: 'class-1205', title: '3 rounds', lines: ['180 ft walking lunges', '400m run', '100m farmers carry 53s/35s', '500m row/ski', '120 ft burpee broad jumps', '500m row/ski', 'rest 2 min'], source: 'Hyrox class' },
  { id: 'class-1128', title: 'For time', lines: ['50 cal AMRAP buy-in', '400m run', '20 lunges 35s/25s', '30 cal ski/row', '20 wall balls 14/10', '30 cal ski/row', '20 burpee broad jumps', '30 cal bike'], source: 'Hyrox class' },
  { id: 'class-1121', title: 'For time', lines: ['400m run (or any cardio) between each', '300 ft farmers carry 53/35', '75 cal ski, bike or row', '120 ft burpee broad jumps', '50 wall balls 14/10', '120 ft walking lunges 35s/25s', '400m run to finish'], source: 'Hyrox class' },
  { id: 'class-1107', title: '4 rounds for time', lines: ['400m run', '250m ski', '20 lunges 35s/25s', '12 burpees', '12 wall balls 14/10', '60 ft farmers carry', '12 wall balls', '12 burpees', '20 lunges'], source: 'Hyrox class' },
  { id: 'class-1031', title: '4 rounds for time', lines: ['800m row', '15 wall balls 14/10', '60 ft burpee broad jumps', '400m ski', '60 ft walking lunges 25s/20s'], source: 'Hyrox class' },
]

// Board shorthand.
export const GLOSSARY = [
  ['Compromised running', 'Running on legs that just did a station. That\'s the whole race, so it\'s most of the training.'],
  ['RFT', 'Rounds for time. Do all the rounds, score is the clock.'],
  ['Chipper', 'One long list, done once, top to bottom.'],
  ['Station rotation', 'Everyone on a different station, rotate on the clock. One person per piece of gear.'],
  ['You go / I go', 'Partners: one works, the other rests or holds, then switch.'],
  ['EMOM', 'Every minute on the minute. Work at the top of the minute, rest what\'s left.'],
  ['AMRAP', 'As many rounds and reps as possible in the time.'],
  ['Buy-in', 'Work you do once before the rounds start.'],
  ['Roxzone', 'The transition area between the run and the stations at the race. Sneaky slow.'],
  ['Stand-in', 'A garage version of a race station (band ski pulls for the SkiErg, KB rows + sumo high pulls for the sled pull).'],
  ['Legs already ran', 'The morning run came first. Runs stay at 400m. Lunges and jumps stay in, so the right hip cooldown matters.'],
  ['53s/35s', 'Men\'s/women\'s load.'],
  ['6/6', 'Six each side.'],
  [':30', 'Seconds.'],
]
