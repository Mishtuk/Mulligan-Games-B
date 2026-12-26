# Handoff

**State on 2026-12-25:** the website is built from scratch on branch `rebuild`, checked, and ready to go live. It is not online, and nothing goes online without the owner's yes.
The public preview (https://mishtuk.github.io/Mulligan-Games-B/, managers at `/admin/`) shows the rebuild since 2026-12-23, by the owner's order; it is a demo and keeps everything in the visitor's own browser. `main` still holds the first build (tag `v1-first-build`). Start with `README.md`: how to run and check it, where things are, what nobody has tried.

## Done
Every order is in `docs/orders/`, every ruling with its reason in `DECISIONS.md`.

| What | Orders | Accepted |
|---|---|---|
| Look: three Home pages, a jury, one winner; then every page and the managers' screens | 01, 05a to 05e | D24, D26, D31, D34, D35 |
| Managers' area, database, forms and public lists | 02, 08c, 12 | D20, D33, D39 |
| Public pages: Home, Events and sign-up, Shop, ten sets, singles, Sell, Visit, Privacy, 404 | 04, 08, 08b, 09, 10, 11, 13 | D28, D30, D36, D37, D39 |
| Words | 06 | D32 |
| Preview that works without a server | 03 | D22 |
| Security: two checks and a recheck, nothing open above low | 14 | D40 |
| Three jury loops and the last list | 15, 15a, 15b, 15c | D41 to D43 |
| Hand-over: README, launch guide, page for managers, questions, restore drill | 16 | D44 |
| After the owner saw the preview: nothing covers text, box colours, cards that come up; the drawings cut anew; a jury that gives orders | 17 | D45 to D49 |
| Second jury: 51 points, eight orders (raised cards, card backs, list fields, words for tonight, filter and Back, four drawings, managers' warnings, distances) | 18 | D50 |
| Third jury, 8 to 9 of 10: case closed with five small last orders | 19 | D51 |
| After the owner saw redrawn faces on a box: all set pictures and the logo made again; the publishers' larger files for five; three small boxes enlarged one to one with the original | none | D52, D53 |
| After the owner asked that nothing snaps: every change filmed, and one sheet of paper for all of them, public and managers | none | D54 |

**The jury's mark was not met:** 4.05, 4.09 and 4.09 of 5, the mark was 4.5 (`docs/jury/loop-3-verdict.md`). The judge expects about 4.3 once the owner has answered; photos of the room and the answer about children count most.

## Waiting for the owner
Everything is in `docs/questions.md`: 54 questions, most useful first, and at the end what needs a yes. The four to answer before going live stand at its top.
- **Pictures for the new sets (order 07)** is the only order not started: it needs question 12. The sets we have were done on 2026-12-25 (D53); larger real files of the three boxes, best from the store's distributors, would still beat them (`docs/research/releases.md`).
- **The Sunday flyer** (`ig-series`) says cEDH at 2pm. Do not show it before question 15 is answered.

## How to go on
1. **An answer comes in:** its sentence is often ready in `docs/copy/`; facts go into `src/data/`. Then `npm run check:all`.
2. **The owner says yes to the new site:** merge `rebuild` into `main`, then `docs/launch.md` from the top. Its fifteen checks are the first proof at Cloudflare itself: sign-in, database, spam check, limits, daily job.
3. **The owner wants the preview renewed:** `npm run build:pages`, and `dist-pages/` with an empty `.nojekyll` goes as a normal commit on branch `gh-pages`.
4. **A new set comes out:** README, "Add a set". The list ends in March 2027.
5. **Photos of the room come:** no page has a place for them yet. The designer makes one (question 1).

## Good to know before changing something
- On a phone a day card shows four nights. With a fifth night and several long names its paper can cover part of the date; "Today" and the list below still say it. A normal day with one more night fits.
- Home has about 70 bytes left, Events about 40. The limits are in `test/budget.test.mjs` and rise only for more sets, four at most (D44); D45 and D54 raised them for what the owner asked after seeing the preview.
- Something new that appears or goes: a press through `swap()`, an answer from the store through `news()` (`js/theme.js`; DESIGN.md, Motion). Never a cross-fade of two texts. The page changes a moment after the press, so a button that saves stays busy until the change is there (`act()` around the `news()`), or a second tap counts twice; `test/late.test.mjs` presses in between.
- A page with a form never reloads itself; only Home does (D27).
- "Take one off" does not remember that a card was taken, and two managers in the same second count down from one number (D42.9). Both need a column and a check in the Worker. Build it if the store asks.
- No fault is logged, because a log would keep visitors' internet addresses and Privacy says we do not (`observability` in `wrangler.jsonc`). Change Privacy first.
- The security reports are in `.work/14`, `14b` and `14c` on this computer, not in git, because the repo is public. Keep them out.
- All three dockets are in: twelve orders (D49), eight (D50) and five (D51, `docs/orders/19-docket.md`), live on the preview since 2026-12-24. The jury closed the case: no further round, only a tester after a change. All worktrees `V:/MulliganGamesB-*` are merged and can go. The managers' browser scripts are saved in `.work/12/`.
