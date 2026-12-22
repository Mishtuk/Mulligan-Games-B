# Handoff

**Now:** rebuild from scratch on branch `rebuild` (2026-12-21). Plan and rules: `PLAN.md`. First build: tag `v1-first-build`.
The live GitHub Pages preview still shows the first build; replacing it waits for the owner.

## Status
Done: old look removed; logic, data, Worker and research kept; logo cut out; product pictures enlarged; admin plan cut to size (D19).
Orders live in `docs/orders/`. An advisor reads each before it goes out; the boss checks each result. "Needs" is what must be accepted first.

| # | Order | Who | Needs | Done when |
|---|---|---|---|---|
| 01 | Three competing Home pages (running) | 3 designers, jury, judge | - | Judge names one winner and what to take from the others |
| 02 | [x] Managers' back end (accepted 2026-12-21, D20) | coder | - | Every admin route refuses strangers and hostile text in tests; a change shows in `/api/live` and the log |
| 03 | [x] Demo mode for the preview (accepted 2026-12-21, D22) | coder | 02 | The Worker's own code runs in the preview, an added item survives a reload, and the real build has no demo code (D21) |
| 04 | Data refresh from `docs/research/refresh-2026-12-21.md` (written, waits for the advisor) | coder | - | Past nights gone, cEDH and championship dates, Discord and new sets in; an event without a time breaks nothing |
| 05 | Design system: DESIGN.md, every page and admin screen | designer | 01 | A coder can build any page from it without asking; both themes measured at 4.5:1 |
| 06 | Words for every page and message | writer, with designer | 05 | No page needs a made-up line; every fact has a source |
| 07 | Pictures for the new sets | designer picks, coder prepares | owner's OK to download | Each new set has a large credited picture, or a designed look without one |
| 08 | Shell and Home; delete first-build scripts and tests nothing uses | coder | 04, 05, 06 | `npm test` has no failures; Home passes the technical gate at 390, 768, 1280, 1600; carries the "Nights can change" line (D19) |
| 09 | Events and sign-up, live | coder | 02, 08 | A cancelled night shows cancelled within a minute; "Nights can change" line stays unless live data loads (D19); sign-up works with scripts off; `/api/seats` gone |
| 10 | Shop, product pages, singles search | coder | 02, 08 | A card added by staff is found by name; an empty search leads to the want list |
| 11 | Sell, Visit, Privacy, 404 | coder | 08 | Both forms work with scripts off; Privacy says what is kept and how long |
| 12 | Admin: Today, Events, Log | coder | 03, 05, 08 | On a phone, cancelling tonight takes three taps and shows on the public page |
| 13 | Admin: Shop items, Sales, Inbox | coder | 12 | Ten singles added without touching the mouse; a want list marked done |
| 14 | Security check of the whole site | technical advisor, coder fixes | 09 to 13 | No open finding above low; each fix has a test |
| 15 | Loops: jury, judge, fixes, technical gate (up to 6) | jury, judge, designer, coder | 14 | PLAN.md pass mark met, or the stop rule reached and the scores reported as given |
| 16 | Hand-over: README, owner launch steps, restore drill, new preview | coder, boss | 15 | The owner can follow it alone; publishing and merging wait for the owner |

04 can run while 01 is judged. 09, 10 and 11 can run side by side only if no two touch the same file.

**Carry into the orders when they are written (found while checking 02):**
- 12: showing a weekly night again also shows coming dates that were hidden one by one; a cancelled date stays cancelled. The screen says so and offers Cancel for a single night.
- 08: the Sunday flyer (`ig-series`) says cEDH starts at 2pm; do not show it until the owner answers the Sunday question below.
- 10: run `npm run build:pages` once pages exist; the demo and "no demo code in `dist/`" checks are only complete then.
- 12: managers cannot set an outside sign-up link (TopDeck) on an event yet; without one the site takes the sign-ups itself.
- 12: the demo log names the manager `dev@localhost`; the screen shows "you (demo)" there.
- 12: an event's notes are public in `/api/live`, so the field is labelled "Shown on the website".
- 12: an event added with a past date saves but is never listed. The date field starts at today and a past date gets a warning before saving.
- 12: a weekly night's date cannot be moved, and a weekly seat change can go below the number signed up. The screen shows who is signed up first.
- 14 and 16: real Cloudflare Access, real D1, the daily job and `wrangler.jsonc` are untested until the owner has a Cloudflare account; the first deploy proves each.

## Run
`npm ci`, `npm run dev` (no pages until stage 3). Screenshots: `node tools/shot.mjs` (usage at the top of the file).
`npm run serve`: the Worker with an in-memory database, real nights and "Sample:" rows at http://localhost:4321; `/admin/api/*` is open there, on this computer only.

## Waiting on the owner
Phone and email to publish; hours, and any closed days over the holidays (none are published); which sets are stocked; shop photos; OK to download larger publisher pictures.
Sundays at 2pm: the store's flyer says cEDH, Wizards lists Commander Open Play; which is right, and what time do the monthly cEDH championships start?
Are noon and $15 / $30 right for the Feb 20 and Mar 14 championships? The store's flyer for them misspells February as "Feburary".
For the manager area: are singles already kept in a till or online system (if so, link to it rather than type twice); who reads the Inbox and how
often (nothing emails the store when a form arrives); how long to keep customers' form details (advice: 12 months); should managers also post closed days; domain on Cloudflare.
