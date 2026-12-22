// The work log, drawn in the page's ink (currentColor) so it takes the dealt
// theme. Whatever I say or paste becomes one file per item; the weekly digest
// and the monthly check-in are both made from those files. The entry is made up.
const F = "'Social Condensed','Haas Grot Disp',sans-serif"

const META = ['date: 2026-12-08', 'week: 2026-12-07', 'tags: [team]', 'people: [robin]']
const BODY = [146, 146, 104]

function Box({ x, y, w, h, title, sub = [], strong }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={strong ? 'currentColor' : 'none'} fillOpacity={strong ? 0.08 : 0} stroke="currentColor" strokeWidth="1.25" />
      <text x={x + 14} y={y + 26} fontSize="19" fill="currentColor">{title}</text>
      {sub.map((s, i) => (
        <text key={s} x={x + 14} y={y + 48 + i * 20} fontSize="15" fill="currentColor" opacity="0.7">{s}</text>
      ))}
    </g>
  )
}

const Line = ({ d }) => <path d={d} fill="none" stroke="currentColor" strokeWidth="1.25" markerEnd="url(#wl-arrow)" />

export default function WorkLogDiagram() {
  return (
    <svg viewBox="0 14 680 256" role="img" aria-label="Voice memos, Slack threads and meeting notes each become small text files, one per item. Claude makes a short weekly digest and a monthly check-in from those files." className="block w-full h-auto" style={{ fontFamily: F, letterSpacing: '0.17px' }}>
      <defs>
        <marker id="wl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
        </marker>
      </defs>

      {/* What goes in */}
      <Box x={8} y={24} w={150} h={64} title="Voice memo" sub={['me, rambling']} />
      <Box x={8} y={104} w={150} h={64} title="Slack" sub={['pasted in']} />
      <Box x={8} y={184} w={150} h={64} title="Meeting notes" sub={['from Granola']} />

      <Line d="M158 56 C 200 56, 200 112, 240 114" />
      <Line d="M158 136 L 240 136" />
      <Line d="M158 216 C 200 216, 200 160, 240 158" />

      {/* One file per item: a stack, with the top one readable */}
      <path d="M260 32 V28 a4 4 0 0 1 4 -4 H430 a4 4 0 0 1 4 4 V212 a4 4 0 0 1 -4 4 H426" fill="none" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.4" />
      <path d="M252 40 V36 a4 4 0 0 1 4 -4 H422 a4 4 0 0 1 4 4 V220 a4 4 0 0 1 -4 4 H418" fill="none" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.65" />
      <rect x={244} y={40} width={174} height={192} rx="4" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.25" />
      {META.map((l, i) => (
        <text key={l} x={258} y={66 + i * 22} fontSize="15" fill="currentColor" opacity="0.85">{l}</text>
      ))}
      <line x1={258} y1={148} x2={404} y2={148} stroke="currentColor" strokeOpacity="0.3" />
      {BODY.map((w, i) => (
        <line key={i} x1={258} y1={170 + i * 18} x2={258 + w} y2={170 + i * 18} stroke="currentColor" strokeWidth="5" strokeOpacity="0.25" />
      ))}
      <text x={331} y={260} fontSize="19" textAnchor="middle" fill="currentColor">One file per item</text>

      <Line d="M434 118 C 470 118, 470 80, 506 78" />
      <Line d="M434 138 C 470 138, 470 192, 506 194" />

      {/* What comes out */}
      <Box x={510} y={34} w={162} h={88} title="Weekly digest" sub={['2 to 5 lines,', 'Claude writes it']} strong />
      <Box x={510} y={150} w={162} h={88} title="Monthly check-in" sub={['where I am', 'against the plan']} strong />
    </svg>
  )
}
