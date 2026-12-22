# Order 15b: fixes of jury loop 2

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong to Mulligan Games. Managers can change events, stock and sales themselves.

**Why:** loop 2 gave 4.09; the mark is 4.5 and no score under 4. Fixes 1 and 3 decide this loop. Read yours in `docs/jury/loop-2-verdict.md`, sections 3 and 4, in full. Rulings: D42. This order adds only who, where and the limits.
**Needs:** 28ebf85. Loop 2 gained 0.04: if loop 3 gains under 0.1 as well, the loops stop (order 15).

## Order of work
1. **Writer, short.** New section "Jury loop 2" in `docs/copy/pages.md`; it wins over older rows. No age, price, length, time or draft set: the owner has not said.
   - *Events:* the button that deals the next week, and on the last one back to this week; the list's heading for each of the four weeks; a filter with nothing this week ("It is in the list below" is no longer true). *Home:* the head of the one championship card and its link to all dates, also true with scripts off, where no date is known.
   - *4(c):* before a second seat and after it. Past tense for what the tab remembers ("You took 1 seat here"), because the store may have removed it. One line on Privacy: the tab remembers how many, no name, until it is closed. *4(d):* the line, "Take one off", Undo and what stands there afterwards. *5(d):* one stage head per set that names the game. *5(f):* one fact on Diva Fever with the publisher's address, or the line leaves. *5(i):* what Mulligan and the new button say to a screen reader.
2. **Foundation: page designer, then first coder,** in `V:/MulliganGamesB`, one commit. What both lanes stand on: the set's card, the travelling card, the ring. Proved on two journeys before anybody splits off: Shop to Star Trek and back, Home's "Hold a seat" to the form.
3. **Lanes A and B side by side** from that commit. The coordinator makes branch `loop2-a` in `V:/MulliganGamesB-managers`.
4. **Lane B goes in first;** the second coder takes it into lane A, runs the whole gate, lane A goes in. The boss drives both; then loop 3.

## Who owns which file
| | Foundation, then closed | Lane A, sets: page designer, second coder | Lane B, the week: a second designer, first coder |
|---|---|---|---|
| Pages | `src/layouts/` | `src/pages/shop/`, `visit/`, `sell/`, `privacy/`, `admin/` | `index.astro`, `events.astro`, `src/components/` |
| Styles | `site.css` (card, ring, travel) | `shop`, `product`, `singles`, `visit`, `sell`, `admin.css` | `events.css`, `shared.css`, then `site.css` |
| Scripts | new `travel.js`; `cards.js` (the set's card) | `shop`, `product`, `singles`, `items.js`; `admin/` for 4(d) and 5(j) only | `home`, `events`, `hand`, `stage`, `week`, `nights`, `calendar`, `cards.js` (the days), the rest |
| Data, tools | `releases.json` (heads), `tools/check-site.mjs` | `product-contents.json`, `src/lib/shop.js`, `product.js`; `tools/art.mjs` for 5(c) | `src/lib/listed.js`, `src/lib/nights.js` |
| Tests | new `travel.test.mjs`, the planted ring | `product`, `singles`, new `inbox.test.mjs` | every other |
| `DESIGN.md` | card, ring, travel | yes | sentences in `.work/15b/design-b.md` |

**A file that is not yours:** import from it, never change it. Otherwise write the exact line in `.work/15b/ask.md` and go on. Nobody touches `src/worker*`, `src/admin/`, `src/demo/`, `migrations/` or `public/_headers`.

## Foundation
- **How a card travels (fix 1).** The browser's own page transition, no library. **Only `travel.js` gives names,** and only one: `card`. The lanes put a mark on the thing that moves, never on the link around it: `data-card="set:<id>"` or `data-card="day:<yyyy-mm-dd>"`. Which mark it is follows from the two addresses (`/shop/<id>/`; the date of the night), so nothing is stored; the page left names the one that was tapped, the page that opens the same mark on its side. No such mark, no movement: today's cut. A text link moves nothing (More sets).
  - 0.4 s at most; the rest of the page does not fade; the new picture stands in the card from the start, never two mixed; taps go through meanwhile; nothing waits for it. The browser's Back does the same in reverse. What comes from an address is compared as text, never put into a selector. Reduced motion or no support: exactly today's page.
- **The set's card (fix 2).** One object wherever a set stands: black-edged card on its game's flat ink, date, game mark. An official box stands in front and breaks the edge, with a hard paper shadow; without a box our drawing fills it. No box wider than the *publisher's* file (`docs/research/releases.md`): Star Trek's is 548 px, already enlarged once to 1,400, which is why its print is mush. Card and box together stay as large as what stands there now.
- **The ring, 4(a).** Two lines, cream and black. `check-site` measures it in the picture, before and after focus: 3:1 or more against what lies beside it, both themes, managers' pages and an open dialog too. A planted one-line orange ring on an orange button and a cream one on paper must fail.

## Lane A: fix 2 on the pages, 4(d), 4(e), 5(b), (c), (e), (h), (j)
- Marks on Shop's shelves, the set's own card and Other sets. Key art leaves Shop's cards (Volume Vortex, Legacy: our drawings) and stays on Home's stage and the set's own page. Delta Reign stays big. *Leaves:* soft shadows; Star Trek from Nauctis's head.
- **4(d):** each line of the request that is exactly one card on the list gets "The website still says 1 here" and "Take one off", through the stock call that exists, so the Log has it. Never under 0, never twice, Undo gives it back. No match or two: nothing. **5(h):** on Star Trek and Sell at 390 the text leaves the corner free. The sun does not learn to flee from all text: on a phone it would never be there.

## Lane B: fix 3, the stage, 4(b), (c), (f), 5(a), (d), (g), (i), (k)
- **Events.** Four hands: this week and three more, exactly the 28 days the live list holds. The button gathers and deals, by Home's deal; list, filter and calendar buttons follow. Pressed before the week is in, it deals backs with dates that turn over later. A filter with nothing this week offers the week that has it. A seat link into a later week opens at the form as now. Then the seat form, then the championships. *Leaves:* "Next three weeks", at 1440 and at 390. At 1440 that leaves about 4,560 (measured today: 5,582, of which 1,022 go); the last 360 come from the week list (days in two columns under today) or the championships, the designer's choice.
- **Home.** Under the hand only the next open day in full and "All events"; "+3 more" goes to that day on Events. One card for the next championship. *Leaves:* the other days of the list, all other championship cards, so new sets stand about 850 px higher on a phone, as the owner wants.
- **Scripts off:** Events as now (weekdays, all championship dates, how to sign up); Home keeps the whole weekly list and "New sets", and of the championships the head and the link. **Live list refused:** all four weeks from the page's own list, with "Nights can change".
- **The stage** (its sets, turning and Pause stay): the old set leaves like a card, the next is dealt; no box wider than its file. **4(b):** the built rows say *that* a night takes seats, not how many. **4(c):** the tab adds how many it took, still no name or email; a place on the waitlist is not a seat.

## Weight
No limit rises. Home has 16 bytes left. What leaves pays: the built list of dates (138 zipped), rules only Events needs move to `events.css` (up to 369), the stage's fade. Events has 924. Over it: say the number and stop, do not trim comments or checks.

## Done when
- [ ] Usual week (clock on Jan 13) and Dec 22: Events at 1440 under 4,200 px; at 390 the form starts above 3,000 px; Home at 390 under 6,400 px. Next Saturday in one tap from the first screen. Say the numbers.
- [ ] Films or picture rows at 390 and 1440, both themes: Shop, stage and Other sets to a set and Back; a day to Events; "Hold a seat" to the form, also while the week is held back 3 s. One card moves, 0.4 s at most. On a slow phone the first paint is not later than at 28ebf85 (measure both). Reduced motion: none.
- [ ] Ring 3:1 on every control, both themes; both planted faults fail. Layout shift under 0.02 on Home, Events, Shop and Star Trek, also after dealing.
- [ ] Every set as one card, side by side before and after; no box wider than its publisher's file; no soft shadow. All four weeks with a cancelled night, a closed date, a full night, nine kinds, scripts off, list refused; `<img src=x onerror=alert(1)>` as a title in week three stays text.
- [ ] No seat number before the live one. A second seat is told before and after. "Sol Ring" typed while Singles loads stays. A card put aside is 1 less on the public list, once, and Undo gives it back.
- [ ] The three Keeps before and after. `npm run check:all`, `npm run build:pages`, no limit raised. Servers stopped.

**Out of scope:** new drawings, pages, routes or pictures; what the verdict set aside (section 7) or gives to the owner (section 8); committing.
