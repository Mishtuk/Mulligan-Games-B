# Order 09: Events and sign-up, live

DRAFT (boss, 2026-12-22): check against 05b's report and name its commit before sending.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 05b and 08b accepted. **Task:** the Events page on live data, a sign-up that sends, and the shared parts Shop, Sell and Visit will use.
**Read:** 05b's report ("Carry over"), `DESIGN.md` (forms, messages, lists), DECISIONS D19 point 1 and D25 to D28, the Events files of the named commit, `src/worker.js`, `src/worker/public.js`, `public/js/{api,rules,form-state}.js`.
**May touch:** `src/{pages,components,layouts,styles,lib}/`, `public/js/`, `test/`, `tools/{build-pages,a11y-check,check-site}.mjs`, `src/demo/api-demo.js`,
  `src/worker.js` (only to remove `/api/seats`).

## Moving a page (also holds for 10 and 11)
- Take design files from the named commit, never the live folder. Same markup, classes and words. Page styles go in their own file, loaded by that page only. No fixtures and no test switch ship.
- For shared scripts `public/js` is the truth: what 08b fixed in `hours`, `nights`, `week` and `shell` stays. Bring the designer's later changes into them by hand and list each. The design's `shell.js` joins ours; it does not replace it.
- The built page carries what we know from `src/data`, so it is true with scripts off. Live data corrects it, always with `textContent`; only http(s) links; ids from the address only pick from known entries.
- Bring in `forms.js` and `shared.css` here. Keep `form-state.js` (`rules.js` needs it); drop only what nothing uses.
- Delete the first build's scripts and tests for that page. No `git stash`, `checkout`, `restore`, `reset` or `clean`.

## Events
- Seven cards, filter, list, the weeks after, championships, all from `/api/live`. "Nights can change" stays until it loads.
- **On a date whose hours are not confirmed** (D28 point 4) a night keeps its name, time and fee, but its word is "Check first", on Home, in the list and on the cards: no "Hold a seat", "Just come in" or "Started earlier". Cancelled stays
  Cancelled, and an outside sign-up link stays. One rule in `nights.js`, one test. The form leaves these nights out.
- `pickStage` (D24) has no test: add one, with the days Dec 22, Dec 25, Feb 5 and Feb 12.
- The form offers only nights that take sign-ups here. `/events/?night=<id>#seat` picks one, or says that night takes no sign-ups.
- **Sending, for all four forms:** `send(form, data)` in `api.js` posts to the Worker and reads the address it is redirected to: `sent=signup`, `sent=waitlist` or `signup=error`. The Worker's answers do not change. No connection, 403
  and 429 have their own words. The Worker gives one error for every other refusal, so sign-up has one text for all causes: "That did not go through. If you signed up before, you already have your place." Nothing typed is ever lost, or
  put in an address.
- **In the preview** the stand-in for `api.js` also exports `send`. It runs the Worker's own form code on the demo database in this browser, so a sign-up then shows in the managers' demo. The "forms don't send" script and page go. Fields
  keep their names, and forms get `method="dialog"` as the managers' pages do, so nothing typed reaches an address with scripts off. The banner, a line by the button and the "sent" panel all say: "Demo: this stays in your browser. The
  store does not get it." Nobody may leave the preview believing they hold a real seat.
- **Spam check:** one component, drawn only when the site key is set. Its token works once, so it is reset after every failed send. Blocked or not loaded: the help text shows and typed text stays. The hidden `website` field stays.
- **One calendar file maker:** the page's own (`calendar.js`), because a night a manager adds exists only in live data. Move every `.ics` test in `test/events.test.mjs` to it, as strict as now: escaping, 75-byte
  folding, line ends, hostile title, all-day entry without a time, store time zone. One difference is allowed: a line break in a title becomes a space. From `src/lib/events.js`
  remove only the calendar part.
- Remove `/api/seats`, its test and its line in `build-pages.mjs`.

## Done when
- [ ] On `npm run serve`: a seat is taken, the last seat gives a waitlist place, a second try with the same email gets the refusal text. Each shows in `/admin/api`.
- [ ] A night cancelled by a manager says Cancelled on a reload over a minute later and leaves the form. A hostile name, note and title stay plain text on the page, in the calendar file and in `/admin/api`.
- [ ] In the preview build a sign-up appears in the managers' demo of the same browser, with no request to another host and nothing typed in any address, scripts on or off; every demo notice shows.
- [ ] Every form state from `DESIGN.md` has a picture at 390 from the built site. With scripts off the page says how to sign up instead.
- [ ] Build, `npm test`, `a11y-check`, `check-site` and `build:pages` pass; no console or policy error; 320 to 1920, both themes, 200% text. Differences from the design are named.

**Out of scope:** Shop, Sell, Visit, new Worker routes, emails to players, committing. **Do not repeat:** a second copy of hours, nights or form code; a form that looks ready and always fails.
