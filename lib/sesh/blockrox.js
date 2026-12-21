// Block Rox: the neighborhood Hyrox, families welcome. A 1k run or ride, then a
// station, six times, everyone starting together and going in order. Kids do
// their own version alongside. No winners, just finishing. No names here (it's
// a public page), just the headcount; the roster lives in Jon's notes.
export const BLOCK_ROX = {
  name: 'Block Rox',
  // Race day and the practice run. Local dates, 8am in the driveway.
  date: '2027-06-06', // Sunday before Portland schools let out
  practice: '2027-03-07', // full run-through, sets everyone's baseline
  run: '1k',
  riders: 2, // two of the crew ride the 1ks
  // Kids run or ride the 1ks too, and stick together.
  // Who's said what so far.
  roster: { in: 5, maybe: 1, unlikely: 2 },
  // Distances on the street, so nobody needs a tape measure.
  where: { 100: 'House to Clinton or Taggart and back.', 200: 'House to Clinton or Taggart and back, twice.' },
  stations: [
    { name: 'KB swings', dose: '50', load: '44 lb KB', gear: '2 × 44s, so two can go at once', cue: 'Break it up early: 5 × 10 beats 25 and then dying.', kid: { dose: '40', name: 'KB deadlifts', load: 'a KB of your choosing', cue: 'Flat back, push the floor away, stand tall at the top. Pick a bell you can do 10 in a row with.' } },
    { name: 'burpee to plate', dose: '50', load: 'bodyweight', gear: 'a plate each, plenty of those', cue: 'Chest down, jump up and touch the plate with both feet. Steady, these are where the heart rate goes.', kid: { dose: '30', name: 'burpees', load: '', cue: 'Step back and step up is fine. Stick together, count out loud.' } },
    { name: 'row', dose: '1000m', load: '', gear: 'one rower, the bottleneck', cue: 'Settle around a 2:10 split. One rower, so a family splits the meters: 500m each for two grown-ups.', kid: { dose: '50', name: 'slam ball slams each', load: '20 lb slam ball', cue: 'Rower\'s for the grown-ups. Trade the ball every 10 until everyone has 50.' } },
    { name: 'farmers carry', dose: '200m', load: '~95 lb (trap bar 45 + 2 × 25)', gear: 'one trap bar; the 44s are the backup carry', cue: 'Tall, quick steps, put it down before the grip goes, not after.', kid: { dose: '200m', name: 'farmers carry', load: '20 lb bells or the 10 lb DBs', cue: 'Stand tall, set them down if you need to, then keep going.' } },
    { name: 'sandbag lunges', dose: '100m', load: '52 lb sandbag (20 lb to scale)', gear: 'two bags, 52 and 20', cue: 'Bag on the shoulders, back knee kisses the ground. Short steps.', kid: { dose: '100m', name: 'walking lunges', load: 'bodyweight, or the 20 lb sandbag', cue: 'Back knee gently touches. Rest standing up whenever you want.' } },
    { name: 'DB thrusters', dose: '100', load: '10 lb DBs', gear: 'the 10s, plus the adjustables set to 10', cue: 'Stand-in for wall balls. Sets of 10 with short breaks from the first set.', kid: { dose: '60', name: 'thrusters', load: '5 lb DBs', cue: 'Squat, stand, push it up. Sets of 10.' } },
  ],
  // Gear we don't have. Buy, make, or skip.
  sled: [
    {
      name: 'Sled push, 50m',
      options: [
        { label: 'Buy: push sled, ~$65', url: 'https://www.amazon.com/dp/B0HN4H8CYK' },
      ],
      driveway:
        'Bolt UHMW plastic strips or old stall mat rubber to the runners, with countersunk bolts. Epoxy and Liquid Nails peel off under that much friction. Or skip the driveway: push it on the lawn, which is harder anyway.',
    },
    {
      name: 'Sled pull, 4 × 12.5m',
      options: [
        { label: 'Buy: pull sled, ~$44 (the pick)', url: 'https://www.amazon.com/dp/B0DCB74X97' },
        { label: 'Buy: harness sled, ~$34', url: 'https://www.amazon.com/dp/B0HC49NY7Y' },
        { label: 'Make: old car tire, plywood across the top, a pipe for the plates, 50 ft of rope' },
      ],
      driveway:
        'The tire answers it: rubber on concrete won\'t scratch, and a bare tire with plates inside is a classic drag sled. For a bought sled, same fix as the push: rubber or UHMW on the bottom.',
    },
  ],
}
