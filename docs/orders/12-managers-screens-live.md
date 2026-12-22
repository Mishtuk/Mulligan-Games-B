# Order 12: Managers' screens, live (takes in the old 13)

Final after the advisor's read.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** second coder. **Needs:** 03, 05e, 08c. **Task:** the six drawn pages on the real back end, and on the demo in the preview.
**Design files:** `design/site/admin/` at commit 92cb7f1. **Read:** `docs/admin/design.md`, `docs/copy/admin.md`, `.work/05c/report.md` ("Back-end facts", "Needed from others"), `.work/05e/report.md`, DECISIONS D19, D31 to D35, `src/admin/index.js`, `public/js/{api,rules,nights,hours}.js`.

## Where you work (D35.6)
- Your own worktree, `V:/MulliganGamesB-managers`, branch `managers`; the coordinator makes it, commits and merges. Its own `npm ci`, `dist/` and server port (4330). `.work/` lies only in `V:/MulliganGamesB`: read there, write your own in your tree.
- **May touch:** `src/pages/admin/`, `src/layouts/Admin.astro`, `src/styles/admin.css`, `public/js/admin/`, `src/admin/index.js` (only the points named here), the messages in `public/js/rules.js`, one line in `src/pages/sitemap.xml.ts`, `docs/admin/design.md` (its file list), `test/built.mjs` (its `pages` leaves out `admin/`), new tests in `test/admin-*.test.mjs`, which check the managers' pages,
  and old tests that check a word changed here (never their logic). **After 09 is merged into your branch, not before:** the managers' part of `tools/build-pages.mjs` and its test, and the sale line. After each merge: build, test and look at the six pages again, because `site.css` is shared.
- **Not yours:** `nights.js`, `hours.js`, `api.js`, `theme.js`, `src/demo/`, `package.json`, `site.css`, public pages. If one must change, stop there and say so in the report. No `git stash`, `checkout`, `restore`, `reset` or `clean`.

## Moving the pages
- Same markup, classes and behaviour. Hours and the list of releases come from `src/data` at build time. Not indexed, no canonical, not in the sitemap, own titles; no public header, footer or store data block. No inline script or style.
- `fixtures.js`, `?case=` and `?text=` do not ship. `admin` comes from `api.js`; the clock is the real one. Only the preview's `api.js` has a `reset`, and importing it by name breaks the live one: `import * as back from '/js/api.js'`, and the demo is `'reset' in back`. Then the page draws its bar with Start over, and `dev@localhost` reads "you (demo)", also in "Signed in as". Start over also clears notes and drafts. The live build has no bar,
  and the preview has one bar, not two: the one `build-pages.mjs` adds to managers' pages goes.
- **Night words come from our `nights.js` and `hours.js`,** whose calls also take the day's doors, typed days and holiday dates; the design's do not. "The website says", the preview in the event form and Today's first line say exactly what the public page says for that night and date.
- `theme.js` hides the floating button while you read. Here it stands in the header and must stay in sight.
- **Words:** every table of `docs/copy/admin.md`; they win over the drawn words, and its "Lines that go" goes. That includes the messages in `rules.js` and `src/admin/index.js`, and the tabs "Coming", "Weekly", "Hours", on one line at 320.

## What is new
- **Dates nobody confirmed** (Dec 24 to Jan 1, D28): Today and an open night now say usual hours while the website says "Check first". On such a date without typed hours both say: "The hours of this date are not confirmed, so the website says Check first." with the link "Close or change a date", which opens Hours on that date. Typing the usual hours
  there confirms it.
- **Waiting in the inbox:** `me()` counts a want list or hold that is put aside only once its date has passed: `until` empty or before the store's today, bound with `?`. Test: yesterday, today, tomorrow, empty, done.
- **A price or quantity that did not arrive** (D35.3). A change is kept until its answer arrives; today `late.delete` runs before the request. When the page is left without that answer, the change is still sent, and a note stays in this tab (`sessionStorage`), one per item and field: item id, item name, field, old value, new value, time.
  The next managers' page that finds a note loads the items first. Already the new value: forget it. Still the old value and the note under ten minutes old: send it again. Anything else: do not send, because somebody else may have changed it, and say on top "One change may not have saved: Black knight, quantity 1. Check it." with a link to that item.
  A send that fails says "One change did not save: Black knight, quantity 1." with Try again (signed out: Reload, and the note stays). A note is never dropped in silence. These notes hold no player's name or email. In the demo the first send may never finish, so there the note does the work.
- **No answer to an add** (night, weekly night, item, sale, walk-in): it may have saved. Try again loads the list first; a new row with the same values that was not there before means saved: say so and do not send again.
- **Half-typed forms** keep their own draft in the tab as drawn, a walk-in's name too, until saved or thrown away.
- **Two sales at once:** Home shows the one that ends first. The other says so under its line: "Home shows one sale at a time: the one that ends first."
- Nothing else is added.

## Must still be true (drawn already; prove each on the real back end)
- Putting a weekly night back also brings back dates taken off one by one; a cancelled date stays cancelled; both questions say so and point to Cancel for a single night. Fewer weekly seats skip the full dates, and the question names them. A weekly night's date cannot move.
- Date starts at today, a past date warns and asks. An outside sign-up link warns when people already signed up here. Notes carry "Shown on the website".
- A second press while saving does nothing: one walk-in, not two. Half-typed text survives a reload and signing in again.

## Done when
- [ ] On `npm run serve` at 390, from Today: a night with sign-ups is cancelled in three taps, says Cancelled on Home a minute later and stands in the Log. A walk-in over the seats, a closed date and its way back show on both sides too.
- [ ] Ten singles added by keyboard alone (`.work/05c/keys.mjs` as a pattern) are in `/api/stock`; one is found, changed and set to sold out in its row; a want list is put aside, and marked done.
- [ ] Each form and each row action, one test or script line: saved, refused, no connection, signed out. What was typed stays. `<img src=x onerror=alert(1)>` in every text field is plain text on the managers' page, in the Log and on the public page. A test finds no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `style=` or `on...=` in these pages and scripts.
- [ ] Minus, then leave at once: 1 is kept, on the server and in the preview. With that request blocked twice the line shows, and Try again saves. The Log has one line, not two. A save that arrived but whose answer was lost, then 0 set by somebody else: it stays 0 and the "may not have saved" line shows; the same for a note over ten minutes old. An add whose answer was lost, then Try again: one row.
- [ ] Preview build: the same jobs work, survive a reload, and Start over brings the samples back; an item and a cancelled night show on the preview's public page; no request to another host. `dist/` has no demo bar, no "Sample:", no `fixtures`. Built managers' pages contain nothing from the database and no email address (a test).
- [ ] 400 items: Find answers in under 100 ms on this computer; say the time for 2,000.
- [ ] Build, `npm test`, `build:pages`, and `check-site` on the six pages in both themes pass; 320 to 1920 and 200% text; pictures of the six at 390 and 1280. Differences from the design are named.

**Out of scope:** real Cloudflare Access and D1 (14, 16), roles, photos, bulk paste, email, two managers changing one number at the same moment, deleting `design/site/`, committing.
**Do not repeat:** a limit written twice (`rules.js` has them); a second copy of night words or hours.
