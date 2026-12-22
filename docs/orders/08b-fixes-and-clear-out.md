# Order 08b: six fixes to Home, then clear out the first build

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Task:** the six fixes, one test each, then remove what is left of the first build, so `npm test` has no failures.
**Read:** DECISIONS D25 to D28, order 08 (its "May touch", its rules on `design/site/` and git, and "Part 1 is done when" all still hold).

## Fixes
1. **After closing the page still invites people in.** Wed Dec 23, 10:30pm: the header says "Opens Thu 2pm", the hero "Pauper Night is on now. Come in and join." At 11:30pm: "Free play tonight", tables "yours until 10pm".
   From closing time nothing is on now or open to join, unless it starts after closing. The hero says "Closed for tonight." and "Back on Thursday at 2pm with EDH Open Play.", with no orange button, as on a rest day.
2. **On a closed day the large place in the week list is empty** (Mon and Tue, every week). The next day the doors open takes it, with its nights at the size tonight has. Its title is "Tomorrow", or the weekday if it is later. The closed
   days before it stand above it in the same column, one line each: "Tuesday, Dec 22: Closed today", "Closed too". The other days follow on the right. Same parts and classes, nothing new drawn.
3. **Holiday line.** Show it when any of the seven listed days is inside `from` and `until`, at the top beside "This week", not in the small print below: "Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you
   travel." On a date inside, the open line on every page (header and Visit) says "Holiday hours: check our Instagram", without the green dot: on Christmas Day it now says "Open now, until midnight", which nobody confirmed.
4. **Headings jump from h1 to h3.** The cards are h3 and come before the first h2. Give the hand a hidden h2. `a11y-check` tests heading order on the drawn page, since the built file does not show it.
5. **Pictures the scripts add have no width and height.** `pic()` sets both from the data. The old image test skips what is inside a `<template>`, and `a11y-check` looks at the drawn page instead.
6. **`a11y-check` contrast** also covers header and footer. The rest of its change is right: cards still held in the fan, names cut at two lines and the old menu stay out of it.

## Clear out the first build
- Delete what only the old Home and shell used: `home-live, motion-boot, open-chip, rel-tabs, site, today` in `public/js`, the old fonts, and the old small release pictures nothing names. The other pages' old scripts go with 09 to 11;
  the dead-code test lists them by name with the order that removes each, and fails on any other unused file.
- Keep every test of logic, Worker, admin, demo and hostile input.
- **Rewrite for the pages that exist** (they stop at the first missing page today, so Home was never asked): one h1 and heading order, named navs and tables, unique ids, no control inside a control, image files and sizes, title and
  description, canonical, Open Graph, Store data, sitemap, no inline code, no "The" headings, preloaded fonts, preview build (noindex, banner, paths, no field names). They print the pages they ran on.
- **Delete** tests of the old look: pockets, binder week, clipboard, stickers, release ads, rotation markup, Instagram cards, menu sheet, old style files. The rule against "Ask at the counter" was about a sticker on every night; the one
  line under the list stays, so that test goes too.
- The weight budget is Home as measured plus 5%.
- `build-pages.mjs`: preview banner in the new colours, no purple; every path works under the preview's folder, including those inside scripts.

## Done when
- [ ] `npm run build`, then `npm test`: no failures. The report names each deleted test with its reason and each skipped one.
- [ ] Home still passes every line of "Part 1 is done when" in order 08.
- [ ] Pictures at 390, 768 and 1440: Monday and Tuesday in both themes; Wednesday 10:30pm and 11:30pm; Dec 22 and Dec 25 with live data loaded; a Monday with an event.
- [ ] `npm run build:pages`: Home works under `/Mulligan-Games-B/` with cards, pictures and demo data. `dist/` holds no demo code, fixtures or `/design/` path. Your server is stopped.

**Out of scope:** other pages, new drawings, the Worker, publishing, committing. **Do not repeat:** a test loosened to pass; a silent skip; "On now" when the doors are shut.
