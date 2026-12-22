# Order 03: demo mode for the preview

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Task:** one browser module that talks to the back end, and a stand-in for the GitHub Pages preview that runs the Worker's own code in the visitor's browser, so the owner
can try the manager area and see a change appear on the public pages.
**Read:** DECISIONS D10, D11 part C (still stands), D19, D21; `src/admin/index.js`, `src/worker/public.js`, `src/worker/store-day.js`, `src/worker/d1-shim.js`, `tools/seed-d1.mjs`,
`src/demo/sample-rows.js`, `tools/build-pages.mjs`, `test/pages-preview.test.mjs`.
**May touch:** `public/js/api.js` (new), `src/demo/`, `tools/build-pages.mjs`, `package.json` and `package-lock.json` (sql.js only), `test/demo.test.mjs` (new),
`test/pages-preview.test.mjs`. Nothing else; if accepted back-end code or `public/_headers` would have to change, stop and report it.

## First, prove it
On a throwaway page in `.work/`, in headless Chrome: add one item through the demo, reload, and see it in `stock()`. If that fails, stop and report; build nothing more.

## Build
- `public/js/api.js` exports `live()`, `stock()` and `admin(method, path, body)`, path without the prefix (`items/<id>`). Each resolves to `{ok, status, data}` and never throws. Admin
  calls send JSON with `redirect: 'manual'`; a redirect or a reply that is not JSON means "You were signed out. Reload to sign in." No connection: status 0 and a plain sentence.
  `live()` gives up after 4 seconds.
- `src/demo/api-demo.js` exports the same three plus `reset()`. It runs the real `admin()`, `live()` and `stock()` over a small D1 adapter on **sql.js** (exact-version devDependency, preview
  only), with the real migration, seed and sample rows, and the fill on every load. It holds no route, rule or SQL of its own.
- Hand `admin()` a plain object `{method, url: 'http://localhost/admin/api/...', headers, body}`, body as a stream: browsers strip Origin from a real Request.
- After each write save the exported database in one `localStorage` key. sql.js resets its settings on export, so turn foreign keys on again each time. A save that cannot be read
  restarts from the seed; blocked or full storage keeps working from memory and `data.note` says so.
- `build-pages.mjs`: add `admin` to the rewritten paths; **after** that pass copy the demo's modules, folders intact, and the wasm into `dist-pages/demo/`, and put the demo behind
  `js/api.js`. `seed-d1.mjs` needs Node, so the build runs it and writes the SQL as text.
- Pages under `/admin/`: forms keep their field names and get `method="dialog"` and no action, so nothing typed can reach a URL; no "forms don't send" script; the banner reads
  "Demo: changes stay in this browser. Nothing here reaches the store or its website." No sign-in screen is drawn.

## Done when
- [ ] The browser proof above, with the screenshot or printed result, repeated on the final code.
- [ ] `node --test test/demo.test.mjs` passes: list, add, change, hide, cancel, move up, done, delete, log, bad field, unknown field, all through the demo with every network call throwing;
      only the wasm file may load. An added event shows in `live()`, a hidden item leaves `stock()`, a buylist deletes with its cards after a save, `reset()` restores the start.
- [ ] A saved database from last week gets this week's nights on load. A broken save gives the starting data, not an error.
- [ ] `dist/` and `public/` contain no demo key, sql.js or `src/demo` code; a missing `dist/` is reported as not checked, never as passed.
- [ ] The Pages steps are tested on a small sample admin page; say whether `npm run build:pages` could run. I run it again after order 08. Full `npm test`: no new failure.

**Out of scope:** screens, styling, the public pages' own scripts, sending preview forms into the demo inbox, publishing the preview.
**Do not repeat:** a second copy of the back end's rules; a fake success message on a form that does not send (D10); demo code in the real build.
