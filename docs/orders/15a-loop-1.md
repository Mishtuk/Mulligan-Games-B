# Order 15a: fixes of jury loop 1

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong to Mulligan Games. Managers can change events, stock and sales themselves.

**Why:** loop 1 gave 4.05; the mark is 4.5 and no score under 4. The five fixes are in `docs/jury/loop-1-verdict.md`, section 2: read yours there in full. Rulings: D41. This order adds only who, where and the limits.
**Needs:** 14 (accepted) and the writer's lines, in one commit.

## Order of work
1. **Writer: done.** Every line is in `docs/copy/pages.md`, section "Jury loop 1"; it wins over older rows. The file is closed. What was asked:
   - *Events:* one plain line for each kind of night: Commander, Draft, Pauper, Standard, Premodern, Tabletop, Deck Building, Learn to Play (the one for people who have never played). Start from Ways to play. No age, price or length: the owner has not said.
   - *Singles:* the face-down card, the ask button for one card, for several, and when one of them is sold out ("Put them on my want list"), the head of the want list for a hold. *Set pages:* "what comes next" with a blank for name and date; the night named in the link.
   - *5(i):* "Ask at the counter" at most twice in the running text of a page. The word for a row without a price stays (D13). *5(j):* open the publisher's own page for the Delta Reign Elite Trainer Box; the number of dice with its address, or the line becomes a note.
2. **The coordinator commits,** then makes lane A's worktree from that commit. Lanes A and B run side by side.
3. **Lane B goes into `rebuild` first.** The second coder then takes `rebuild` into lane A, runs the whole gate there, and lane A goes in.

## Who owns which file
| | Lane A: page designer, then second coder | Lane B: first coder, in `V:/MulliganGamesB` |
|---|---|---|
| Pages | `src/pages/shop/` | `src/pages/index.astro`, `events.astro`, `src/components/`, `src/layouts/` |
| Styles | `shop.css`, `singles.css`, `product.css` | `site.css`, `shared.css`, `events.css` |
| Scripts | `shop.js`, `singles.js`, `product.js`, `items.js` | every other file in `public/js/` (not `admin/`) |
| Data, library | `src/lib/shop.js`, `src/lib/product.js`, `product-contents.json` in `src/data/` and `docs/research/` | `src/lib/listed.js`, `src/lib/nights.js` |
| Tests | `test/product.test.mjs`, new `test/singles.test.mjs` | every other test |
| `DESIGN.md` | yes | its changed sentences go in `.work/15a/design-b.md`; the second coder puts them in after the merge |

**A file that is not yours:** import from it, never change it. A rule you need goes in your own style file, under your page's class. If that cannot work, write the exact line in `.work/15a/ask.md`, go on with the rest, and the second coder makes it after the merge. Nobody touches `src/worker*`, `src/admin/`, `src/demo/`, `migrations/`, `tools/` or `public/_headers`.

## Lane A: fixes 1 and 2, and 5(c), (d), (g), (i), (j), Shop's part of (e)
**The designer** makes the look on the running pages and keeps `DESIGN.md` true; **the second coder** makes it work.
- **Singles.** No picture of the real card: the game's suit and ink, the wear drawings we have. A hold is written like a set's: `Hold one: game, name, set, wear, foil`, 100 letters at most; the set's name is shortened first. What comes in an address only fills the field and picks a known game; no heading repeats it. *Leaves:* the columns Set, Condition, Foil.
- **Set pages.** Diva Fever first, then the four others without a picture (Nauctis shares their layout). "What comes next" is worked out in the browser: the game's next set after today, not this one; none left, no line; scripts off, no line. One line names a night: the set's own if there is one, else the game's next from the live list. *Leaves:* "Look for ‹game› nights", and from "Other sets" what already stands above.
- **Build a hand (design advisor, D41.7: this is the version to build).** On Home the shop deals you a hand; on Singles you build your own. No scenes, no deal, no Mulligan button. The price stands where Home has the date, the card's name fills the face in the game's ink. The newest card is whole; earlier ones tuck behind, showing price and suit.
  - *Singles 1440:* "One large face-down card stands in the yellow field, right of a shorter search box, overlaps the paper and stays in view as the list scrolls; the first pick turns it over, and the hand grows there."
  - *Singles 390:* "A tapped row opens its facts and joins the hand; the only ask button is in the foot strip, which appears with the first pick, and the sun stands above it."
  - *Set pages:* "Sets stand upright on the ledge like boxes on a shelf: this one large and whole, the game's others smaller, never fanned; the card may touch the name but never hide a letter."
  - *Limits:* seven cards; pick again to put one back; nothing stored, no sum.
- **How a hand is sent (D41.7).** One request, one line a card, through `/shop/?want=…&want=…&game=…`: at most seven are read, each through `oneLine`. Two or more games: `game=other`. A sold-out card goes as the same line without "Hold one: ". The answer is "Not held yet" as soon as one line asks to hold.

## Lane B: fixes 3 and 4, and 5(a), (b), (f), (h), the trophy of (e)
- **First frame.** Seven backs with fixed places come in the page; the script writes day and date at once, because the built page cannot know them. They turn when the live week is in, on failure or after 4 seconds from the page's own list with "Nights can change". **Tonight's line on Home never waits for the network.** *Leaves:* the undated list from the loading view.
- **Events below the cards (D41.9): only the week list waits.** The seven backs and the game buttons come in the page at their final size. "This week" stands with "Getting this week’s nights." on screen, and the built list keeps its height unseen until the live week, a failure or 4 seconds. Everything under it, down to the footer, is there from the start.
- **Seat count.** Only after "held", never after the waitlist. The tab keeps night, number and time: no name, no email. A blocked store changes nothing else.
- **Pictures.** One full scene per card: the first of `suitsOf`, the crown only when it is alone or for cEDH. The second pack night of the week, not every even date, takes the second drawing. *Leaves:* the arrangements for two to five suits that nothing uses any more.
- **Lines.** One place for them, shared with Ways to play; `PLAIN` in `week.js` goes. *Leaves:* the words "Add to calendar", not the name for screen readers.
- **5(b):** price cells carry the class `cost`; lane A keeps that name. `theme.js` reads the sun's resting place from its own `bottom` instead of a fixed 12px, so that lane A's strip can lift it.
- **5(a):** "Get directions" is a quiet link; when the orange button already says it, there is no second. *Leaves:* "… is on now" when something else is still to come.
- **Home's weight (D41.10):** what the arrangements free (342 bytes zipped, measured) is enough for the backs and the link (67). Home's limit is not raised; write the measured number in `.work/15a/design-b.md`.

## Done when
- [ ] Before and after, side by side, 390 and 1440, dark and light: Singles (nothing picked, one, three and seven picked, sold out, nothing found), the five set pages, Events, Home, Shop; Shop also at 320 with doubled text, no name covered.
- [ ] Three singles of two games, one sold out, picked and asked for with the keyboard alone, and at 390 by tap; game and three lines are filled in, one request arrives; the answer says "Not held yet"; it is in the managers' Inbox. Reduced motion: no turn. `<img src=x onerror=alert(1)>` as a card's name and in the address stays text; an unknown game picks nothing.
- [ ] Clock on Dec 22, Jan 29, Feb 19, Mar 19 and Jun 1: "what comes next" is true or absent on all ten sets. Without a night of that game no link; with one typed in, its name and date.
- [ ] Layout shift under 0.02 on Home and Events at 390 and 1440, also with a seat link, slow phone, live list held back 3 seconds and refused; on Events also scrolled to the list and to the form while it waits, where nothing below is blank. Say the numbers.
- [ ] Two seats of eight: card, list, form and Home say 6 at once; the waitlist changes nothing; after two minutes the live number stands. A test for each.
- [ ] A week with every kind of night: no two neighbours look alike, no book cut, one plain line per kind, a store's note unchanged.
- [ ] The three Keeps before and after: the hand with its deal and tonight's line, the 445, the cut-paper world. Home's stage still shows its sets high on the page and turns with a Pause.
- [ ] After the merge: `npm run check:all` 5 of 5, `npm run build:pages`, no limit raised. Both servers stopped.

**Out of scope:** new drawings, new pages, the managers' side, anything on the owner's list (verdict, section 6), committing. **Do not repeat:** what the verdict set aside (section 5).
