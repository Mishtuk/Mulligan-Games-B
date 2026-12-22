# Order 02: managers' back end

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. Goes first; order 03 (demo mode) builds on it. **Task:** database, sign-in check, admin API, two public read routes, local server, tests.
**Read:** DECISIONS D19 (wins over `docs/admin/architecture.md`), CONTEXT hard rules, `V:/BaseWebsiteTemplate/patterns/event-admin.md` (read-only: Access check
and tests), `src/worker.js`, `src/lib/seed-events.js`, `public/js/hours.js`, `test/worker.test.mjs`.
**May touch:** `migrations/`, `schema.sql` (delete), `src/worker.js`, `src/worker/`, `src/admin/`, `src/demo/sample-rows.js`, `src/lib/seed-events.js`,
`public/js/rules.js` + `src/lib/rules.js`, `wrangler.jsonc`, `tools/serve.mjs`, `tools/seed-d1.mjs` (replaces `tools/seed-events.mjs`), `.dev.vars.example`, `README.md` (database, sign-in and seed lines; backup and restore steps from architecture section 8), and in `test/`: worker, turnstile, events (seed parts), repo, new `admin`, new `public-api`. Nothing in `design/`, `src/pages`, `src/components`, `src/styles`, `src/data`.

## Database: one file, `migrations/0001_init.sql` (no database exists yet, so no ALTERs)
- `weekly`: id text, day 0-6, time, game, title, fee_cents, seats, notes, hidden. The 13 weekly nights.
- `events`: id text, weekly_id or null, date, time (null = not announced), game, title, fee_cents, seats, notes, signup_url, cancelled, hidden. Date and time are the store's own clock; `starts_at` in UTC goes. A weekly night's date has the id `<weekly id>-<date>`, so a built page and D1 always mean the same night.
- `items`: id, kind (single, sealed, other), game, name, set_name, cond, foil, price_cents (null = ask at the counter), qty, release_id, hidden.
- `sales`: id, title, details, starts_on, ends_on, hidden. `log`: id, at (UTC), who, action, area, row_id, label, before, after.
- Form tables as today, with `event_id` text and `done` on buylists, requests, contacts. New rows in the first four tables get `crypto.randomUUID()`.
- **Fill:** one SQL statement writes each shown weekly night's dates for the next 28 days (recursive date list joined on weekday, INSERT OR IGNORE; I ran the idea in node:sqlite, it works and re-runs safely). It runs in the daily cron, after a weekly add or change, and in the seed. The same cron deletes log rows over 180 days old; form rows are never auto-deleted until the owner picks a period.
- **Today and now** come from `zoned(TZ)`, passed as `?`; never SQL `now` for event or sale dates (it is UTC, so tonight would vanish at 7 or 8pm). An event without a time stays open until its day ends.
- `seed-events.js` keeps one pure function giving the same nights and ids from `events.json`; delete the UTC maths. `seed-d1.mjs` prints weekly, dated one-offs, then the fill: INSERT OR IGNORE only, never `sample-rows.js`. `worker.js` never imports `src/demo/`.

## Sign-in
Kit `verifyAccess`, plus: no `email` claim = refused; `ACCESS_TEAM` or `ACCESS_AUD` unset = refused before any fetch. It guards `/admin` and `/admin/*` before anything else is
read. Whoever Cloudflare Access lets in is a manager: no roles, no staff table. One `isLocal(req, env)` (`LOCAL === '1'` and host localhost or 127.0.0.1) guards the `dev@localhost` bypass and both Turnstile bypasses in `human()`; existing form tests that lean on `LOCAL` move to a localhost address.
The Worker sets the `_headers` security headers and no-store on every `/admin` reply itself: Cloudflare does not promise `_headers` when the Worker runs first.

## Routes
| Route | Does |
|---|---|
| `GET /admin/api/me` | email; not-done counts for buylists, requests, contacts |
| `GET`, `POST /admin/api/{weekly,events,items,sales}` | list (events: today on, with seated and waiting counts); add |
| `PATCH /admin/api/{same}/<id>` | only the changed fields, checked on the merged row. Hide or cancel is a field; nothing is deleted. `day` cannot change |
| `GET /admin/api/inbox/{signups,buylists,requests,contacts}` | newest 200; signups with night and date, from 7 days ago on; buylists with their cards |
| `PATCH`, `DELETE /admin/api/inbox/<form>/<id>` | `done`; for signups `waitlist: 0` (move up); delete one person's row (privacy promise), a buylist's cards first in the same batch |
| `GET /admin/api/log` | newest 500; no other method |
| `GET /api/live` | events from today on with seats_left and cancelled, sales running today; `max-age=60` |
| `GET /api/stock` | items; singles only while qty is over 0; `max-age=60`. The browser searches this list, so no search route |

- A weekly change updates a coming date's field only where it still equals the old weekly value, so a one-night change survives. Every write and its log row go in one `DB.batch`; the D1 stand-in gains `batch()` as one transaction, rolled back on error. Unknown id = 404, no log row. Inbox log rows hold the id only, never a name or email.
- Writes: Origin equals the site (missing = 403), `Sec-Fetch-Site` same-origin if sent, JSON only (415), 16 KB cap, unknown field = 422, errors as `{error, fields}`.
- `rules.js` is the one field checker for Worker, forms and demo: lengths and ranges from architecture section 3; `signup_url` empty or https; ends_on not before starts_on; games = `games.json` ids plus other (tested equal).
- Sign-up: refuses hidden nights; a new person joins the waitlist if anyone is already waiting. Keep `/api/seats` until the Events page order removes it.
- Public routes name their columns, skip hidden rows, never show who signed up. `wrangler.jsonc`: `workers_dev` and `preview_urls` false, `/admin` paths run first, cron.
- `serve.mjs`: loads the migration, seed and `sample-rows.js` (names start "Sample:"), sends `/admin` to the Worker, serves `dist/` as ASSETS, listens on localhost only.

## Done when
- [ ] `node --test` on worker, admin, public-api and repo tests: all pass. Full `npm test`: no failure that was not there before you began (page tests already fail; paste both lists).
- [ ] Sign-in tests: none, garbage, wrong key, aud, iss, expired, `alg:none`, unknown kid, no email, unset vars = 403; valid = 200. All three local bypasses fail on another host, and `wrangler.jsonc` has no `LOCAL`.
- [ ] One test walks a table of every admin route: 403 without a token; each write also 403 on wrong and missing Origin, 415 on non-JSON, 422 on an unknown field.
- [ ] Per route that takes input: `<script>` and `'); DROP TABLE events;--` come back as the same text or are refused, and the tables survive.
- [ ] A failed log insert leaves the row unchanged. Fill twice adds nothing, its ids equal `seed-events.js` ids, and it is right across both clock changes. Tonight still shows at 23:30 store time in January and July. A date with its own time survives a weekly change. Cancelled shows as cancelled in `/api/live`; hidden is absent.
- [ ] Seed output has no "Sample:", and running it again keeps a manager's edit.
- [ ] Every value reaches SQL through `?`; table and column names come only from constants in the file.
- [ ] With `npm run serve` up, pasted output of `curl` on `/api/live`, `/api/stock`, `/admin/api/me`, and one PATCH that then shows in the log.

**Out of scope:** screens, styling, demo mode, emails or alerts, roles, staff list, photo uploads, bulk paste, editing releases or hours, Worker-rendered pages, deploying.
**Do not repeat:** ids that depend on list order; a second copy of the field rules; password sign-in. Say in your report that real Access and real D1 are untested.
