# Order 15: jury loops

Final, with the design advisor's changes. Goes out once 14 is accepted. One loop is written here; it runs up to six times.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** five jurors, one judge, then writer, designer and coder. The coordinator starts them; the boss assigns and checks. **Needs:** 14 accepted, everything in one branch, all words in, `design/site/` gone.

## One loop
1. **Gate (coordinator).** `npm run check:all` and `npm run build:pages` pass on the commit to be judged. No jury looks at a build that fails.
2. **Set up.** A copy of that commit in the scratchpad, built. Per juror one server of their own (`PORT=4341` to `4345`, `node tools/serve.mjs`), so nobody sees another's test data. One script fills each server alike, in every loop, so scores compare: 40 singles, a sale, one full and one cancelled night. Pictures in a folder outside the repo whose name says nothing: every public page, Star Trek, Nauctis and Diva Fever, and the six managers' pages, at 390 and 1440, dark and light;
   Singles also with three cards picked (from loop 2); Home and Events also as on an open Saturday at 3:30 pm and on a closed day (the clock is set in the browser, as `.work/10/lib.mjs` does).
3. **Jury.** Five new agents each loop, side by side. The prompt carries one viewpoint, the pictures, an address, the sheet below and the 0 to 5 anchors of the role file. They open no file of the repo. They are not told who made it, which loop it is, earlier scores, known weak spots or each other. Told once: stock, sale, sign-ups and rows starting with "Sample:" are test data and do not count; the site takes no payment on purpose.
4. **Judge.** A new agent. Looks alone first, writes a ranking of the weakest pages, and only then reads the five sheets, the last verdict and "Known" below. Writes `docs/jury/loop-N-verdict.md`: scores exactly as given, averages per item and overall, pass or fail, whether each fix of the last loop held, and whether a gain comes from fixes that held or from different jurors. Then **at most five fixes**: page, width, what is wrong, what fixed looks like, and who (words, look, build). The first one or two lift the most ordinary page, not repair it. Small faults go in one batch line. Then **Keep:** three things no fix may change. What only the owner can give (photos, phone, larger pictures, an answer) is listed apart, not as a fix. The jury's sheets go word for word into `docs/jury/loop-N-reports.md`.
5. **Rule (boss).** A fix that breaks a hard rule, a decision here or an owner's order is struck, with the reason in DECISIONS.md. A fix that adds something to a page says what leaves. No fix beyond the list.
6. **Fix, one after the other in one folder.** *Words:* the writer changes `docs/copy/`, the coder puts them in. *Look:* the designer works in the site itself (`src/styles/`, markup in `src/pages/` and `src/components/`), keeps `DESIGN.md` true, and touches no script, Worker or test. *Build:* the coder, with a test for each fault that a test can catch. An advisor settles a disagreement in one ruling.
7. **Check (boss).** Each fix on the running page at the width named, and the three Keeps, before and after side by side; then the gate again. One commit per loop. Then the next loop.

## Viewpoints and what each must do first (on the running site, phone first)
| Juror | Jobs |
|---|---|
| 1 Commander regular | What is on tonight and on Saturday; hold two seats; find one card, and put a missing one on the want list |
| 2 Store manager | On the phone: cancel tonight, add a single, close a date, answer a want list; then see each on the public site |
| 3 Art director | Every page at 1440 and 390 in both themes; which page is not of the same family |
| 4 Pokemon parent, first visit | What is in the Delta Reign box and how to ask for one; when to come, where it is, is a beginner welcome |
| 5 Usability and access | Keyboard only, 320 wide, doubled text, reduced motion, scripts off, one refused form |

Every juror also watches the deal, the stage turning and a first load on a slow phone, and walks Home, Events, Shop, Sell and Visit in one go.

## Score sheet (each juror; one sheet for the whole site)
Gut reaction, two sentences, from the pictures alone. Then the jobs: done or not, how many taps, where it stuck. Then, 0 to 5, halves allowed:

| Item | Score | Page, width, what you saw |
|---|---|---|
| 1 Identity: could only be this shop | | |
| 2 Composition and hierarchy | | |
| 3 Type | | |
| 4 Colour, both themes | | |
| 5 Imagery | | |
| 6 Phone use: tonight, a product, directions, each in one tap | | |
| 7 Craft: states, motion, detail | | |
| 8 Words: true, short, local | | |

Average (add up, divide by 8). Three changes that would raise it most. Which page would you forget by tomorrow? What one change would make you show it to a friend? What must not be touched? Anything you would refuse to ship. What you did not check.

## Pass and stop (PLAN.md)
**Pass:** the average of all 40 scores is 4.5 or more, no single score under 4, gate clean. **Stop** after six loops, or when two loops in a row gain under 0.1. Scores are reported as given, pass or not; nobody asks a juror to think again. If only the owner's list stands between the site and the mark, stop and say so.

## Known, for the judge only
D26 point 3 (empty half of the wide hero with scripts off, Mulligan bar below the fold on short phones, loose space under the address button). A sliver of the next line under a title cut at two lines on phones. Picture files larger than needed on small cards, blurred small print on boxes, five sets with a drawing in place of a publisher's picture (07, waits for the owner). Home is at its weight limit: what goes in there first replaces something; how far the limit may rise is in D39.

## Done when
- [ ] The mark is met, or the stop rule is reached and says which. Every loop has its sheets, verdict and a before/after picture per fix.
- [ ] Gate clean on the last commit. Never tried by us: Safari, Firefox, a real phone, a screen reader. The report says so and 16 puts them on the owner's list.

**Out of scope:** new pages or features, new pictures without the owner's yes, publishing. **Do not repeat:** a fix the last loop already made and the judge calls held.
