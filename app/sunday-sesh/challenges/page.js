import { redirect } from 'next/navigation'

// Challenges split in two: benchmarks went to /sunday-sesh/hyrox, the Girls
// to /sunday-sesh/girls. Old links land on the right one.
export default function ChallengesRedirect({ searchParams }) {
  const { b, g, s } = searchParams || {}
  if (b) redirect(`/sunday-sesh/hyrox?b=${encodeURIComponent(b)}`)
  const q = new URLSearchParams()
  if (g) q.set('g', g)
  if (s) q.set('s', s)
  redirect(`/sunday-sesh/girls${q.toString() ? `?${q}` : ''}`)
}
