# Order 10: Shop, product pages, singles

DRAFT (boss, 2026-12-22): check against 05b's report before sending.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 09 accepted. **Task:** Shop, one page per release and the singles search, on live stock.
**Read:** order 09 "Moving a page" and "Sending" (both hold here), the Shop files of the named commit, `src/lib/{product,shop,releases}.js`, `src/worker/public.js` (stock), `docs/research/releases.md`, DECISIONS D23, D24, D26.
**May touch:** `src/pages/shop/`, `src/{components,styles,lib}/`, `public/js/{shop,product,singles,items}.js`, `public/js/hold.js`, `test/`. A changed shared script needs a line in the report.

- **One page per confirmed release** from `productReleases()`. Titles and summaries from `copyFor(r)`, never `COPY[id]`. "Contents not announced yet" (`D4`) only for a set that is not out; for one that is out with unknown contents, say nothing.
- **Stock** comes from `/api/stock`. No price is "Ask at the counter"; sold out is a word. Empty stock looks finished, failed stock says so. Nothing on the page promises stock the store has not typed in.
- **Singles** are searched in the browser, by name and set, in any letter case and without accents. No match carries the typed name to the want list. Fast with 400 cards; try 2,000 and report the time.
- **Want list and holds** use the shared form and `send()`. `/shop/?hold=<id>#hold-<id>` fills in the set, or nothing for an unknown id. Reuse the tested parts of `hold.js`, then delete what is left of the old Shop scripts.
- Every picture has its credit and real size, and the large one loads first. Put back three tests 08b removed with the old pages: the file a browser picks is at most twice its slot at 390, 768 and 1280; nothing sounds like online checkout;
  a One Piece starter deck is never called a pack.

## Done when
- [ ] On `npm run serve`: a card added through `/admin/api` is found by name, marked sold out it says so, hidden it is gone. A card named `<img src=x onerror=alert(1)>` is plain text in the list, the search and the want list.
- [ ] Every link from Home, Events and Shop to a release opens a page. The sitemap lists them all.
- [ ] A hold and a want list arrive in `/admin/api`; each refusal keeps the typed text.
- [ ] `npm run build:pages`: an item added in the preview's demo shows on the preview's Shop, and `dist/` holds no demo code.
- [ ] The last check line of order 09, for Shop, singles and three product pages: Star Trek, Nauctis, Diva Fever.

**Out of scope:** online payment, a cart, item photos, prices of our own, new pictures (07), committing. **Do not repeat:** a guess about contents; a price nobody typed.
