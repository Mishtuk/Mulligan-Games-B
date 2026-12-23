# Order 15c: the last list of the jury loops

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong to Mulligan Games. Managers can change events, stock and sales themselves.

**Why:** loop 3 gave 4.09 again, so the scored loops are over (D43). What is left are faults a visitor or manager meets, and two improvements. Read your points in `docs/jury/loop-3-verdict.md`, section 4, in full: what is wrong, what "fixed" means and how to see it stand there. This order adds who, where, the limits and the proof. Rulings: D43.
**Needs:** 05f82d7. Slow phone and very slow phone: as the verdict defines them. Before and after with the same script.

## Order of work
1. **Writer**, short: points 1, 6, 7, 8, 10d. New section "Last list (15c)" in `docs/copy/pages.md` and `admin.md`; these lines win over older ones. The slots are below.
2. **Side by side:** page designer in `V:/MulliganGamesB` (`rebuild`), first coder in `V:/MulliganGamesB-managers` (`last-list`). The coder can start with 2, 3 and 9, which need no words.
3. **Merge:** `last-list` goes into `rebuild`. The coder runs `npm run check:all` and `npm run build:pages` there, once. The boss drives it, then order 16.

## Who owns which file
| | Page designer: 4, 5, 10a, 10b, 10c, 11, 12 | First coder: 1, 2, 3, 6, 7, 8, 9, 10d, 13, 14 |
|---|---|---|
| Styles | `site`, `home`, `events`, `product`, `singles`, `set-card.css` | `shop.css`, `form.css`, `admin.css` |
| Pages | `shop/[id].astro`, `SetCard.astro`, `Back.astro`, `Backs.astro` | `events.astro`, `shop/index.astro`, `FormEnd.astro` |
| Scripts | `cards.js`, `releases.js`, `stage.js`, `src/lib/product.js`, `tools/art.mjs` | `theme-init`, `theme`, `asks`, `events`, `home`, `hand`, `week`, `shop`, `product`, `forms.js`, `admin/inbox.js`, `admin/shop.js` |
| Tests, notes | `releases`, `rotation`, `home.test.mjs`, `DESIGN.md` (also the sun's rule) | every other test, `tools/a11y-check.mjs` |

Something needed in the other's file: at most one line of your own at its end, named in the report. Nobody touches `src/worker.js`, `_headers`, `migrations/` or `test/budget.test.mjs`.

## Coder
- **1, seat form.** The listener has to be there before the module, so it goes into `asks.js`, which Events then loads too (its test also knows `night=`). The first focus in a field takes the hash out of the address. "Your night is on its way" stands in the field's place from the first paint until the night is chosen, or the live list says it is not there: a night a manager added comes only with that list. It is built into the page and shown by a class.
  *Done:* 390 and 1440, slow and very slow, 5 runs each: 20 letters with spaces, typed from the first paint until one second after the list came, all stand in the field; it keeps the focus and stays in sight. "Pick a night" is never seen by somebody who chose one.
- **2, Shop's form.** As in the verdict. **Watch:** once the form is there early, `land()` and `?want=` in `shop.js` do to a visitor what point 1 does on Events: they take the focus and write over what is typed. A field in use keeps both; our lines are added to it. The button is off until it works on all four public forms (`FormEnd.astro`, switched on in `forms.js`).
  *Done:* heading and first field are in the first paint, slow and very slow, for `?hold=` and `?want=`; nothing after it moves the form by more than 0.02; the typing test of point 1 passes here too.
- **3, early press.** One listener in `theme-init.js` keeps the last press on a `type=button` while the page waits; `home.js` and `events.js` press it in their last line. Never a submit, and nothing is kept when the script fails.
  *Done:* pressed at the first paint, 5 of 5 on both pages, slow and very slow: one deal, one week on.
- **6, set pages.** Before release only a night of that set. A game without a night in the four live weeks says so on all its set pages, counted as Events counts it (`drawNone`: not over, not cancelled). List refused: neither line.
  *Done:* tests for Nauctis on Jan 13, a Nauctis prerelease, Pokemon without a night, with only a cancelled one, and a refused list.
- **7, Inbox.** A line without exactly one match gets the sentence and the link, once it is put aside. No list of items: neither. The name goes after `#` (`/admin/shop/#find=...`), not after `?`: it was typed by a customer, and what stands after `#` never reaches a server log. Shop items reads it with `URLSearchParams`, puts it in the search field and takes it out of the address. From one of our own lines take the card's name, not "Hold one: Magic".
  *Done:* tests for "2x Sol Ring, any", "Sol Ring", our own line with two matches, a broken `%`, and `<img src=x onerror=alert(1)>`, which stays text on both screens. "Take one off" works as before.
- **8, which one.** With two or more products and none chosen in the link, a select stands above the lines: "not sure" first and already chosen, then the products by name. It has no `name`, so nothing new is sent. A choice changes only the line we wrote; if the visitor has changed or removed that line, a new one is added. Up to 100 letters a line. Also: Shop's picture credits name only publishers whose picture is on Shop.
  *Done:* tests for Star Trek (10), ST-37/38 (2), Volume Vortex (1: no question), a `?box=` link (already chosen) and two sets one after the other; pictures at 390 and 1440.
- **9, the sun.** It tests its whole square, also against counts, dates and the sale line; not running text (D42.5).
  *Done:* a check in `a11y-check.mjs` at 320, 390, 768, 1024 and 1440 stops every 40 px on Home, Shop, Singles with stock and Star Trek, and finds no fact under it. Say at how many stops it is there, before and after: under half at 390 comes back to the boss.
- **10d:** two nights are "both nights"; the test in `week.test.mjs` follows.
- **13, the set's name on Home** (D42.14). In `home.js` the name on a new set's card in the hand leads to its page; the card travels by itself then. "Ask us to hold one" stays. The designer gives `.lead a` its look and 48 px. *Done:* one card moves, 390 and 1440, there and Back.
- **14, seat link, 1440, reduced motion:** 0.132 now. Find the cause first; it may go with point 1. *Done:* at most 0.02, and with motion still 0.

## Page designer
- **11 first, as pictures** at 390 and 1440, both themes: Shop's shelf, stage, set page, the raised card in Home's hand, Other sets. **The boss looks before you go on;** do 4, 5, 10 and 12 meanwhile. My own trial on the set pages: the hat over Star Trek's box works at both widths. The ship behind ST-37 does not yet: the box hides its hull and half its sail. Move it to the left and up, or that card keeps its rays. Our drawings on Legacy and Volume Vortex hold the page.
  The rule goes by the box, not by the set: a wide or tall box gets its game's drawing, one that is nearly square (Delta Reign) keeps the rays. Key art stands in the stage's window only, no wider than at 28ebf85 (926 px at 1440). A set page credits only a picture it shows. Key art as a card face leaves, with its code and styles.
  *Done:* the same picture at both ends of every trip, also on a slow first visit; no box or card smaller than today.
- **4.** The back's orange under its drawing, wherever a back stands. *Done:* with `art.svg` blocked, Home, Events and the seat form show orange backs with a black edge, both themes.
- **5.** As in the verdict. *Done:* 390, 768, 1024 and 1440, on a Wednesday, an open Saturday and with a typed closed date: no corner of any day's number lies under a neighbour, in the hand and face down.
- **10a, b, c** as in the verdict. *Done:* pictures at 1440, both themes; no link on the stage without a name.
- **12.** 16 px in full ink on day cards, inside today's card sizes; the hours leave today's card on Home only. "+2 more" on Events stands in the same element and stays. *Done:* measured at 390 with five nights on a day, a full night and a long title: nothing cut, nothing under 16 px but the credits.
- **For 9:** on the first screen the facts leave the corner free, so the sun is there: the sale line on Home at 1024, "since Nov 13" on Star Trek at 320.

## Words
Up to 30 letters: the night on its way; the question on Shop and its "not sure". Up to 60: how "not sure" stands in our line, as the store reads it; the Inbox sentence with its link. The set pages' line starts with the game and keeps Events' words: "None in these four weeks. Tell us at the counter that you want one." And "both nights".

## Weight and end
Home has no byte left (37,759 zipped, 146,222 raw). Merged it is at or under both. The coder adds at most 250 zipped there and 900 raw, the designer takes out at least as much (key art as a card face, the wide label, the hours). Over it: say the number and what else could leave, and stop. Events has 1,423 zipped left, Shop 3,540.
- [ ] Every point has its proof and, where one can catch it, a test. The three Keeps before and after. Servers stopped.

**Out of scope:** new pages, routes or pictures; what the verdict set aside (section 7) or gives to the owner (section 8); committing.
