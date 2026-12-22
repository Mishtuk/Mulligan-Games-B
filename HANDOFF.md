# Handoff

**Now:** rebuild from scratch on branch `rebuild` (2026-12-21). Plan and rules: `PLAN.md`. First build: tag `v1-first-build`.
The live GitHub Pages preview still shows the first build; replacing it waits for the owner.

## Status
Done: old look removed; logic, data, Worker and research kept; logo cut out; product pictures enlarged; admin plan cut to size (D19).
Orders live in `docs/orders/`. An advisor reads each before it goes out; the boss checks each result. "Needs" is what must be accepted first.

| # | Order | Who | Needs | Done when |
|---|---|---|---|---|
| 01 | [x] Three competing Home pages (direction a won, 2026-12-21, D24) | 3 designers, jury, judge | - | Judge names one winner and what to take from the others |
| 02 | [x] Managers' back end (accepted 2026-12-21, D20) | coder | - | Every admin route refuses strangers and hostile text in tests; a change shows in `/api/live` and the log |
| 03 | [x] Demo mode for the preview (accepted 2026-12-21, D22) | coder | 02 | The Worker's own code runs in the preview, an added item survives a reload, and the real build has no demo code (D21) |
| 04 | [x] Data refresh from `docs/research/refresh-2026-12-21.md` (accepted 2026-12-21, f0bf9fb) | coder | - | Past nights gone, cEDH and championship dates, Discord and new sets in; an event without a time breaks nothing |
| 05a | [x] Home to the verdict, `site.css`, DESIGN.md (accepted 2026-12-22, D26, 145f98e) | designer of a | 01 | Ten conditions and five grafts each proved by a picture; both themes measured at 4.5:1 |
| 05b | [x] Every other public page (accepted 2026-12-22, D31, f774811) | same designer | 05a | A stranger can tell the pages apart; every form and list state drawn |
| 05c | [x] Managers' screens (accepted 2026-12-22, D31, f774811) | designer of c | 05a | Tonight cancelled in three taps; ten singles by keyboard alone |
| 08c | [x] What the forms and screens need underneath (accepted 2026-12-22, D33, 6629b2b) | coder, first | 08b | Two parties cannot share the last seats; a date typed as closed shows on Home and takes no sign-ups |
| 05d | [x] Seven fixes to the public pages (accepted 2026-12-22, D34, b59d5d8) | designer of 05b, beside 08c | 05b | Every set is held under its own name; one box to sell; how many seats |
| 05e | Eleven fixes to the managers' screens (ready) | designer of 05c, beside 08c | 05c | A quantity is never lost; walk-ins; closed dates |
| 06 | Words for every page and message (first pass and five fixes accepted 2026-12-22, D32, 236a518; new slots after 05d and 05e) | writer, beside 08c | 05b, 05c | No page needs a made-up line; every fact has a source; nothing promises an email |
| 07 | Pictures for the new sets | designer picks, coder prepares | owner's OK to download | Each new set has a large credited picture, or a designed look without one |
| 08 | [x] Shell and Home (accepted 2026-12-22 with six fixes, D28, 1adcc57) | coder | 04, 05a | Home shows live data; its eight faults are fixed, one test each |
| 08b | [x] Six fixes to Home, first build cleared out (accepted 2026-12-22, D30, f746994) | coder, beside 05b and 05c | 08 | `npm test` has no failures; Home passes the technical gate at 390, 768, 1280, 1600; carries the "Nights can change" line (D19) |
| 09 | Events and sign-up, live, and the shared form code (with the coder since 2026-12-22) | coder | 08c, 05d | A cancelled night or closed date shows within about a minute; "Nights can change" stays unless live data loads (D19); scripts off says how to sign up (D25); `/api/seats` gone |
| 10 | Shop, product pages, singles search (ready) | coder | 09 | A card added by staff is found by name; an empty search leads to the want list |
| 11 | Sell, Visit, Privacy, 404 (ready) | coder | 10 | Both forms send, and with scripts off say where to go (D25); Privacy says what is kept and how long |
| 12 | Admin: Today, Events, Log | coder | 03, 05e, 08c | On a phone, cancelling tonight takes three taps and shows on the public page |
| 13 | Admin: Shop items, Sales, Inbox | coder | 12 | Ten singles added without touching the mouse; a want list marked done |
| 14 | Security check of the whole site | technical advisor, coder fixes | 09 to 13 | No open finding above low; each fix has a test |
| 15 | Loops: jury, judge, fixes, technical gate (up to 6) | jury, judge, designer, coder | 14 | PLAN.md pass mark met, or the stop rule reached and the scores reported as given |
| 16 | Hand-over: README, owner launch steps, restore drill, new preview | coder, boss | 15 | The owner can follow it alone; publishing and merging wait for the owner |

09 goes first: it brings the shared forms. Then 10, then 11: they share built folders, styles and tests. An advisor reads each before it goes out.

**Carry into the orders when they are written (found while checking 02):**
- 12: showing a weekly night again also shows coming dates that were hidden one by one; a cancelled date stays cancelled. The screen says so and offers Cancel for a single night.
- 09 to 11: the Sunday flyer (`ig-series`) says cEDH starts at 2pm; do not show it until the owner answers the Sunday question below.
- `design/site/` goes after 13.
- 09 to 11: a page with a form never reloads itself (D27); only Home does. Words from `docs/copy/` go in with each page; what comes later goes in before 15.
- 15: weak spots of Home named in D26 point 3; a sliver of the next line shows under a title cut at two lines on phones; nobody has tried Safari, Firefox, a real phone or a screen reader.
- 10: product pages take titles and summaries from `copyFor(r)`, never `COPY[id]`; `D4` ("Contents not announced yet") only for a set that is not out.
- 10: run `npm run build:pages` once pages exist; the demo and "no demo code in `dist/`" checks are only complete then.
- 12, 13: `.work/05c/report.md` "Needed from others" lists what to swap when the screens are wired; the sale line comes from `nights.js` (09).
- 12: managers can set an outside sign-up link (TopDeck); the site then takes no sign-ups for that event, so the field warns when people already signed up here.
- 12: the demo log names the manager `dev@localhost`; the screen shows "you (demo)" there.
- 12: an event's notes stand under it on Events (09, D32), so the field is labelled "Shown on the website", with a help line to keep it short.
- 12: an event added with a past date saves but is never listed. The date field starts at today and a past date gets a warning before saving.
- 12: a weekly night's date cannot be moved, and a weekly seat change can go below the number signed up. The screen shows who is signed up first.
- 14 and 16: real Cloudflare Access, real D1, the daily job and `wrangler.jsonc` are untested until the owner has a Cloudflare account; the first deploy proves each. Cloudflare can add its own visitor script by itself (Web Analytics, automatic setup): turn that off, or Privacy is wrong.

## Run
`npm ci`, `npm run dev` (Home only so far). Screenshots: `node tools/shot.mjs` (usage at the top of the file).
`npm run serve`: the Worker with an in-memory database, real nights and "Sample:" rows at http://localhost:4321; `/admin/api/*` is open there, on this computer only.

## Waiting on the owner
Phone and email to publish; hours, and above all the hours from Dec 24 to Jan 1 (until then the site says they are not confirmed, D28; managers will be able to type them, 08c); which sets are stocked; shop photos; OK to download larger publisher pictures.
Sundays at 2pm: the store's flyer says cEDH, Wizards lists Commander Open Play; which is right, and what time do the monthly cEDH championships start?
Learn to Play: from what age, what does it cost, how long is it? Do you answer people who use the website: which forms, who, and how fast? Does somebody read the Instagram messages? The site sends people there. Do you hold things, which ones, and for how long? May one person take up to four seats?
From the words (06, D32). Each has a sentence ready in `docs/copy/`; until the answer the site says nothing it cannot keep:
- Do you pay both cash and store credit for cards, and is credit worth more? Until then no page says how you pay.
- Are tables free to use on any open day? "Free Play All Day" is on one Sunday flyer only. Until then: "Nothing is booked. Come in anyway."
- When a night is cancelled, what do you tell people who planned to come (money back, a new date)?
- Which prereleases do you run? Until then: "Prerelease here? Ask at the counter."
- Are Near mint, Light play, Medium play, Heavy play and Damaged the grades you use? Where do people park, and can children come alone?
- Is it 445 York Road, not 455 as Wizards lists it? How should people ask to be taken off your lists?
Which nights should people sign up for? Until then: those with a seat count or a fee (D26).
Are noon and $15 / $30 right for the Feb 20 and Mar 14 championships, and do the doors open at 11am as the flyer says (usual opening is 2pm and 1pm)? The store's flyer for them misspells February as "Feburary".
For the manager area: are singles already kept in a till or online system (if so, link to it rather than type twice); who reads the Inbox and how
often (nothing emails the store when a form arrives); how long to keep customers' form details (advice: 12 months); domain on Cloudflare.
