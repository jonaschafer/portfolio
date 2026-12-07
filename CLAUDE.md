# CLAUDE.md

Read `docs/ai-context.md` for project context before making changes.

## Standing rule: keep /urls up to date

https://www.jonschafer.com/urls lists every live page on the site. Whenever you add, move,
rename, gate or remove a page, make sure /urls reflects it in the same change.

/urls is built at deploy time by `lib/site-urls.js`, which reads pages from disk:

- `app/**/page.js` and `public/**/index.html` are picked up automatically. Still check the new page appears.
- A page served by a separate app in this repo (forwarded from jonschafer.com by a Vercel
  project route) must be added to `SUB_APPS` with its folder and base path.
  Example: `gym-rsvp/` is served at `/sunday-sesh/rsvp`.
- A page behind a password or passcode goes in `GATED_PREFIXES` so it shows a lock.
- A path that only redirects goes in `REDIRECTED`. API routes are skipped.

To check: run `getSiteUrls()` from `lib/site-urls.js`, or open /urls after deploying.
In your summary to Jon, say that /urls was updated and list the new URLs.
