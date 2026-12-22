# Order 11: Sell, Visit, Privacy, 404

The boss reads this once more when 10 is accepted.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 10 accepted (they share `dist/`, styles and tests, and the strict checks need its pages). **Task:** the last public pages, and the checks made strict again.
**Read:** order 09 "Moving a page" and "Sending" (both hold here), the design files as in order 09, `src/worker.js`, `public/js/rules.js`, `migrations/` (what is stored), DECISIONS D19, D25, D28.
**May touch:** `src/pages/{sell,visit,privacy}/`, `src/pages/404.astro`, `src/{components,styles}/`, `public/js/{sell,visit,404}.js`, `test/`, `tools/{a11y-check,check-all,check-site,gaps}.mjs`. A changed shared script needs a line in the
  report.

- **Sell:** one box, one card per line (D31, 08c point 6), up to 50 lines. No rates, and nothing asks for a condition; the wear guide is help. Until the owner answers, no page (Sell, 404) says how the store pays; the choice on the form is a wish (D32.2).
  "Your wish, not a promise. Ask at the counter what we pay." gets a line of its own: a mistake message takes the place of a field's help, and this one must stay.
- **Visit:** hours from `hours.js`, with today, championship days, dates with their own hours (08c) and the holiday line. Phone, email, parking and kids stay out until the owner confirms them.
- **Privacy** says only what is true of the code: each field each form stores, the spam check by Cloudflare, the network address used to limit tries and for that check and not
  stored by us, the theme saved in the browser, no tracking. How long it is kept waits for the owner: leave it out and name it in the report.
- **404:** the Mulligan button deals a real page. Not indexed, no canonical, and the four main links work with scripts off.
- **Checks strict again:** every page exists now, so a missing one fails `a11y-check` and `check-all` instead of being skipped. The dead-code test has no exceptions left.

## Done when
- [ ] On `npm run serve`: a sell list of 50 lines and a message arrive in `/admin/api`; line 51 is refused in words; hostile text in every field stays plain text; each refusal keeps what was typed.
- [ ] With scripts off both forms say where to go instead (D25).
- [ ] Each sentence on Privacy is matched in the report to the line of code or table that makes it true.
- [ ] `npm run check:all` passes with nothing skipped. The last check line of order 09, for these four pages.

**Out of scope:** new facts about the store, a map from another site, committing. **Do not repeat:** a promise about replies or deletion nobody made.
