# Order 08: the real site's shell and Home

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder, once the coordinator names 05a's fix-round commit. **Task:** put the accepted Home into Astro on live data, with the shell every later page uses, and leave `npm test` with no failures.
**Two parts.** Stop and report once Home and the eight faults pass. Clear out the first build only after the boss accepts part 1.
**Read:** DECISIONS D19 point 1 and D23 to D26, `DESIGN.md`, all of `design/site/` except `admin/`, `.work/05a/data.mjs` (fills the page the way Astro must; read it, never run it: it overwrites the design), `src/lib/`,
`public/js/{api,hours,releases,rel-logic}.js`, `tools/{build-pages,serve,check-site,a11y-check,check-all}.mjs`.
**May touch:** `src/{pages,layouts,components,styles,lib}/`, `src/data/{releases,store}.json` (only fields named below), `public/` except `_headers`, `test/`, `tools/` except `art.mjs` and `shot.mjs`, `package.json` scripts,
`astro.config.mjs` (one line: `compressHTML: true`, because Astro 7 otherwise drops the spaces at line breaks).
**Designers are changing `design/site/` right now.** Take every design file from the named commit (`git show`, or `git archive` into `.work/08/`), never from the live folder, and compare pictures against that commit. Their pages load
`/public/js` and `/public/media`: delete or rename nothing they load, and in those scripts only add exports or optional arguments. No `git stash`, `checkout`, `restore`, `reset` or `clean`.

## Move it, do not redraw it
- Same markup, classes and words. `site.css` to `src/styles/` (Astro gives it a hashed name), modules to `public/js/` (the new `theme-init.js` replaces the old one), fonts with licences to `public/fonts/`, `art.svg` to `public/img/`. Drop the prefixes
  `/design/site/` and `/public`, the design's policy meta tag (`_headers` is the policy) and its `noindex` (only the preview adds that).
- `src/layouts/Base.astro`: head as `test/seo.test.mjs` asks (canonical, Open Graph, Store data), theme script first, two font preloads, skip link, header with the current page marked, footer, theme button.
  `LOGO` in `src/lib/site.js` names a file that does not exist; name one that does. Bring back `src/pages/{robots.txt,sitemap.xml}.ts` from tag `v1-first-build`; the sitemap lists only pages that exist.
- `src/pages/index.astro`: the data blocks and scripts-off lists come from `src/data` at build. `<` is escaped in every data block.
- `home.js` uses `api.js` and the real clock. `fixtures.js` is not copied and no test switch ships: pictures of another date set the browser's clock from the test tool.

## Faults found in the design's code: fix them here, one test each
1. **Championship before opening.** On Feb 20 the page says "Opens today 2pm" above "today at noon"; Mar 14 likewise. A day opens at its usual time or its first timed event that is not cancelled, whichever is
   earlier. A closed day with a timed event: "Open today from noon for <title>", no closing time. With an untimed one: "<title> today, time to be announced". These may wrap in the header, never cut or push sideways. One helper in
   `hours.js` for header, hero, card, list and hours sheet. Every page's header gets the dated events; on pages that load live data all hours text redraws after it.
2. **Championship cards ignore managers.** They read built data only. Inside live data's 28 days they follow it: cancelled says Cancelled with no link, hidden is gone.
3. **One failed script leaves an empty black hero** and a dead Mulligan button (seen by blocking `stage.js`). If Home's script has not finished by the page's load event, take the `js` class off so the scripts-off page shows.
4. `Object.groupBy` in `cards.js` stops Home in Safari before 17.4. Replace it; use nothing newer than Safari 16.4 in scripts. `--spring` is
   `cubic-bezier(.2,1.3,.4,1)`, with `linear()` only inside `@supports`. In `hand.js`, held cards get `--rx` and `--ry` of 0 on `(pointer: coarse)`. Report iPhone as untested.
5. `builtIn` in `nights.js` knows three game names. Use `gameId()` at build, so every game in `games.json` gets its own suit.
6. The New Year's line is fixed in the page. Make it `notice: { text, from, until }` in `store.json`, shown by script on those dates only: "Holiday hours are not confirmed. Check our Instagram before you travel.", Dec 24 to Jan 1.
7. The cat line moves from `stage.js` to an `aside` field in `releases.json`. When Home is looked at again and the store's date has changed or an hour has passed, it calls
   `location.reload()`, only while `navigator.onLine`. This stays in `home.js`: a page with a form never reloads by itself.
8. The theme is saved under `theme` everywhere; `a11y-check.mjs`, `check-site.mjs` follow the new key and class.

## Part 1 is done when
- [ ] `npm run build` passes, and `npm test` fails only on tests of the old look or of pages not built yet, each named. Every fault has its test.
- [ ] On `npm run serve` (real headers): no console or policy error and no sideways scroll at 320 to 1920 in both themes; `a11y-check` and `check-site` pass for `/`; 200% text holds at 320 and 390.
- [ ] Home beside the design at 390, 768, 1280 and 1600 with the clock at Dec 26, 3:30pm; every difference named. Pictures for faults 1, 2, 3 and 6.
- [ ] Tonight cancelled through `/admin/api` shows Cancelled on a reload over a minute later (live data is cached for 60 seconds). With `/api/live` failing, "Nights can change" stays. A title `<img src=x onerror=alert(1)>` is
  plain text; a `javascript:` sign-up address never becomes a link. Your server is stopped.

## Part 2, after the boss accepts part 1: clear out the first build
- Delete what only the old Home and shell used: `home-live, motion-boot, open-chip, rel-tabs, site, today` in `public/js`, the old fonts, and the old small release pictures nothing names. The other pages'
  old scripts go with their own orders (09 to 11).
- Keep every test of logic, Worker, admin, demo and hostile input. A test of the old look, or of a page not built yet, is deleted, or rewritten for Home where the rule still holds (no inline code, no "The" headings, image sizes,
  page data). Page tests run over the pages that exist and print which; the weight budget is Home as measured plus 5%.
- `build-pages.mjs`: preview banner in the new colours, no purple; every path still works under the preview's folder, including those inside scripts.

**Part 2 is done when**
- [ ] `npm run build`, then `npm test`: no failures. The report names each deleted test with its reason and each skipped one. Home still passes every line of part 1.
- [ ] `npm run build:pages`: Home works under `/Mulligan-Games-B/` with cards, pictures and demo data. `dist/` holds no demo code, fixtures or `/design/` path.

**Out of scope:** other pages and forms, new words, design changes, the Worker, publishing, committing. **Do not repeat:** a test loosened to pass; a silent skip; date or hours maths written twice; `innerHTML`.
