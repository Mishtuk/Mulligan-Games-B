# Order 15b: fixes of jury loop 2

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong to Mulligan Games. Managers can change events, stock and sales themselves.

**Why:** loop 2 gave 4.09; the mark is 4.5 and no score under 4. Fixes 1 and 3 decide this loop. Read yours in `docs/jury/loop-2-verdict.md`, sections 3 and 4, in full. Rulings: D42. This order adds only who, where and the limits.
**Needs:** 28ebf85. Loop 2 gained 0.04: if loop 3 gains under 0.1 as well, the loops stop (order 15).

## Order of work
1. **Writer: done** ("Jury loop 2" in `docs/copy/pages.md` and `admin.md`; these lines win over older ones). Two changes left:
   - Home's list has the week again, so its heading stays "This week" and "What is on" goes. New: the form of a day's one line, like "Thu 14: Commander 5pm, Deck Building 7pm", from the names the filter already has (`SUITS`), 16 px, 390 wide, one line: what a third or fourth night, a cancelled one and a closed date look like.
   - Stage heads (5d): as written, in `headline`. `name` does not change (D42.5).
2. **Foundation: page designer, then first coder** (the technical advisor's working throwaway, to read first: `.work/15b/travel/`, not in git), in `V:/MulliganGamesB`, one commit. What both lanes stand on: the set's card, the travelling card, the ring. Proved on two journeys before anybody splits off: Shop to Star Trek and back, Home's "Hold a seat" to the form.
3. **Lanes A and B side by side** from that commit. Lane A in `V:/MulliganGamesB-sets` (`loop2-a`), lane B in `V:/MulliganGamesB-managers` (`loop2-b`).
4. **Lane B goes in first;** the second coder takes it into lane A, runs the whole gate, lane A goes in. The boss drives both; then loop 3.

## Who owns which file
| | Foundation, then closed | Lane A, sets: page designer, second coder | Lane B, the week: a second designer, first coder |
|---|---|---|---|
| Pages | `src/layouts/`; first also `shop/index.astro`, `[id].astro`, `events.astro` | `src/pages/shop/`, `visit/`, `sell/`, `privacy/`, `admin/` | `index.astro`, `events.astro`, `src/components/` |
| Styles | `site.css` (card, ring, travel); first also `events.css`, `shop.css`, `product.css` | `shop`, `product`, `singles`, `visit`, `sell`, `admin.css` | `events.css`, new `home.css`, `shared.css`, then `site.css` (black edges in light: D42.12) |
| Scripts | new `travel.js`; `cards.js` (the set's card) | `shop`, `product`, `singles`, `items.js`; `admin/` for 4(d) and 5(j) only | `home`, `events`, `hand`, `stage`, `week`, `nights`, `calendar`, `cards.js` (the days), the rest |
| Data, tools | `releases.json` (heads), `tools/check-site.mjs` | `product-contents.json`, `src/lib/shop.js`, `product.js`; `tools/art.mjs` for 5(c) | `src/lib/listed.js`, `src/lib/nights.js` |
| Tests | new `travel.test.mjs`, the planted ring | `product`, `singles`, `admin*`, new `inbox.test.mjs` | every other |
| `DESIGN.md` | card, ring, travel | yes | sentences in `.work/15b/design-b.md` |

"First also": free for its lane once the foundation is committed. **A file that is not yours:** import from it, never change it. Otherwise write the exact line in `.work/15b/ask.md` and go on. Nobody touches `src/worker*`, `src/admin/`, `src/demo/`, `migrations/` or `public/_headers`.

## Foundation
- **How a card travels (fix 1).** The browser's own page transition. **Only `travel.js` gives names,** and only one: `card`. The lanes put a mark on the thing that moves: `data-card` on every card with a link to a set or to the seat form, `data-card="own"` on the one card a page is about (the set's card; `.your-night`, not the card inside it). Cards are matched by that link, compared as text, because a night a manager added has no date in its address. No match in sight: today's cut. A text link moves nothing.
  - A classic script right after `theme-init.js`, never a module, only where a card can travel. It switches the transition on itself (`adoptedStyleSheets`; in `site.css` it failed 17 of 24 times). It names at `pageswap` and `pagereveal`, scrolls to `#seat` in `pagereveal` (with `scroll-margin-top` at 390), and never waits for data. If the new picture is late the old one stays, or a black card travels.
  - "The moving card keeps its proportions from first frame to last, on the stage too: it scales and turns, never stretches, and a differently shaped end crops it." 0.4 s at most; the rest of the page does not fade; taps go through; Back does the same in reverse.
  - A plain cut is right with reduced motion, without support, when styles take over 4 s (one line in the console), when Back has to build Home again, and from "+3 more" to a day on Events: its first backs have no dates.
- **The set's card (fix 2).** One object wherever a set stands: black-edged card on its game's flat ink, date, game mark. An official box stands in front and breaks the edge, with a hard paper shadow; without a box our drawing fills it. "Behind a box, the card carries the deck's rays in two shades that stand out from the page; the box stands on the card's lower edge and never covers date or game mark." No box wider than in the *publisher's* file: Star Trek 510 px (the box in the 548 px file, measured). Delta Reign's and ST-37's width is not known: the originals are not in `downloads/`, the project folders or git: not wider than today, until the owner allows the download. Card and box together stay as large as what stands there now.
- **The ring, 4(a).** Two lines, cream and black. `check-site` measures it in the picture: first the focused one, then the same place blurred, without scrolling, motion frozen: 3:1 or more against what lies beside it, both themes, managers' pages and an open dialog too. A planted one-line orange ring on an orange button, at offset 0, and a cream one on paper must fail.

## Lane A: fix 2 on the pages, 4(d), 4(e), 5(b), (c), (e), (h), (j)
- Marks on Shop's shelves, the set's own card and Other sets. Key art leaves Shop's cards (Volume Vortex, Legacy: our drawings) and stays on Home's stage and the set's own page. Delta Reign stays big. *Leaves:* soft shadows; Star Trek from Nauctis's head.
- **4(d):** each line of the request that is exactly one card on the list gets, once it is put aside, "The website says 1 here." and "Take one off", through the stock call that exists, so the Log has it. Never under 0, never twice, Undo gives it back. No match or two: nothing. **5(h):** on Star Trek and Sell at 390 the text leaves the corner free. The sun does not learn to flee from all text: on a phone it would never be there.

## Lane B: fix 3, the stage, 4(b), (c), (f), 5(a), (d), (g), (i), (k)
- **Events.** Four hands: this week and three more, exactly the 28 days the live list holds. The button gathers and deals, by Home's deal (its words: D42.11); list, filter and calendar buttons follow. Pressed before the week is in, it deals backs with dates that turn over later. A filter with nothing this week offers the week that has it. A seat link into a later week opens at the form as now. Then the seat form, then the championships. *Leaves:* "Next three weeks", at 1440 and at 390. At 1440 that leaves about 4,560 (measured today: 5,582, of which 1,022 go). "The week stays one column; the height comes from the championships, three level cards beside their heading instead of steps, and the seat form is a paper slip on the black table." That should give about 385 px: measure it in a sketch before building.
- **Home.** Under the hand the next open day in full, then one line of 48 px for each other open day; the whole line leads to that day on Events. A date closed against the usual hours keeps its line. One card for the next championship. *Leaves:* the full rows of the other days and all other championship cards, so new sets stand about 650 px higher on a phone, as the owner wants.
- **Scripts off:** Events as now (weekdays, all championship dates, how to sign up); Home keeps the whole weekly list and "New sets", and of the championships the head and the link. **Live list refused:** all four weeks from the page's own list, with "Nights can change".
- **The stage** (its sets, turning and Pause stay): the old set leaves like a card, the next is dealt; no box wider than its file. **4(b):** the built rows say *that* a night takes seats, not how many. **4(c):** the tab adds how many it took, still no name or email; a place on the waitlist is not a seat.

## Weight
The travelling card adds 789 zipped to Home (measured), which has 16 left. First goes what leaves: the built list of dates (138), rules only Events needs into `events.css` (up to 369), the stage's fade, the code for the other championship cards. Then Home's limit may rise once to what is measured, **at most 38,900 zipped and 149,000 unzipped** (D42.10), if the slow phone is no later; lane B says the numbers and what went out. Events' limit does not rise: 102 left with the travelling card, and "Next three weeks" pays for the four hands. Over it: say the number and stop, do not trim comments or checks.

## Done when
- [ ] Usual week (clock on Jan 13) and Dec 22: Events at 1440 under 4,200 px; at 390 the form starts above 3,000 px; Home at 390 under 6,400 px. Next Saturday in one tap from the first screen. Say the numbers.
- [ ] Films or picture rows at 390 and 1440, both themes: Shop, stage and Other sets to a set and Back; "Hold a seat", also of a night a manager added, to the form, also while the week is held back 3 s. One card moves, 0.4 s at most, never stretched, never black. On a slow phone the first paint of a set's page is not later than at 28ebf85, that of the seat form at most 50 ms; on Home first paint at most 50 ms and tonight's line at most 100 ms later (middle of five runs). Reduced motion: none.
- [ ] Ring 3:1 on every control, both themes; both planted faults fail. Layout shift under 0.02 on Home, Events, Shop and Star Trek, also after dealing; one exception, Shop's sale line up to 82rem (D42.8).
- [ ] Every set as one card, side by side before and after; no box wider than its publisher's file; no soft shadow. All four weeks with a cancelled night, a closed date, a full night, nine kinds, scripts off, list refused; `<img src=x onerror=alert(1)>` as a title in week three stays text.
- [ ] No seat number before the live one. A second seat is told before and after. "Sol Ring" typed while Singles loads stays. "Take one off" makes it 1 less on the public list, once per screen (D42.9), and Undo gives it back.
- [ ] The three Keeps before and after. `npm run check:all`, `npm run build:pages`, only Home's limit moved, inside D42.10. Servers stopped.

**Out of scope:** new drawings, pages, routes or pictures; what the verdict set aside (section 7) or gives to the owner (section 8); committing.
