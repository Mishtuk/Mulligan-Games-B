# Order 11: Sell, Visit, Privacy, 404

Final. Goes out when 10 is accepted.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 10 accepted (they share `dist/`, styles and tests, and the strict checks need its pages). **Task:** the last public pages, and the checks made strict again.
**Read:** order 09 "Moving a page" and "Sending" (both hold here), the design files of commit b59d5d8, `.work/05d/report.md` (4 and 6), `docs/copy/pages.md`, `src/worker.js`, `public/js/rules.js`, `migrations/` (what is stored), DECISIONS D19, D25, D28, D31 to D34.
**May touch:** `src/pages/{sell,visit,privacy}/`, `src/pages/404.astro`, `src/{components,styles}/`, `public/js/{sell,visit,404}.js`, the old scripts named below (to delete), `test/`, `tools/{a11y-check,check-all,check-site,gaps,build-pages}.mjs`. A changed shared script needs a line in the
  report.

- **Words:** the tables "Sell", "Visit", "Hours not confirmed", "Privacy" and "Page not found" of `docs/copy/pages.md`, and the writer's new slots; they win over the drawn words. Not the "Second versions".
- **Sell:** one box, field `cards`, one card per line (D31, 08c point 6), up to 50 lines. The wear guide stands open beside the box from 60rem of page width and is one closed line below that; hidden with scripts off, like the form. No rates, and nothing asks for a condition; the wear guide is help. Until the owner answers, no page (Sell, 404) says how the store pays; the choice on the form is a wish (D32.2).
  "Your wish, not a promise. Ask at the counter what we pay." gets a line of its own: a mistake message takes the place of a field's help, and this one must stay.
- **Visit:** hours from our `hours.js` and `shell.js`, not the design's table: that one prints usual hours on unconfirmed dates, where ours says "Not confirmed". A date with its own hours has the date beside the weekday; those after the seven stand in
  the short list under the table ("Thu, Jan 7: noon to 5pm"). The holiday line stays while one of the seven is unconfirmed. "Who teaches" as in 09. Phone, email, parking and kids stay out until the owner confirms them.
- **Privacy** says only what is true of the code: each field each form stores, the spam check by Cloudflare, the network address used to limit tries and for that check and not
  stored by us, the theme saved in the browser, no tracking. Two things are stored that no visitor types: the store's own marks
  (done, waitlist, put aside until) and the names a manager adds at the counter, without an email. "Only what you type" is then not quite true: use the writer's line for it.
  It also says: Cloudflare runs the site and sees the internet address and the pages opened; searched words can stand in the page address and are not saved; no ads and no tracking code, but Cloudflare counts visits for the store. It does not claim
  "no cookies" or "no visitor counting". The preview (`build-pages.mjs`) puts its own line first: what is typed stays in this browser until the demo is reset or site data is cleared, and the rest of the page is about the finished site. How long it is kept waits for the owner: leave it out and name it in the report.
- **404:** the Mulligan button deals a real page. Not indexed, no canonical, and the four main links work with scripts off.
- **Checks strict again:** every page exists now, so a missing one fails `a11y-check` and `check-all` instead of being skipped. The dead-code test has no exceptions left, so what remains of the first build's scripts goes (`visit-contact.js`, `visit-hours.js`, `form-check.js`).

## Done when
- [ ] On `npm run serve`: a sell list of 50 lines and a message arrive in `/admin/api`; line 51 is refused in words; hostile text in every field stays plain text; each refusal keeps what was typed.
- [ ] With scripts off both forms say where to go instead (D25).
- [ ] Each sentence on Privacy is matched in the report to the line of code or table that makes it true.
- [ ] `npm run check:all` passes with nothing skipped. The last check line of order 09, for these four pages.

**Out of scope:** new facts about the store, a map from another site, committing. **Do not repeat:** a promise about replies or deletion nobody made.
