# Handoff

**Now:** rebuild from scratch on branch `rebuild` (2026-12-21). Plan and rules: `PLAN.md`. First build: tag `v1-first-build`.
The live GitHub Pages preview still shows the first build; replacing it waits for the owner.

## Status
Done: old look removed; logic, data, Worker and research kept; logo cut out; product pictures enlarged; admin plan cut to size (D19).
Orders live in `docs/orders/`. An advisor reads each before it goes out; the boss checks each result. "Needs" is what must be accepted first.

| # | Order | Who | Needs | Done when |
|---|---|---|---|---|
| 01 | Three competing Home pages (running) | 3 designers, jury, judge | - | Judge names one winner and what to take from the others |
| 02 | Managers' back end (advisor-checked, out to the coder) | coder | - | Every admin route refuses strangers and hostile text in tests; a change shows in `/api/live` and the log |
| 03 | Demo mode for the preview (written) | coder | 02 | The same calls give the same answers in the demo and the Worker; no demo code in the real build |
| 04 | Data refresh from `docs/research/refresh-2026-12-21.md` | coder | 01 (designers read these files now) | Past nights gone, cEDH and championship dates, Discord and new sets in; an event without a time breaks nothing |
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

02 and 03 can run while 01 is judged. 09, 10 and 11 can run side by side only if no two touch the same file.

## Run
`npm ci`, `npm run dev` (no pages until stage 3). Screenshots: `node tools/shot.mjs` (usage at the top of the file).

## Waiting on the owner
Phone and email to publish; hours; which sets are stocked; shop photos; OK to download larger publisher pictures.
For the manager area: are singles already kept in a till or online system (if so, link to it rather than type twice); who reads the Inbox and how
often (nothing emails the store when a form arrives); how long to keep customers' form details (advice: 12 months); should managers also post closed days; domain on Cloudflare.
