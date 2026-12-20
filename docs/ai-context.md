# AI Context - Project Memory

This file serves as persistent memory for Cursor AI across chat sessions. Update it when making important decisions, architectural choices, or when project state changes significantly.

## Project Overview

**What is this project?**
- [Brief description of the project and its purpose]

**Tech Stack:**
- [List key technologies, frameworks, libraries]

**Key Dependencies:**
- [Important packages or services the project relies on]

## Key Decisions

### Architecture Decisions
- 2026-02-11 - **Prototypes and play content**: Static-only prototypes live in `public/play/prototypes/`; app-backed play features in `app/play/`. Unused features (e.g. Wall of Sound) live in `archive/`. Prototype docs live with the prototype (e.g. `public/play/prototypes/spina/docs/`) so each prototype is self-contained.
- 2026-11-16 - **Aleph material moved out to its own repo (`~/git/brand`).** The audit, chart kit, Symbolizer, their images and `scripts/aleph-audit-export.py` now live there (Next.js), and `/aleph` is gone from this site along with its password gate. `robots.js` still disallows `/aleph` so old links stay out of search. Once deployed, `ALEPH_PASSWORD` can be deleted from Vercel.
- 2026-02-15 - **Case studies**: Case study index at `/case-studies` with cursor-follow image preview (vanilla JS + requestAnimationFrame, no GSAP). Individual case studies at `/case-studies/[slug]`; content from `content.md` in each slug folder, rendered with react-markdown/remark-gfm. New case studies: add entry to `app/case-studies/case-studies-data.js` and create `app/case-studies/[slug]/page.js` + `content.md`. Blog template from other project moved to `archive/blog` (excluded from build via tsconfig) and is not used; case study article template lives in main app.

- 2026-10-22 - **`/row` is an erg log fed by Strava.** Strava calls `app/api/row/strava` on every activity change (subscribe once with `scripts/strava-subscribe.mjs`; first refresh token from `scripts/strava-token.mjs`). The route answers in under 2s and runs `lib/row/sync.js` in `waitUntil`: fetch the activity, streams and laps (`lib/row/strava.js`), skip anything that isn't Rowing/VirtualRow, upsert into Supabase `row_workouts`, rank PRs, push new ones to Jon's phone through ntfy (`lib/row/notify.js`), and write advice with Claude (`lib/row/advice.js`) whenever the Strava description changes. The description is the notes field, so editing it on Strava regenerates advice. PRs aren't stored: `lib/row/records.js` derives them from each row's distance/time stream (fastest 500m/1k/2k/5k/6k/10k anywhere in a row, farthest 1/4/10/20/30/60 min, longest row, meters per stroke) and the page recomputes on every request. `row_workouts.notified` keeps webhook retries from double-pushing. Strava rotates refresh tokens, so the newest lives in `row_state`. `/api/row/sync` (daily cron, `Bearer CRON_SECRET`) re-syncs the last 3 days as a safety net; `?days=365&notify=0` backfills.
- 2026-11-11 - **`/sunday-sesh` is a garage WOD generator.** Client-only, no DB. `lib/sesh/data.js` holds the garage gear as capacity units (one rower, one DB pair, six KBs, etc.), ~60 movements tagged by pattern with a board shorthand and a cue, the warmup list, the finisher flow, monthly benchmarks and the glossary. `lib/sesh/generate.js` deals a seeded session (date + headcount + length + shape + reroll): warmup, then one of five shapes (Stations the whole way, A + B, A + B + C, Long EMOM, or Sandwich: EMOM, ladder, EMOM, ladder again), then a finisher. A blocks are station rotation, staggered EMOM or team chipper; B blocks are AMRAP, ladder, 21-15-9, death by or a getups EMOM. "Mix" walks a fixed weekly cycle (`CYCLE`) so shapes don't repeat back to back. Every pick is checked against gear capacity so no two people share the rower; together formats fall back to pairs (you go / I go) when gear runs short. On Mix, the first Sunday of the month is A + B with the benchmark as B. URL carries `?n=&t=&d=&s=&r=` so a link shows the crew the same board. 2026-11-14: burpees and pike push ups cut; landmine moves now also claim the one barbell and ring rows claim a pull-up bar, so stations never double-book gear; warmup toggle (`w=0`, its 8 min go back to the work); Beginner level (`LEVELS`, `l=beginner`; was a shape, old `s=beginner` links still map to it) works with every shape and drops `ADVANCED` moves, maps every KB to the two 20s (`kb20`), skips the benchmark / death by / getups / carry medley, and appends a starting weight to each loaded line (`LIGHT` in data.js, else derived from gear in `lightLoad`). Landmine moves expanded to 14 (hack squat, curtsy, squat press, squat to march, pistol, elevated + SL RDL, SOTS press, seated press, T row with a towel, plus the originals) and every A block (rotation, EMOM, chipper) deals exactly one landmine station via `pickMoves(..., landmine = true)`, picked evenly across all landmine moves. Gladiator DL added as a KB hinge. Finisher toggle (`f=0`) and a 30 min length (`t=30`). For short work (<20 min): sandwich drops the second ladder, A + B + C's A block can't overshoot by more than 3 min and its B/C floor is 10, and an EMOM can run once through. Finishers skip moves already on the board. `dealB` falls back to any format that doesn't run over when nothing fits closely, and the rotation sets its clock from the stations it actually got. `lib/sesh/girls.js` holds the 28 CrossFit Girls (Rx + scaled + a garage note each, grouped by set); the Benchmarks section has a dropdown (`b=` param: a girl's id or `garage-<i>`) that defaults to this month's garage benchmark. The Girls aren't dealt into boards, only shown.
- 2026-12-06 - **`/sunday-sesh` v2 is Hyrox prep.** v1 (everything in the 2026-11-11 entry) moved to `lib/sesh/v1/` + `components/SundaySeshV1.js` and still runs at `/sunday-sesh/v1` (noindex). v2: `lib/sesh/data.js` has `HAS` (flip `sled`/`wallball`/`ski` when the gear arrives and stand-ins swap out), engines, stations (the eight race stations in garage form + Hyrox-adjacent moves, `knee` flag), warmup with the right hip add-ons from the Back to 40 plan (lift-offs, side walks, step-downs), `HIP_AFTER` cooldown on Sundays, finishers, Hyrox benchmarks by month (`BENCH_BY_MONTH`) and Hyrox class WODs. `lib/sesh/generate.js` deals Sunday crew (runs, 1-8 people) or weekday solo (no runs: row, slams, band ski) boards in five formats: compromised rounds, chipper, erg sandwich, station rotation, from the saves. "Legs already ran" (default on Sundays) caps runs at 400m and trims knee-heavy stations. `lib/sesh/inspo.json` comes from Jon's UpNote WOD note: export it to Markdown and run `node scripts/sesh-inspo.mjs <export folder>`; planning sections and anything naming the crew are dropped (public page), only Instagram links are kept. URL params: `m=weekday&n=&t=&d=&f=&r=&ran=0&w=0&fin=0&b=`.
- 2026-12-08 - **Solo `/sunday-sesh` boards are their own thing.** Weekday boards and Sunday with one person go through `lib/sesh/solo.js`, not the group formats. The day of the week picks the board to match the Back to 40 plan: Tue lift (pull, press, single leg), Thu lift (legs moderate, plan's suitcase carry), Wed/Fri PT, Mon/Sat rest (optional PT), Sunday alone (after the long run). Every board leads with the right leg in Jon's priority order: glute med (a banded + a loaded single-leg move), Copenhagen plank Tue and Thu, psoas work Thu (optional). Then a pull/press strength circuit inside the plan's guardrails (RPE 7), then an optional no-run engine piece at 40 min. Solo lengths are 20/30/40; formats are "The plan" or "From the saves" (saved WOD after the right leg block).
- 2026-12-18 - **`/sunday-sesh` split into three pages.** Shared pieces live in `components/sesh/ui.js` (`SeshNav`, `useLiveSaves`, Block, Wod). `/sunday-sesh` is today's board: Sunday opens the crew board (station rotation, ab circuit finisher by default), other days open the solo plan; date, length, legs ran, warmup, finisher (`fin=0|r`) and format sit behind Tweak; Board speak removed. Crew boards skip saves with `fit: 'solo'`. `/sunday-sesh/saves` (`components/SeshSaves.js`) groups Insta saves by `wod.focus` (leg, engine, core, upper, full; tag rules as fallback) with crew-able / solo only / done filters, tag chips, video-only and moves lists; old `?save=` links on `/sunday-sesh` redirect there and ntfy pushes point there. `/sunday-sesh/challenges` (`components/SeshChallenges.js`) holds the Hyrox benchmarks + eight stations and the CrossFit Girls (`lib/sesh/girls.js`, `?g=&s=1`). `lib/sesh/ingest.js` extraction now returns `focus` and `fit` (judged against the garage gear list) plus body-part tags; `scripts/sesh-backfill.mjs` re-runs every save quietly (`quiet`, `retag` flags on `/api/sesh/save`).
- 2026-12-19 - **Sunday sesh adds Block Rox, Kiddos, faves and copy.** Tabs now seven (`SESH_TABS`). `/sunday-sesh/block-rox` (`components/SeshBlockRox.js`, data `lib/sesh/blockrox.js`) is the neighborhood Hyrox: 1k run or ride before each of six stations, everyone starts together, fixed to the F2F2F2/130EA8 theme (not in THEMED_PATHS). Sub-tab `/sunday-sesh/block-rox/kids` is the family sheet: one per family (`?f=1–6`), each starting at a different station so families don't share gear, grown-ups and kids columns with checkboxes (localStorage `blockrox-sheet-N`), print CSS fits one letter page per family, Print all renders every sheet. `/sunday-sesh/kiddos` (`components/SeshKiddos.js`, `lib/sesh/kiddos.js`) deals a board for 2–5 people at 20/30/45 min (`?n=&t=&r=`). Every card gets Copy (title + lines only) and Fave (`useFaves`, localStorage `sesh-faves`, red like the personal log); each page's bar has a faves-only toggle. Sled pull station is now KB rows + sumo high pulls; sandbag lunges @ 52.
- 2026-12-19 - **`/sunday-sesh` is five tabs, pinned, and crew boards don't run.** Tabs: Weekly, Insta saves, Girls, Exercises, Hyrox (`SESH_TABS` in `components/sesh/ui.js`; `Link scroll={false}` keeps scroll). `SeshHead` puts the h1 (tab name) above a sticky bar under the fixed site nav (`top-[58px] md:top-[67px]`) holding the tabs plus each page's controls as children; rows scroll sideways on mobile. `SeshSearch` (saves, exercises) snaps results back under the bar. `/sunday-sesh/exercises` (`components/SeshExercises.js`) lists every move by group with bookmarked UpNote moves filed in (`FILE`, post links); its Hyrox group renders on `/sunday-sesh/hyrox` (`components/SeshHyrox.js`, benchmark `?b=` + stations). The Girls moved to `/sunday-sesh/girls` (`components/SeshGirls.js`); `/sunday-sesh/challenges` redirects (`?b=` to hyrox, else girls). Generator: crew default format is `mix`, which picks per reroll from `CREW_MIX` (rotation-heavy, crew-able saves, rounds/chipper/sandwich). No runs: engines come from `CREW_ENGINES` (rotation transitions skip the one rower and slam ball), saved WOD runs become rows. Stations draw ~40% from `SAVED_STATIONS` (bookmarked moves with doses and post links), one landmine move max, no row station when the engine rows. Warmup and the ab circuit (`AB_MOVES`, 5 dealt) vary per reroll; crew core/grip saves can stand in as the finisher.

### Design Patterns
- [Pattern used]: [Why it was chosen]
  - Example: "Component composition pattern: Allows for flexible, reusable UI components"

### Tooling Choices
- [Tool]: [Why it was chosen]
  - Example: "Tailwind CSS: Rapid development with utility-first approach"

## Architecture Notes

### Project Structure
- **public/** — Static assets (fonts, images, icons) and static HTML prototypes. Prototypes live under `public/play/prototypes/<name>/` (e.g. spina, sourdough, campsite-reporter). Each prototype can have a `docs/` subfolder for its writeups (e.g. `public/play/prototypes/spina/docs/`).
- **app/play/** — Next.js routes for "play" features that need the app (e.g. `/play/sounds`, `/play/vibe-coding-setup`). The play landing page at `/play` lists all projects and links to either these routes or to `/play/prototypes/<name>` for static prototypes.
- **archive/** — Unused or retired app features (e.g. `archive/wall-of-sound`, `archive/blog`). Excluded from TypeScript/build. Not served as routes; code preserved for reference.
- **app/case-studies/** — Case studies index (cursor preview grid) and per-study pages. Data in `case-studies-data.js`; each study has its own folder with `page.js` and `content.md`.
- **docs/** — Project-wide docs (e.g. `ai-context.md`). Prototype-specific docs live next to the prototype under `public/play/prototypes/<name>/docs/`.

### Important Patterns
- [Pattern name]: [Description and where it's used]
  - Example: "Custom hooks pattern: All data fetching logic lives in hooks/ directory"

### Key Files/Directories
- `[path]`: [What it does and why it's important]
  - Example: "`lib/api.js`: Central API client with authentication handling"

## Current State

### What's Working
- [Feature/component]: [Status and notes]
  - Example: "User authentication: Fully functional, using Supabase Auth"

### In Progress
- [Feature/component]: [Current status]
  - Example: "Dashboard redesign: 60% complete, need to finish responsive layout"

### Known Issues
- **Supabase keepalive cron (2026-03-08)**: Vercel Cron for `/api/cron/keepalive` showed no logs—scheduled runs never executed, so Supabase saw no activity and paused after 7 days. Schedule changed from twice weekly (`0 12 * * 0,4`) to daily (`0 12 * * *`). After deploy, use Cron Jobs → Run to test; if logs still empty, consider external ping (e.g. cron-job.org) or Vercel support.
  - Example: "Slow API response on mobile: Investigating caching strategy"

### Recent Changes
- **2026-12-07:** Sunday sesh reminder: every Friday ~1-2pm PT a cron (`/api/orbit/sesh`, vercel.json) pushes to the Orbit ntfy topic with a link to `/orbit/sesh` (behind the Orbit password), which has copy-ready texts for the dad group, Duncan and Mickey (`lib/orbit/sesh.js`). Replaced a short-lived RSVP web app (gym-rsvp project, `gym_rsvps` table, both removed): texting is easier for everyone. Standing rule to keep /urls current is in `CLAUDE.md`.
- 2026-02-15 - Nav: Work, Case Studies, Advising, Play, Email me (removed Vibes; 👋 → "Email me"). Advising page launched without pricing (commented out); added "See how this works in practice →" link to Case Studies. Case studies index with cursor-follow preview; first case study "Organizational Infrastructure" at `/case-studies/organizational-infrastructure`.
- 2026-02-15 - V2 homepage (`/v2`): Carousel runs only after client mount (`mounted` state) so arrows and auto-advance work; no ru-dy baseline. Image quality: `quality={90}` on v2 and ProjectCarousel; Figma export + compression guide in `docs/figma-export-and-images.md`.
- 2026-02-16 - Homepage is now the full-bleed carousel (formerly at `/v2`). Component lives in `components/HomeCarousel.js`; `app/page.js` renders it and exports metadata. Redirects: `/v2` and `/v2/` → `/`. Removed `app/v2/`. To change carousel images, edit `HOME_MEDIA` in `components/HomeCarousel.js`.
- 2026-03-08 - Supabase Sounds: Vercel cron for keepalive had no execution logs; schedule updated to daily (`0 12 * * *`) in `vercel.json`. Restore Supabase project if paused; re-add Sounds data if needed.

## Important Context

### Domain Knowledge
- [Business rule or domain concept]: [Explanation]
  - Example: "User roles: Admin, Editor, Viewer. Only Admins can delete content."

### Edge Cases
- [Edge case]: [How it's handled]
  - Example: "Empty state handling: All lists show helpful empty state messages with CTAs"

### Environment Variables
- `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`: Jon's Spotify, for the live music feed at `/api/spotify` (`lib/spotify.js`). It powers About's "On repeat" rows, the footer "Listening to" line and the Mixtape pill's tooltip. Get the refresh token once with `node scripts/spotify-token.mjs` (instructions at the top of that file). Unset means the route returns `configured: false` and the live bits hide; the Mixtape player still works, since it's a plain Spotify embed of the "Jamming mixtapes" playlist (`MIXTAPE_URI` in `components/mixtape.js`).
- `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`, `STRAVA_ATHLETE_ID`, `STRAVA_VERIFY_TOKEN`: the `/row` Strava sync. Verify token is any random string, shared with the webhook subscription.
- `ANTHROPIC_API_KEY`: `/row` advice (`lib/row/advice.js`, Claude Opus 5.5). Unset means rows still sync, without advice.
- `ROW_NTFY_TOPIC`: ntfy.sh topic for `/row` PR and advice pushes. Long and random; unset means no pushes.
- `CRON_SECRET`: required by `/api/row/sync`.
- `[VAR_NAME]`: [Purpose and where it's used]
  - Example: "`NEXT_PUBLIC_API_URL`: Base URL for all API calls, set in Vercel dashboard"

### External Services
- [Service]: [How it's integrated and what it's used for]
  - Example: "Supabase: Database and auth. Connection config in `lib/supabase.js`"

## Notes for Future Sessions

- [Any important reminders or context for future work]
  - Example: "Remember: Always run tests before deploying. Test suite located in `__tests__/`"

---

**Last Updated:** 2026-12-07 (Sunday sesh Friday reminder, /urls rule in CLAUDE.md)
**Maintained By:** [Your name/team]
