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
| 05e | [x] Eleven fixes to the managers' screens (accepted 2026-12-22, D35, 92cb7f1) | designer of 05c, beside 08c | 05c | A quantity is never lost; walk-ins; closed dates |
| 06 | [x] Words for every page and message (2026-12-22, D32; final lines 02a4bc8, 20567a6) | writer, beside 08c | 05b, 05c | No page needs a made-up line; every fact has a source; nothing promises an email |
| 07 | Pictures for the new sets | designer picks, coder prepares | owner's OK to download | Each new set has a large credited picture, or a designed look without one |
| 08 | [x] Shell and Home (accepted 2026-12-22 with six fixes, D28, 1adcc57) | coder | 04, 05a | Home shows live data; its eight faults are fixed, one test each |
| 08b | [x] Six fixes to Home, first build cleared out (accepted 2026-12-22, D30, f746994) | coder, beside 05b and 05c | 08 | `npm test` has no failures; Home passes the technical gate at 390, 768, 1280, 1600; carries the "Nights can change" line (D19) |
| 09 | [x] Events and sign-up, live, and the shared form code (accepted 2026-12-22, D36, db44d9c) | coder | 08c, 05d | A cancelled night or closed date shows within about a minute; "Nights can change" stays unless live data loads (D19); scripts off says how to sign up (D25); `/api/seats` gone |
| 10 | [x] Shop, product pages, singles search, and four small fixes from 09 (accepted 2026-12-22, D37, e878a96) | coder | 09 | A card added by staff is found by name; an empty search leads to the want list |
| 11 | [x] Sell, Visit, Privacy, 404 (accepted 2026-12-22, D39, 2009dc9) | coder | 10 | Both forms send, and with scripts off say where to go (D25); Privacy says what is kept (how long: waits for the owner) |
| 12 | [x] Managers' screens, live: all six (accepted 2026-12-22, D39, cf55a73) | second coder, own worktree, beside 09 to 11 | 03, 05e, 08c; its last part 09 | On a phone, cancelling tonight takes three taps and shows on the public page; ten singles added without touching the mouse; a want list marked done |
| 13 | [x] Last fixes before the checks (accepted 2026-12-22, D39, 347dae0) | coder | 11, 12 | No "null", nothing sideways at 320; `check:all` also opens the managers' pages, in both themes |
| 14 | [x] Security check of the whole site (accepted 2026-12-22, D40; two checks and a recheck; reports in `.work/14/`, not in git) | technical advisor, coder fixes | 09 to 12; its fixes 13 | No open finding above low; each fix has a test |
| 15 | Loops: jury, judge, fixes, technical gate (up to 6; D38). **Loop 1: 4.05 of 4.5, not passed** (`docs/jury/loop-1-verdict.md`); fixes accepted (15a, D41.13). **Loop 2: 4.09, not passed** (`docs/jury/loop-2-verdict.md`); fixes accepted (15b, D42.14, f662dcd). **Loop 3: 4.09, not passed** (`docs/jury/loop-3-verdict.md`); two loops in a row gained under 0.1, so the scored loops are over (D43). **Now: the last list, order 15c** | jury, judge, writer, designer, coders | 14 | PLAN.md pass mark met, or the stop rule reached and the scores reported as given |
| 16 | Hand-over (`docs/orders/16-hand-over.md`, runs beside 15c): README, launch steps and checks, restore drill, a page for managers, questions to the owner. A new preview waits for the owner | second coder, writer, boss | 15 for its last look at the Inbox | The owner can follow it alone; publishing and merging wait for the owner |

Next: `docs/orders/15c-last-list.md`: the writer, then page designer (`V:/MulliganGamesB`, `rebuild`) and first coder (`V:/MulliganGamesB-managers`, `last-list`) side by side; the boss looks at the designer's pictures for point 11, drives the merged site, then order 16. The judge's estimate: about 4.3 with the owner's answers, 4.5 not promised even then; photos of the room and the answer about children count most.

**Carry into the orders when they are written (found while checking 02):**
- The Sunday flyer (`ig-series`) says cEDH starts at 2pm; do not show it until the owner answers the Sunday question below.
- A page with a form never reloads itself (D27); only Home does.
- The worktrees `V:/MulliganGamesB-sets` and `V:/MulliganGamesB-managers` are merged and can go; first copy `.work/12/` (browser scripts for the managers' pages) out of the second one.
- 07: smaller files of Riftbound, Volume Vortex and ST-37 for small cards; no owner's yes needed (D37.4).
- 16: takes the ten first-deploy checks from `.work/14/report.md` into the README.
- 16: "Take one off" in the Inbox does not remember that a card was taken, and two managers in the same second count down from one number (D42.9). Both need a column and a check in the Worker; tell the owner, or build it.
- 16: nobody has tried Safari, Firefox, a real phone or a screen reader; put them on the owner's list.
- 14 and 16: real Cloudflare Access, real D1, the daily job and `wrangler.jsonc` are untested until the owner has a Cloudflare account; the first deploy proves each. Cloudflare can add its own visitor script by itself (Web Analytics, automatic setup): turn that off, or Privacy is wrong.

## Run
`npm ci`, `npm run dev`. Screenshots: `node tools/shot.mjs` (usage at the top of the file).
`npm run serve`: the Worker with an in-memory database, real nights and "Sample:" rows at http://localhost:4321; `/admin/api/*` is open there, on this computer only.

## Waiting on the owner
Phone and email to publish; hours, and above all the hours from Dec 24 to Jan 1 (until then the site says they are not confirmed, D28; managers will be able to type them, 08c); which sets are stocked; shop photos; OK to download larger publisher pictures; OK to download wrangler, Cloudflare's own tool, to test the managers' door as it will really run (14).
Sundays at 2pm: the store's flyer says cEDH, Wizards lists Commander Open Play; which is right, and what time do the monthly cEDH championships start?
Learn to Play: from what age, does a parent stay, what does it cost, how long is it, and what can a Pokemon child do here? **This one holds the jury score down** (loops 1 and 2; asked again 2026-12-22). Do you answer people who use the website: which forms, who, and how fast? Does somebody read the Instagram messages? The site sends people there. Do you hold things, which ones, and for how long? May one person take up to four seats?
Also from the loops: photos of the room on a full night and larger publisher pictures (both hold the score down too); which set is drafted on Friday and Saturday; one spelling for each night's name (Draft FNM, Pre-Modern, EDH or Commander); power level, proxies and how Commander tables form; who adds new sets.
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
often (nothing emails the store when a form arrives); how long to keep customers' form details (advice: 12 months) and backup copies; domain on Cloudflare; Cloudflare's Free plan or Paid, $5 a month (advice: Paid, before launch: the Free plan's daily limits stop the site for the rest of the day once they are used up, Paid keeps it open on a busy day).
