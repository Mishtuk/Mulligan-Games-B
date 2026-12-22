# Order 09: Events and sign-up, live

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 08c and 05d accepted. **Task:** the Events page on live data, a sign-up that sends, and the shared parts Shop, Sell and Visit will use.
**Design files:** commit b59d5d8 (05b with 05d on top). **Read:** `.work/05b/report.md` ("Carry over", "For the coder"), `DESIGN.md` (forms, lists, inner pages), DECISIONS D19 point 1, D25 to D34,
`src/worker.js`, `public/js/{api,rules,form-state}.js`, `docs/copy/pages.md`.
**May touch:** `src/{pages,components,layouts,styles,lib}/`, `public/js/`, `public/img/art.svg`, `test/`, `tools/{build-pages,a11y-check,check-site,cdp}.mjs`, `src/data/releases.json` (its `line` texts only), `src/demo/api-demo.js`, `src/worker.js` (only to remove `/api/seats`).

## Moving a page (also holds for 10 and 11)
- Take design files from the named commit, never the live folder. Same markup, classes and words; the words on a night come from `nights.js`. Page styles in their own file, loaded by that page only; `shared.css` by every inner page. No
  fixtures and no test switch ship.
- For shared scripts `public/js` is the truth. Bring over from the design: `art.svg`, `SCENE` and the exported `card()` in `cards.js`, `forms.js`, `shell.js` (joins ours). Our `state()`, `sevenDays()` and `openState()` also take the
  day's doors, typed days and holiday dates; the design's calls do not, so add them. List each hand-made change.
- The built page carries what we know from `src/data`, so it is true with scripts off. Live data corrects it, always with `textContent`; only http(s) links; ids from the address only pick from known entries.
- **The open line is true on every page:** each page asks `/api/live` once and the header follows it, because a manager can now close a date (replaces that part of D27). The holiday line stands on Events as on Home.
- **Nothing to tap that leads nowhere.** Links that need a script (Hold a seat, Ask us to hold one) are `needs-js`. A form's button is disabled in the HTML until its script is ready; without scripts the help text stands there (D25).
- Delete the first build's scripts and tests for that page; keep `form-state.js` (`rules.js` needs it). No `git stash`, `checkout`, `restore`, `reset` or `clean`.

## Words (Home and Events; the rest comes with 10 and 11)
- Put in the tables "Shared" (all three), "Home" and "Events" of `docs/copy/pages.md`; they win over the drawn words. Not its "Second versions": those wait for the owner. A test that checks old words changes with them, never its logic.
- **Today or Tonight** (D32.1): one function in `nights.js` for cards, list, hero, "+3 more" and "Closed for", tested at 4:59pm and 5pm. An event in a sentence keeps going by its own start.
- **Not known, so not said** (D32.2), also in the page built for scripts off: no "free play", "use a table" or "the tables are yours", and Home does not say how the store pays. If the deck still has no line for one: "Open today" / "Open tonight",
  "Nothing is booked. Come in anyway.", "Sell us your cards", "Ask at the counter what we pay."

## Dates with their own or no hours (D33; Home and Events, a test each)
- A day with typed hours shows them beside its date in the week list, large or not: "Thursday Dec 24, noon to 5pm", also when every night on it is cancelled or nothing is booked.
- `champLine` says "Check first" on an unconfirmed date when there is no outside link. `teacher()` and "of the next 7 days" skip unconfirmed dates.
- The header: after closing or on a closed day, with the next day unconfirmed, "Closed for tonight" / "Closed today"; "Holiday hours: check first" only when today is unconfirmed.

## Events
- **Notes** (D32.3): under the event's name in the seven-day list and in the weeks after, in full, also when cancelled; not on Home, the cards or in the calendar file. `textContent`, line breaks become spaces, nothing drawn when empty. 500 letters
  without a space must not widen the page at 320.
- Seven cards, filter, list, the three weeks after (`sevenDays` from day 7, 14 and 21, never plus 7 x 24 hours), championships. The count of a week leaves cancelled ones out, with a filter too; "Nothing booked yet" only when the week has no line at all (D34). "Nights can change" stays until live data loads.
- The form has `people`, 1 to 4, and the sent panel repeats it. It offers only nights that take sign-ups here, and leaves out "Check first" and shut nights. `/events/?night=<id>#seat` picks one, or says that night takes none. The focus must end on the heading: today the browser takes it away again when the address has `#seat`.
- **Sending, for all four forms:** `send(form, data)` in `api.js` posts the FormData unchanged (URL-encoded, a full Japanese list is over the size limit) and reads the address it is sent back to: `sent=signup`, `sent=waitlist` or `signup=error`. The Worker's answers do not change. No connection, 403 and 429 have
  their own words; every other refusal has the page's one text. Nothing typed is lost, or put in an address.
- **In the preview** the stand-in for `api.js` also exports `send`. It runs the Worker's own form code on the demo database in this browser, so a sign-up shows in the managers' demo (D29). The "forms don't send" script and page go. Fields keep
  their names, and forms get `method="dialog"`, so nothing typed reaches an address. The banner, a line by the button and the sent panel say: "Demo: this stays in your browser. The store does not get it."
- **Spam check:** one component, drawn only when the site key is set. Its token works once, so it is reset after every failed send. Blocked: the help text shows and typed text stays. The hidden `website` field stays.
- **One calendar file maker:** the page's own `calendar.js`, because a night a manager adds exists only in live data. Move every `.ics` test in `test/events.test.mjs` to it, as strict as now: escaping, 75-byte folding, line ends, hostile
  title, all-day entry without a time, store time zone. One difference is allowed: a line break in a title becomes a space.
- **Sale line,** one function in `nights.js`, for Home, Shop and the managers: details, a full stop if there is none, "Until Jan 2."
- Remove `/api/seats`, its test and its line in `build-pages.mjs`.
- **Test browser:** now and then a page never finishes loading (27 of 768 loads with four tabs at once; the server and the disk were idle in a second run). `go()` in `cdp.mjs` gives up after 15 s, loads once more, says so, and fails the second time.

## Done when
- [ ] On `npm run serve`: 2 seats are taken in one go, a party that does not fit waits, a second try with the same email gets the refusal text. Each shows in `/admin/api`.
- [ ] A night cancelled, or its date closed, says so on a reload over a minute later and leaves the form. A hostile name, sign-up note, event note and title stay plain text on the page, in the calendar file and in `/admin/api`.
- [ ] A note typed on a weekly night in `/admin/api` stands under each of its dates on Events. A search of the built site finds "free play" nowhere, and on Home and Events no "store credit", "cash or credit", "In store" or "we write to you".
- [ ] In the preview build a sign-up appears in the managers' demo of the same browser, with no request to another host and nothing typed in any address, scripts on or off; every demo notice shows.
- [ ] Every form state from `DESIGN.md` has a picture at 390 from the built site. With scripts off, or blocked, no link or button leads nowhere.
- [ ] Build, `npm test`, `a11y-check`, `check-site` and `build:pages` pass; no console or policy error; 320 to 1920, both themes, 200% text. Differences from the design are named.

**Out of scope:** Shop, Sell, Visit, new Worker routes, emails to players, committing. **Do not repeat:** a second copy of hours, nights or form code; a form that looks ready and always fails.
