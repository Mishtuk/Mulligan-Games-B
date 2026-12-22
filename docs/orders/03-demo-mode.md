# Order 03: demo mode for the preview

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder, after order 02 is accepted. **Task:** one browser module that talks to the back end, and a stand-in for the GitHub Pages preview that keeps everything in the
visitor's own browser, so the owner can try the manager area and see a change appear on the public pages.
**Read:** DECISIONS D10, D11 part C (its privacy rule still stands, although D17 voids the look parts), D19; order 02 and its accepted code (`src/admin/`, `public/js/rules.js`, `src/demo/sample-rows.js`, `src/lib/seed-events.js`);
`tools/build-pages.mjs`; `test/pages-preview.test.mjs`.
**May touch:** `public/js/api.js` (new), `src/demo/`, `tools/build-pages.mjs`, `test/demo.test.mjs` (new), `test/pages-preview.test.mjs`.
Nothing in `design/`, `src/pages`, `src/components`, `src/styles`, `src/data`, `src/worker.js`, `src/admin/`. If a route must change, stop and report it.

## Build
- `public/js/api.js` exports `live()`, `stock()` and `admin(method, path, body)`; each resolves to `{ok, status, data}` and never throws. Admin calls use
  `redirect: 'manual'`; a redirect or a reply that is not JSON means "You were signed out. Reload to sign in." No connection: status 0 and a plain sentence.
  `live()` gives up after 4 seconds (D19).
- `src/demo/api-demo.js` exports the same three plus `reset()`, over one `localStorage` key. Same routes, status codes, field rules (`rules.js`), weekly-to-dates rule and
  log rows as the Worker. A browser has no daily job, so it fills the coming 28 days each time it loads. If storage is blocked or full it works from memory and says so in `data.note`.
- Starting data: weekly nights and one-offs from `events.json`, plus `sample-rows.js` for items, one sale and the inbox. Every made-up row starts "Sample:"; no real person.
- `build-pages.mjs` copies the demo file over `dist-pages/js/api.js` with its starting data and any `src/lib` module it imports, and learns `admin` as a path to rewrite. Pages under `/admin/` keep their field
  names and are left out of the "forms don't send" script; their banner reads "Demo: changes stay in this browser. Nothing here reaches the store or its website."
- No sign-in screen is drawn anywhere: Cloudflare shows the real one, and a fake one would teach people to type passwords into it.

## Done when
- [ ] `node --test test/demo.test.mjs` passes. Its main test runs one list of calls (list, add, change, hide, cancel, move up, done, delete, log, bad field, unknown field) against the
      Worker on the D1 stand-in and against the demo on a `localStorage` stand-in, and compares status and field names call by call.
- [ ] A test shows an event added through the demo `admin()` comes back from the demo `live()`, a hidden item leaves `stock()`, and `reset()` restores the start.
- [ ] Hostile text (`<script>`, a very long title) is refused or comes back as the same text; broken JSON in storage gives the starting data, not an error.
- [ ] A test proves the demo files contain no `fetch`, `XMLHttpRequest`, `sendBeacon` or `WebSocket`, and that nothing under `public/` or `dist/` contains the demo key.
- [ ] The Pages rewrite steps are tested on a small sample admin page. There are no site pages yet, so say whether `npm run build:pages` could run; I run it again after order 08.

**Out of scope:** screens, styling, the public pages' own scripts, sending preview forms into the demo inbox, publishing the preview.
**Do not repeat:** a fake success message on a form that does not send (D10); demo code in the real build.
