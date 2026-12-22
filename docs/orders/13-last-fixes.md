# Order 13: last fixes before the checks

**Goal:** Local players can see what is on this week, find a product or card, sell their cards, and hold a seat; staff can run all of it from a phone at the counter.

**To:** one coder, in `V:/MulliganGamesB` on `rebuild`. **Needs:** 11 and 12 (accepted, D39). Order 14 attacks a copy of the site at the same time, so do not touch `src/worker.js`, `src/worker/`, `src/admin/`, `migrations/`, `public/_headers` or `wrangler.jsonc`.
**Read:** D39, `public/js/admin/{night,ui,shop,words}.js`, `tools/check-{all,site}.mjs`.
**You may touch:** what is named below, and a test for each fix.

## Fix on the managers' pages
1. **The word "null"** stands under Copy email on every open night where everybody gave an email (`night.js`: `reach()` hands a `null` to `replaceChildren`). Fix it in `reach()`.
2. **Long text without a space** pushes the page sideways on a phone: at 320 an 80-letter event name makes Today 745 wide, an 80-letter set name does the same to Shop items. One rule for all six pages, not one per class.
3. **At 320 with text at 200%** the Sold out tag squeezes the item's name to three letters a line. The tag goes under the name when there is no room beside it.
4. **An item's price of 0** shows as $0.00 to managers while the website says "Ask at the counter". For an item, 0 is the same as empty: saved as no price, in the row and in the form. A fee of 0 for an event stays 0.
5. **The sample night contradicts itself:** "2 of 28 seats taken", "Full" and "1 waiting". In `src/demo/sample-rows.js` sample players fill every seat of that night, and one more waits.

## Change the checks (D39)
6. `check-site`, contrast: sample the ground at the corners of the words (the text's own rectangles), not of the element's box. No tag, class or page is exempt.
7. `check-site`, ring: judge the ring at the first Tab stop on a control. A later stop inside the same date or time field is the browser's own calendar button. Nothing else is skipped.
8. `check-site`, new, one line: no page shows the word `null`, `undefined`, `NaN` or `[object`.
9. `check-all`: run `check-site` also on the six managers' pages and on one open night with sign-ups (ask the local server for its id), and all of it in both themes. Raise the time limit of that step if it needs it.
10. `gaps.mjs`: the comment that says no ruling names the exceptions now says D39. Limits and exceptions stay as they are.

## Clear out
11. Delete `design/site/`. `design/directions/` stays exactly as it is.
12. Repair what pointed there: `DESIGN.md` (line 4 and the drawing steps: the examples are the pages in `src/`; also `css/<page>.css`), `docs/admin/design.md`, line 1 of `tools/art.mjs` (`public/img/art.svg`), and one line on top of `docs/copy/admin.md` and `pages.md` that their file names are from the old drawings. Old orders and DECISIONS.md stay as written.
13. `src/pages/privacy/index.astro`: the comment names a test that does not exist; it is `test/last-pages.test.mjs`. Add that "Cloudflare counts visits" comes from Cloudflare's own documents (D39), not from our code.

## Done when
- [ ] A night with one emailed person, opened at 390: picture, no "null". Put the fault back: check 8 fails on it. Take it out again.
- [ ] 80 letters without a space as event name, set name, item name, sale and note: `scrollWidth` is 320 at 320 on all six managers' pages and the open night. Picture of Shop items at 320 with 200% text, one item sold out.
- [ ] Price 0 typed in the row and in the form: `price_cents` is `null`, the row and the website both say ask at the counter. An event fee of 0 is still 0.
- [ ] The two changed checks: clean on all 15 pages plus the open night, both themes. Each still fails on a planted fault: pale words on the slanted tab, and a date field whose own ring is taken away.
- [ ] `grep -rn "design/site" .` (without `node_modules`, `.git`, `.work`) finds only DECISIONS.md, HANDOFF.md and `docs/orders/`. `git status` shows no change in `design/directions/`. `node tools/art.mjs` into a scratch file equals `public/img/art.svg`.
- [ ] `npm run check:all` passes 5 of 5, `npm run build:pages` passes, no page is over its weight limit. Say how long `check:all` takes. Your server is stopped.

**Out of scope:** new features, the Worker, the look of any page, `frame-src` (14 does it), pictures (07), the unused files named in `test/budget.test.mjs`, committing.
**Do not repeat:** the rest of 11 and 12, which the boss has driven; a rule that is in `site.css` already.
