# Order 10: Shop, product pages, singles

Final. 09 is accepted (db44d9c, D36), so this goes out now.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Needs:** 09 accepted. **Task:** Shop, one page per release and the singles search, on live stock.
**Design files:** commit b59d5d8. **Read:** order 09 "Moving a page" and "Sending" (both hold here), `.work/05d/report.md` ("What was wrong" 1, 2, 5, 7 and "For the coder"), `docs/copy/pages.md`, `src/lib/{product,shop,releases}.js`, `src/worker/public.js` (stock),
`docs/research/releases.md`, DECISIONS D23, D24, D26, D31 to D34.
**May touch:** `src/pages/shop/`, what the four fixes below need (`public/js/{events,forms,shell,home}.js`), `src/{components,styles,lib}/`, `public/js/{shop,product,singles,items}.js`, `public/js/api.js` (`stock` only), the old scripts named below (to delete), `test/`. A changed shared script needs a line in the report.

## First, four small fixes from 09 (D36)
- **Page weight:** `test/budget.test.mjs` gets a second limit for pages with a form: Events as measured on 2026-12-22 (175,604 raw, 48,768 gzipped) plus 5%. Home and pages without a form keep theirs. Trim before asking for more.
- **First card on a phone, closed today:** it lies face up and shows its own drawing, the sleeping cat, as on wide screens, with the word "Closed" where other cards have their signs, 16px or more, and the cat's face not cut off. A card back in the double place (also when a filter turns that card over) fills the card, cropped, without black sides, and its label is as wide as its words.
  `slice` on the back and no turn for that first card did it in a trial. Pictures at 320 and 390: closed today, and today turned over by a filter.
- **One Instagram line,** on Home and Events, scripts on or off: "Nights can change. Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel." Each of the first two sentences goes away by itself; when both are gone, so does the line.
- **An old refusal** ("That did not go through") goes away when the visitor changes anything in the form. All four forms.

## Shop
- **Shared parts from 09, use them:** `startForm` in `forms.js`, `send` in `api.js`, `saleLine` in `nights.js`, `shared.css`, and `FormEnd`, `NoForm` and `Seat` in `src/components/`.
- **Words:** the tables "Shared: holding", "Shop, singles and sets" and "Set pages" of `docs/copy/pages.md`, and the writer's new slots; they win over the drawn words. Not the "Second versions". Nowhere "In store", "Hold one for me" or "we write to you".
- **One page per confirmed release,** in `src/pages/shop/[id].astro` (the sitemap looks for that name), from `productReleases()`. Titles and summaries from `copyFor(r)`, never `COPY[id]`. "Contents not announced yet" (`D4`) only for a set that is not out; for one that is out with unknown contents, say nothing. Contents
  lines are never split inside brackets: take the splitter from `.work/05d/src/product.mjs` and the test from `.work/05d/contents.mjs` (all 104 lines). A "(publisher: ...)" remark is cut. Every
  "not announced" line, also the ones `LINE_REWRITE` makes, is hidden by script from the release day on. `productsFor` and `sets-data` leave out prerelease kits, welcome decks and Pokemon Center exclusives: nobody can ask the store to hold those.
- **Stock** comes from `/api/stock`. No price is "Ask at the counter"; sold out is a word on sealed and other items; a single at 0 is not sent and leaves the list. `stock()` gives up after 8 s. Empty stock looks finished, failed stock says so. Nothing on the page promises stock the store has not typed in.
- **Singles** are searched in the browser, by name and set, in any letter case and without accents. No match carries the typed name to the want list. While none are listed: no game buttons, and the button or Enter carries the name
  there (D31.5). That address is `/shop/?want=` without `#want`, or the browser's jump takes the focus from the heading. That small form sets `method="get"`
  itself, because the preview turns every form into `method="dialog"`. Searched and carried card names are the only typed words that may stand in an address. Draw 50 at a time; write `?q=` 400 ms after the last key, inside try/catch,
  because a browser may refuse too many address changes. Fast with 400 cards; try 2,000 and report the time.
- **Want list and holds** use the shared form and `send()`. `/shop/?hold=<id>#hold-<id>` fills in the set, and with `&box=` the box, by its name from the `sets-data` block, or nothing for an unknown id. It looks among all releases, not `shownReleases()`:
  a set leaves the shelves after 90 days but keeps its page and its button. Tested for every release and every box, on Feb 5 and Feb 12 too. The heading ends inside the screen and stays there while pictures, fonts and the stock list arrive. What is sent has plain hyphens: the design writes ST-37 with a special one, and a manager's search for ST-37 then finds nothing. After a hold the page says "Not held yet" (06). Text from the address (`?q=`, `?want=`) is one line of at most 100 letters (line breaks become spaces; the design keeps them), always plain text, and only
  fills a field: the visitor's own press sends the form. Shop takes `?want=` out of the address once it is read. Then delete what is left of the old Shop scripts and their
  tests: `hold.js`, `request-form.js`, `shop-live.js`, `product-live.js`, `rel-logic.js`, each only once nothing imports it.
- List boxes grow with the text; `resize: vertical` on every text box (D34).
- Every picture has its credit and real size, and the large one loads first. Put back three tests 08b removed with the old pages: the file a browser picks is at most twice its slot at 390, 768 and 1280; nothing sounds like online checkout;
  a One Piece starter deck is never called a pack.

## Done when
- [ ] The four fixes, each with a test or a picture; `npm test` has no failure.
- [ ] On `npm run serve`: a card added through `/admin/api` is found by name, and at quantity 0 or hidden it is gone; a sealed item at 0 says it is sold out. A card named `<img src=x onerror=alert(1)>` is plain text in the list, the search and the want list.
- [ ] Every link from Home, Events and Shop to a release opens a page. The sitemap lists them all.
- [ ] A hold and a want list arrive in `/admin/api`; each refusal keeps the typed text.
- [ ] `npm run build:pages`: an item added in the preview's demo shows on the preview's Shop, the want list button on Singles carries the name there, and `dist/` holds no demo code.
- [ ] The last check line of order 09, for Shop, singles and three product pages: Star Trek, Nauctis, Diva Fever.

**Out of scope:** online payment, a cart, item photos, prices of our own, new pictures (07), committing. **Do not repeat:** a guess about contents; a price nobody typed.
