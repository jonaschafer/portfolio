// Backfill /sunday-sesh saves: every Instagram link from the UpNote export
// (lib/sesh/inspo.json) goes through the live save endpoint quietly, and
// saves already in the table get fresh tags from their stored caption.
//
// node --env-file=.env.local scripts/sesh-backfill.mjs [base-url]
// Needs SESH_SAVE_KEY. Base defaults to https://www.jonschafer.com.
import { readFileSync } from 'node:fs'

const base = (process.argv[2] || 'https://www.jonschafer.com').replace(/\/$/, '')
const key = process.env.SESH_SAVE_KEY
if (!key) throw new Error('SESH_SAVE_KEY missing')

const inspo = JSON.parse(readFileSync(new URL('../lib/sesh/inspo.json', import.meta.url)))
const urls = new Set()
for (const k of ['wods', 'saves', 'moves']) for (const x of inspo[k]) if (x.url) urls.add(x.url)
const live = await fetch(`${base}/api/sesh/saves`).then((r) => r.json()).catch(() => [])
for (const s of live) urls.add(s.url)

const list = [...urls]
console.log(`${list.length} posts (${live.length} already saved)`)

let i = 0
const tally = { saved: 0, nowod: 0, failed: 0 }
async function worker() {
  while (i < list.length) {
    const url = list[i++]
    try {
      const res = await fetch(`${base}/api/sesh/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, key, quiet: true, retag: true }),
      })
      const out = await res.json()
      tally[!out.ok ? 'failed' : out.saved ? 'saved' : 'nowod']++
      console.log(`${out.ok ? (out.saved ? '✓' : '·') : '✗'} ${url}\n    ${out.message.split('\n')[0]}${out.tags ? ` [${out.tags.join(', ')}]` : ''}`)
    } catch (e) {
      tally.failed++
      console.log(`✗ ${url}\n    ${e.message}`)
    }
  }
}
await Promise.all([worker(), worker(), worker()])
console.log(tally)
