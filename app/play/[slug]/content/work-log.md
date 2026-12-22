I started a new head of brand job and wanted a running record of what I actually did. A year from now I want to tell that story with receipts, because my memory is bad (ask me about last Tuesday).

So I talk or paste into Claude Code, say "log this," and it files it. Usually it's a rambling voice memo or a pasted Slack thread. It can pull my meeting notes from Granola on its own, too.

## It started as one file

The first version was a single markdown file. Each week got a section, and each week's items went under four things I'm trying to prove this year.

A month in, it was already long. I noticed I was trimming what I logged so the page stayed readable, which is backwards. I was cutting the small stuff, and I'm not going to remember the small stuff.

## Claude talked me out of a database

I'd asked about setting up Postgres on my laptop (big if on whether I'd have kept it running).

A database is a server, so now I'm running a server to keep a diary. My files sync through Dropbox, which can corrupt a live database. And agents read text more easily than they query tables. A year of this is maybe 30,000 words, and an agent can read that in one go.

So it's still text files, just a lot more of them.

A few calls mattered more than the rest:

1. **Capture everything, select later.** One markdown file per item, no trimming. One meeting might turn into four files, and that's fine.
2. **Plain files with a little frontmatter.** Date, week, tags, people, source. Easy to search, and I can open one and read it without any special app. So can whatever agent I'm using in a year.
3. **The digest is generated.** It's one short page, 2 to 5 lines a week, and Claude rewrites it from the entries. I never edit it by hand.
4. **Monthly check-ins.** Claude reads everything and scores where I am against the plan I wrote at the start.

## What an entry looks like

This one's made up, but the format is real:

```
---
date: 2026-12-08
week: 2026-12-07
tags: [team]
people: [robin]
source: Granola "Design review"
---

Cut the weekly design review from an hour to 30 minutes. Robin's idea: post work the night before, skip the walkthrough, start with questions. First one ran 26 minutes.
```

## What's still imperfect

It's a month old, so ask me again in a year. The tags are fuzzy, and some items fit two of them.

Mostly I need to keep feeding it. If I do, there should be a decent story in there by next December. If I don't, I've got a very organized folder from one month in 2026.
