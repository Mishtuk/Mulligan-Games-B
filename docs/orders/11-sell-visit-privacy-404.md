# Order 11: Sell, Visit, Privacy, 404

DRAFT (boss, 2026-12-22): check against 05b's report before sending.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 10 accepted (they share `dist/`, styles and tests, and the strict checks need its pages). **Task:** the last public pages, and the checks made strict again.
**Read:** order 09 "Moving a page" and "Sending" (both hold here), the files of the named commit, `src/worker.js` (sell list rows), `public/js/rules.js`, `migrations/` (what is stored), DECISIONS D19, D25, D28.
**May touch:** `src/pages/{sell,visit,privacy}/`, `src/pages/404.astro`, `src/{components,styles}/`, `public/js/{sell,visit,404}.js`, `test/`, `tools/{a11y-check,check-all,check-site,gaps}.mjs`. A changed shared script needs a line in the
  report. `src/worker.js`: only the two points under Sell.

- **Sell:** up to 40 rows, added and removed by thumb and by keyboard, focus never lost. Blank rows are skipped, as the Worker does. No rates.
  In the Worker: `MAX_BODY` 64,000 (a full list in Japanese is 39 KB, over today's limit), and `saveBuylist` in one `DB.batch`, rows using `(SELECT max(id) FROM buylists)`, so a failure midway leaves no half list.
- **Visit:** hours from `hours.js`, with today, championship days and the holiday line from 08b. Phone, email, parking and kids stay out until the owner confirms them.
- **Privacy** says only what is true of the code: each field each form stores, the spam check by Cloudflare, the network address used to limit tries and for that check and not
  stored by us, the theme saved in the browser, no tracking. How long it is kept waits for the owner: leave it out and name it in the report.
- **404:** the Mulligan button deals a real page. Not indexed, no canonical, and the four main links work with scripts off.
- **Checks strict again:** every page exists now, so a missing one fails `a11y-check` and `check-all` instead of being skipped. The dead-code test has no exceptions left.

## Done when
- [ ] On `npm run serve`: a sell list of 40 rows and a message arrive in `/admin/api`; row 41 is refused in words; 40 full-length Japanese rows arrive whole; a row that
  fails stores nothing (both are tests); hostile text in every field stays plain text; each refusal keeps what was typed.
- [ ] With scripts off both forms say where to go instead (D25).
- [ ] Each sentence on Privacy is matched in the report to the line of code or table that makes it true.
- [ ] `npm run check:all` passes with nothing skipped. The last check line of order 09, for these four pages.

**Out of scope:** new facts about the store, a map from another site, committing. **Do not repeat:** a promise about replies or deletion nobody made.
