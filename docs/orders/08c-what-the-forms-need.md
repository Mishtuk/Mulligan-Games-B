# Order 08c: what the forms and the managers' screens need underneath

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder, first, beside 05d, 05e and 06. **Task:** six small changes to the back end and one to the date code. No page is built here; Home must show the result where it says so.
**Read:** DECISIONS D19, D20, D28, D30, D31, `src/worker.js`, `src/admin/index.js`, `src/worker/public.js`, `public/js/{rules,hours,nights,api}.js`, `migrations/0001_init.sql` (never applied anywhere, so change it in place).
**May touch:** those files, `src/worker/store-day.js`, `src/demo/`, `public/js/{home,week,cards,shell,stage}.js`, `src/pages/index.astro`, `test/`, `docs/admin/architecture.md`. Not `design/`: two designers are at work there.

## Back end
1. **More than one seat.** `registrations.people`, 1 to 4, 1 when not sent. Public field `people`. Seats taken is the sum of `people` everywhere it is counted: sign-up, seats left, the managers' lists, the check on fewer seats.
   A party that does not fit waits together. Still one statement, so two parties cannot take the same last seats.
2. **A walk-in.** `POST /admin/api/inbox/signups` with `event_id, name, people`: seated at once, no email (the column may be NULL; two walk-ins on one night must work). Only for a shown night from today on that is not cancelled. It may
   go over the seats, because the manager is looking at the table; the screen warns. The log keeps the row number, never the name.
3. **Everybody on one night.** `GET /admin/api/inbox/signups?event=<id>` returns all of them, not the newest 200. A cancelled night with a missing name means somebody drives for nothing.
4. **Closed or different hours on a date.** Table `days`: `id, date` (once each), `open, close` (both empty = closed), `hidden`. It uses the same list, add, change and log code as sales, through `rules.js`. Close comes after open; midnight is
   saved as 24:00, as in `store.json`. A second row for a date is refused at that field.
   - `/api/live` sends every coming one. A night on a closed date is sent as cancelled and takes no sign-ups. Its own row does not change, so opening the date again brings it back. The managers' event list marks it `shut`.
5. **Holds put aside.** `requests.until`, a date or empty. The manager sets it, changes it and clears it with the same PATCH as `done`.
6. **Sell list as text.** `buylists.cards`, the same rule as the want list (50 lines of 100). The table `buylist_items`, `readItems`, the `card` rule, `sell-rows.js` and their tests go.
7. `admin()` in `api.js` sends writes with `keepalive`, so a change made just before leaving the page still arrives.

## Dates and hours (`hours.js`, `nights.js`, then Home)
- A typed day wins over the weekly hours and over the holiday dates in `store.json`: header, hero, cards, list and table. The holiday line stays only while a listed day in its range is not typed in.
- A night on a date with unconfirmed hours says "Check first": no "Hold a seat", "Just come in" or "Started earlier" (D30). Cancelled stays Cancelled; an outside sign-up link stays.
- **Four weeks come from one list of 28 dates**, not from now plus 7 x 24 hours. Checked by the boss: on Mar 5, 11:30pm, Friday Mar 19 is missing from the list, and on Oct 30, 12:20am, one day shows twice.
- `pickStage` (D24) gets its missing test: Dec 22, Dec 25, Feb 5, Feb 12.

## Done when
- [ ] Each point has a test, and each new route and field is in the hostile-input, sign-in, wrong-site and unknown-field tests. A failed log row still leaves nothing half saved.
- [ ] Two parties of 2 ask for the last 3 seats: one is seated, one waits. A full-length list in Japanese arrives whole.
- [ ] On `npm run serve`, Dec 25 typed as closed: Home says Closed, its nights say Cancelled, a sign-up is refused; hidden again, all of it comes back. Pictures at 390 and 1440, also for Dec 24 typed as noon to 5pm.
- [ ] The two clock-change dates above list 28 different days in a row. `npm run build`, `npm test`, `npm run build:pages` pass, and the demo starts clean over an older save. Your server is stopped.

**Out of scope:** any screen or form, emails to anybody, repeating closed days, roles, committing. **Do not repeat:** a count of rows where a sum of people is meant; a name or email in the log.
