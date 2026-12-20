// /sunday-sesh/kiddos: garage workouts with the kids (12 and 15), sometimes a
// friend of the 12-year-old and their dad. Light loads, lots of bodyweight,
// games and team scores so it's fun first. Seeded like the other boards:
// same day + settings + reroll deals the same board.

function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const shuffle = (r, arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pickOne = (r, arr) => arr[Math.floor(r() * arr.length)]

// Moves. Kid loads: the 20 lb bells and sandbag, the 10 lb DBs, the slam ball.
// Grown-ups grab heavier if they want. reps: one round's dose.
const m = (name, reps, cue, kind) => ({ name, reps, cue, kind })
export const KID_MOVES = [
  m('air squats', '15', 'Hips back, chest up, all the way down.', 'legs'),
  m('jump squats', '10', 'Land soft, like a cat.', 'legs'),
  m('lunges', '10/10', 'Back knee kisses the floor.', 'legs'),
  m('goblet squats @ 20 lb KB', '10', 'Bell at the chest, elbows inside the knees.', 'legs'),
  m('box step-ups', '10/10', 'Whole foot on the box, stand all the way up.', 'legs'),
  m('wall sit', ':30', 'Thighs flat. Talk trash to stay distracted.', 'legs'),
  m('push-ups', '10', 'Knees down is fine. Chest to the floor.', 'upper'),
  m('DB press @ 10s', '10', 'Press straight up, don\'t lean back.', 'upper'),
  m('band pull aparts', '15', 'Arms straight, squeeze the shoulder blades.', 'upper'),
  m('KB deadlift @ 20', '10', 'Flat back, push the floor away.', 'upper'),
  m('DB curls @ 10s', '10', 'Elbows pinned. Then flex for the photo.', 'upper'),
  m('bear crawl', '10m', 'Knees an inch off the ground, opposite hand and foot.', 'core'),
  m('plank', ':30', 'Straight line, squeeze everything.', 'core'),
  m('sit ups', '15', 'Feet under a bell if they pop up.', 'core'),
  m('mountain climbers', '20', 'Fast feet, hips down.', 'core'),
  m('V-ups', '10', 'Hands and feet meet in the middle.', 'core'),
  m('slam ball slams', '10', 'Ball over the head, slam it, squat to pick it up.', 'engine'),
  m('burpees', '8', 'Chest down, jump at the top.', 'engine'),
  m('jumping jacks', '30', 'Easy, keep moving.', 'engine'),
  m('skaters', '10/10', 'Leap side to side, land on one foot.', 'engine'),
  m('row', '250m', 'Legs, then lean, then arms. Damper on 4 or 5.', 'engine'),
  m('sandbag carry @ 20 lb', '40m', 'Hug it or shoulder it, driveway and back.', 'engine'),
  m('Bosu balance', ':30', 'Stand on it, then try one foot.', 'core'),
]

const WARMUPS = [
  { title: 'Follow the leader', lines: ['Everyone takes a turn leading for :45', 'jog, skip, high knees, butt kicks, crab walk, bear crawl', 'whatever the leader does, everyone does'], what: 'Each person leads a move for :45, then the next person. Kids pick weird ones, that\'s the point.' },
  { title: 'Rock paper scissors squats', lines: ['Pair up, play RPS', 'loser does 5 squats', 'first to win 5 throws'], what: 'Quick, loud, gets everyone warm. Swap partners after each game.' },
  { title: 'Animal walks', lines: ['driveway length each', 'bear crawl', 'crab walk', 'frog jumps', 'inchworms', 'lunge walk'], what: 'One of each, down and back. Race the last one.' },
  { title: 'Dice warmup', lines: ['Roll a die, do that many of each', 'jumping jacks × 5', 'squats × 3', 'push-ups × 2', 'roll 3 times'], what: 'Someone rolls, everyone does the number times the move. Three rolls.' },
]

// Main blocks. Each one fits a group of 3 to 5 with kids and a grown-up or two.
function deckOfCards(r, n, mins) {
  const moves = shuffle(r, KID_MOVES.filter((x) => ['legs', 'upper', 'core', 'engine'].includes(x.kind) && !/row|carry|Bosu|wall sit|plank|bear/.test(x.name)))
  const suits = ['♠', '♥', '♦', '♣']
  const pick = ['legs', 'upper', 'core', 'engine'].map((k) => moves.find((x) => x.kind === k))
  return {
    title: `Deck of cards, ${mins} min`,
    format: 'Card game',
    lines: [...pick.map((x, i) => ({ text: `${suits[i]} ${x.name.replace(/ @.*/, '')}`, cue: x.cue })), { text: 'face cards = 10, aces = 11' }, { text: 'joker: everyone does 10 burpees' }],
    what: 'Shuffle a deck, flip a card, everyone does that many of that suit\'s move. Take turns flipping. Get through as much of the deck as you can before the timer goes.',
    group: 'Kids flip the cards and pick the music. Grown-ups do the same reps.',
  }
}
function teamRow(r, n) {
  const meters = n >= 5 ? 5000 : n >= 4 ? 4000 : 3000
  const side = pickOne(r, KID_MOVES.filter((x) => ['legs', 'core'].includes(x.kind) && !/Bosu|bear/.test(x.name)))
  return {
    title: `Team row, ${meters}m`,
    format: 'Team challenge',
    lines: [{ text: `${meters}m row, as a team`, cue: 'Swap whenever you want, but the flywheel can\'t stop.' }, { text: 'everyone not rowing:' }, { text: `${side.name}, then hold a plank`, cue: side.cue }],
    what: `One rower, one team, one total. Swap rowers as often as you want. Write the time down and beat it next time.`,
    group: 'Kids usually want short turns. Let them.',
  }
}
function stations(r, n, mins) {
  const count = Math.max(4, Math.min(6, n + 1))
  const kinds = ['legs', 'upper', 'core', 'engine']
  const pool = shuffle(r, KID_MOVES.filter((x) => !/row/.test(x.name)))
  const out = []
  for (const k of shuffle(r, kinds)) {
    const x = pool.find((y) => y.kind === k && !out.includes(y))
    if (x) out.push(x)
  }
  for (const x of pool) if (out.length < count && !out.includes(x)) out.push(x)
  const rounds = Math.max(2, Math.min(4, Math.floor(mins / (count * 1.5))))
  return {
    title: `${count} stations, ${rounds} rounds`,
    format: 'Station circuit',
    lines: [{ text: ':40 on, :20 to move' }, ...out.map((x) => ({ text: x.name, cue: x.cue }))],
    what: `Everyone starts at a different station. Work for :40, move on the beep. ${rounds} times around.`,
    group: 'Count your own reps and try to beat round one.',
  }
}
function partnerYouGoIGo(r, n, mins) {
  const xs = shuffle(r, KID_MOVES.filter((x) => x.kind !== 'engine' && !/Bosu|wall sit|plank/.test(x.name))).slice(0, 3)
  const eng = pickOne(r, KID_MOVES.filter((x) => x.kind === 'engine' && !/row|carry/.test(x.name)))
  return {
    title: `AMRAP ${Math.min(15, mins)}, partners`,
    format: 'You go, I go',
    lines: [...xs.map((x) => ({ text: `${x.reps} ${x.name}`, cue: x.cue })), { text: `${eng.reps} ${eng.name}`, cue: eng.cue }],
    what: 'One partner does a full round while the other rests (or cheers). Then swap. Count rounds as a pair.',
    group: n % 2 ? 'Odd number? One trio, everyone in it does a third of each round.' : 'Pair a kid with a grown-up, or the two kids against the dads.',
  }
}
function relay(r, n) {
  const legs = shuffle(r, ['bear crawl', 'sandbag carry @ 20 lb', 'lunges', 'skaters', 'crab walk', 'frog jumps', 'backwards jog', 'slam ball carry'])
  return {
    title: 'Driveway relay, 3 rounds',
    format: 'Relay race',
    lines: [{ text: 'down the driveway and back, each leg:' }, ...legs.slice(0, 4).map((x) => ({ text: x })), { text: 'tag the next person' }],
    what: 'Two teams. Each person does one leg, tags the next. Three rounds, the order of moves shifts each round.',
    group: n >= 4 ? 'Kids vs dads is the classic. Or mix them so it\'s close.' : 'Not enough for teams? Race the clock and beat your last time.',
  }
}
const MAINS = [deckOfCards, teamRow, stations, partnerYouGoIGo, relay]

const FINISHERS = [
  { title: 'Plank-off', lines: ['everyone holds a plank', 'last one up wins'], what: 'Winner picks next week\'s warmup.' },
  { title: '250m row race', lines: ['250m row, one at a time', 'everyone else counts the splits'], what: 'Fastest time goes on the whiteboard. Kids sometimes win this one.' },
  { title: 'Wall sit showdown', lines: ['everyone against the wall', 'last one sitting wins'], what: 'Talking is allowed. Tickling is not.' },
  { title: 'Burpee ladder', lines: ['1 burpee, then 2, then 3', 'keep climbing until you stop'], what: 'Everyone goes together. Highest rung wins.' },
  { title: 'Dead hang', lines: ['hang from the pull-up bar', 'longest hold wins'], what: 'Two at a time on the bar. Grip is sneaky good on kids.' },
  { title: 'Slam ball target', lines: ['10 slams each', 'aim for a chalk circle'], what: 'Points for every slam inside the circle. Kids keep score.' },
]
const COOLDOWN = { title: 'Stretch + pick next week\'s game', lines: ['couch stretch :30/side', 'hamstring stretch :30/side', 'child\'s pose :30', 'everyone names one move they want next time'], what: 'Five minutes. The kids\' picks go first next time.' }

export function kiddosBoard({ date, n = 4, minutes = 30, roll = 0 }) {
  const day = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
  const r = rng(`kiddos|${day}|${n}|${minutes}|${roll}`)
  const work = Math.max(10, minutes - 13)
  const w = pickOne(r, WARMUPS)
  const main = pickOne(r, MAINS)(r, n, work)
  const fin = pickOne(r, FINISHERS)
  const blocks = [
    { key: 'warm', format: 'Warmup', title: w.title, lines: w.lines.map((text) => ({ text })), what: w.what, group: 'Everyone together, about 5 min.' },
    { key: 'main', label: 'A', ...main },
    { key: 'fin', format: 'Finisher', title: fin.title, lines: fin.lines.map((text) => ({ text })), what: fin.what, group: 'About 3 min. Somebody wins.' },
  ]
  if (minutes >= 30) blocks.push({ key: 'cool', format: 'Cooldown', title: COOLDOWN.title, lines: COOLDOWN.lines.map((text) => ({ text })), what: COOLDOWN.what, group: 'Everyone, 5 min.' })
  return blocks
}

export function kiddosText(date, blocks) {
  const head = `GARAGE W THE KIDS ${date.getMonth() + 1}/${date.getDate()}`
  const body = blocks.map((b) => [`${b.label ? `${b.label}. ` : ''}${b.title}`.toUpperCase(), ...b.lines.map((l) => `  ${l.text}`)].join('\n'))
  return [head, ...body].join('\n\n')
}
