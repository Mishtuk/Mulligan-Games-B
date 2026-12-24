# 19. The jury's docket, third round: the case is closed

Four fresh jurors looked at the public preview on 2026-12-24 after the second docket (order 18). One of them had never heard of the project. Marks: 8, 8.2, 8.4 and 9 of 10. They gave 20 points, one person checked them, and the judge closed the case with five small last orders (D51). No further jury is needed, only a tester who goes through the lists. T1, T2 and T4 share a style sheet and run in that order, T5 runs last, T3 stands alone.

## T1. A raised card under Other sets never lies on its neighbour's date or name

(1) Set pages: the card under the pointer keeps its own place in the pile, so it comes up behind its right neighbour and does not lie on top of it. The hand on Singles already works this way (--over: auto with a larger --rise in singles.css). I tried '.small-fan .card { --over: auto; --rise: -3em; }' on the live Star Trek page at 1366x625, 1920x950 and 2560x1290: no letter of any neighbour was covered, and the card still came up clearly and stayed below the heading. Check that the raised card's own date and name also stay whole. (2) Events: with Friday raised, its edge cuts the O of 'Open 2pm to midnight' on Saturday, at all three sizes. Take away those few pixels to the right, or let the raised card stay behind its right neighbour there too. Do not put transform-origin on every .turn: in my trial that threw the closed Tuesday far out of its place, because the same element also turns the cards over. Events has about 60 bytes left and the limit does not rise. (3) Teach tools/covered.mjs to rest a real pointer on each card of the set-page fan and of the seven on Events, as it already does for Home's fan. (4) Write down in DECISIONS.md that the rule of D50 S1 holds for every fan.

**Why:** The owner's first complaint was stacked pieces that cover text, his second wish was cards that pop up. Here the second still causes the first, on all ten set pages and at every large size: with one card raised, the whole date and half the name of the next one are gone. He hovers over every card, so he will find it.

**Done when**

- [ ] On shop/mtg-star-trek/ and shop/one-piece-op19/ at 1366x625, 1536x730, 1920x950 and 2560x1290, a real mouse resting on each of the six cards covers no letter of any other card: yes or no.
- [ ] The raised card's own date and name can be read whole at the same sizes.
- [ ] At 1920x950 each of the six cards visibly rises, grows and straightens under the mouse, and does not touch the heading 'Other sets'.
- [ ] Events in the week of January 13, 2027 at 1366x625, 1920x950 and 2560x1290: with each of the seven cards raised, no letter on a neighbour is cut, including the O of 'Open 2pm to midnight' on Saturday.
- [ ] On Events the closed Tuesday lies in its place at rest and under the mouse, and Next week still turns the cards over cleanly.
- [ ] node tools/covered.mjs fails with the old rule for the set-page fan and passes with the new one.
- [ ] npm test passes and the limits in test/budget.test.mjs are unchanged.

## T2. The One Piece starter deck card shows one box, not three

Run after T1, because both touch product.css. Where the photo of the starter deck stands on the card, leave out the drawn red and blue deck boxes and the two small drawn cards, and show plain rays behind the photo, as the Pokemon card already does. The smallest way is in releaseArt in public/js/releases.js: a tall product picture gets the rays as the square one does. The drawing s-decks itself does not change. It stays for every place without the photo, above all the hold form when ST-38 is chosen; check hold.js and shop.js there, so that no empty rays are left. In Other sets the photo must show its whole foot: today the paper cuts it through 'ST 37'. Put it higher or make it slightly smaller. Remove rules that only served the drawing behind a tall box. This replaces D43.4 for this case, so write it into DECISIONS.md and DESIGN.md. No new drawing.

**Why:** The red box is cut upright by the plain corner under the date and looks like a boot, and the photo hides most of the other box. It stands on Home's first screen beside the main card. It is stacking and wrong proportion in one, exactly what the owner photographs, and one change cures both findings.

**Done when**

- [ ] Home at 1366x625, 1536x730, 1920x950 and 2560x1290, wherever the small card for Dec 18 is shown: only the photo of the box stands on rays, and no drawn deck box or part of one can be seen.
- [ ] The same in the hand New and next with this card raised, at 390x664 and 1920x950, on Shop's shelf and at the top of shop/one-piece-st37-38/.
- [ ] In Other sets on shop/pokemon-delta-reign/ at 390x664, 1366x625, 1920x950 and 2560x1290 the lower edge of the box photo is whole and the line 'ST 37' is not cut by the paper.
- [ ] The photo touches neither the date nor the ship sign at any of these places.
- [ ] In the hold form on Shop, ST-37 shows the card with the photo, and ST-38 shows the card with both drawn boxes, not empty rays.
- [ ] The cards of Star Trek and Delta Reign look as before in all these places.
- [ ] npm test passes and the limits in test/budget.test.mjs are unchanged.

## T3. Piles of cards: no see-through backs on orange, a whole crown, an edge on the back on Singles

Three small changes, no new drawing. (1) The loose card backs have the same orange as the page behind them. Replace the one on Home and the two on Sell with drawn cards from art.svg that are not in that pile yet, on a ground that is not orange and differs from the cards beside it. The part that shows must read as something. Leave out the rule for loose backs in loose.css if nothing uses it any more. The backs in Home's fan, on Events, beside the seat form, on Singles and on the page not found stay as they are. (2) The loose crown card on Home and on Sell gets its own crop; the drawing s-crown does not change. On Home I tried width and height 395, x -66 and y 108 in place of 475, -68 and 0: all four balls and both tassels were inside the frame, and the blue under the table ran down to the card's edge instead of standing there as a closed square. On Sell use the same size but place it higher, because the paper covers the foot there. (3) On Singles give the large card back a thin dark outer line like the one the loose cards already have, so that its cream frame does not vanish on the cream paper.

**Why:** The owner complained about boxes in the colour of what lies behind them and about odd proportions. On Home the see-through back is the largest card of the pile, and the crown beside it, the largest drawing on that page, has its right side cut off. The last round took the cream middle out of the backs and left this behind.

**Done when**

- [ ] Home, Sell us your cards, at 390x664, 1366x625, 1920x950 and 2560x1290: no card in the pile has a large area in the orange of the page.
- [ ] Sell, first screen and 300 pixels further down, at 390x664, 1366x625, 1536x730 and 2560x1290: the same.
- [ ] No drawing appears twice in one pile, and no two cards lying on each other have the same ground colour.
- [ ] Home at 1920x950 and 2560x1290: all four yellow balls of the crown and both ends of the cushion are inside the card's frame, and no closed light blue square stands under the table.
- [ ] Sell at 1366x625 and 1920x950: all four balls of the crown are inside its frame, and at least the crown down to its black band can be seen above the paper.
- [ ] Singles at 1920x950 and 2560x1290, dark and light: the outer edge of the card back can be followed all around where it lies on the cream paper.
- [ ] s-crown and all other drawings in art.svg are unchanged, and the cards on Sell and Home still grow under the pointer.
- [ ] npm test passes and the limits in test/budget.test.mjs are unchanged.

## T4. Sets that are not out yet say in plain words what is known

Run after T1 and T2, because they touch product.css too. Change words and layout, not the publisher's data in product-contents.json. (1) In src/lib/product.js, where two lines are already reworded, turn the raw lines into a number and a thing, so that they use the same large numbers as Star Trek. Volume Vortex: '125 card types in the whole set', '130 parallel versions', '25 holomem in the whole set'. Bouncer Bound: '24 holomem in the whole set'. EB-06: '67+1 card types in the whole set'. OP-19: '126+1 card types in the whole set'. The rarity codes go. 'In the whole set' must stand there, so that nobody reads it as the content of one pack. (2) A line that says something is not announced yet stands as a quiet line of its own under the numbers, never as a column beside them. Do not claim 'not announced' for a set where our data does not say so. (3) 'Open one to see what is in it.' stands there only when the set has more than one product. (4) For a set that is not out yet the line under the button reads 'You pay at the counter, once it is out.' The last words use the existing data-soon mark, so they go by themselves on the release day. When the store has items of that set, the link 'See what is here now' takes the place as today. Do not write that the store holds one for sure or that it will have it. Correct the line in DESIGN.md that names one fixed text for all sets. (5) One untrue line from the last round in the Inbox: for a single whose count is 0 say 'No longer on the website.'; for all other items 'Sold out on the website.' stays.

**Why:** These are the weakest pages: rarity codes in three ragged blocks, 'Open one' above a single row that is already open, and 'what is on the shelf' for a set that comes out in weeks. A parent or a new player understands none of it. The Inbox line sends a manager to look for a card the website no longer lists.

**Done when**

- [ ] Volume Vortex at 390x664, 1366x625 and 1920x950, dark and light: 125, 130 and 25 stand as large numbers in one row (one below the other on the phone) with even upper edges, and no rarity code such as OSR or RR is on the page.
- [ ] On the same page the line that packs per box and cards per pack are not announced yet stands alone under the numbers.
- [ ] Bouncer Bound, EB-06 and OP-19 each show their count as a large number with 'in the whole set'.
- [ ] 'Open one to see what is in it.' is missing on Volume Vortex, Bouncer Bound, EB-06 and OP-19, and still stands on Star Trek, Nauctis and Legacy. The heading and the first row look aligned without it.
- [ ] A page of a set that is not out says 'You pay at the counter, once it is out.' and does not mention the shelf. With the date set to the day after its release it says 'You pay at the counter.'
- [ ] Star Trek and the starter decks look the same as before in What is inside, and their line under the button is unchanged.
- [ ] Inbox: put aside a request for a single with one left, take one off and load the page again. The line says 'No longer on the website.' For a sealed item with count 0 it says 'Sold out on the website.'
- [ ] npm test passes, with a test for the new lines, and no weight limit rises.

## T5. Floor down to the cut edge on Home, and the first hour of a full day on Events

Run last. Two small changes. (1) Home: the pale floor under the large set ends in a ruler-straight line, and a wedge of the darker wall colour shows again below it. Let the floor run down behind the slanted edge of the next section, so that only one edge is left. The change of sets, the words, the button and the height of the section stay as they are. (2) Events: a day card names the two nights that take seats and then says '+2 more'. That stays, it is ruled and tested. But when one of the nights left out starts earlier than both that are named, say from when: '+2 more from 2pm'. Use the earliest left-out night that has a time and is not cancelled. When no left-out night is earlier, the line stays '+1 more'. Change neither twoOf nor the height of the drawing. Home has about 44 bytes left and Events about 60, so take out as much as you add. No limit rises.

**Why:** Every other edge on the site is a slanted cut, so this straight line across the whole width looks like a layer that is too short, in one of the largest areas on Home. On Events the Wednesday card starts at 7pm while Home says 'Commander Open Play today at 2pm'; somebody free in the afternoon skips the day.

**Done when**

- [ ] Home at 390x664, 1366x625, 1920x950 and 2560x1290, dark and light: for each set in the row of names, the pale floor reaches the slanted edge of the next section, and no straight horizontal line and no wedge of the darker colour can be seen.
- [ ] Changing the set by its name and by the timer looks as before, and the words and the button are not moved.
- [ ] Events on Wednesday, January 13, 2027 at 390x664, 1366x625, 1920x950 and 2560x1290, wherever the line for more nights is shown: Wednesday's card says '+2 more from 2pm' on one line and nothing is cut.
- [ ] In the same week Thursday's card still says '+1 more', because its first night is named on the card.
- [ ] With a filter chosen the line is still true for every day that lies face up.
- [ ] npm test passes, with one test for the new words, and the limits in test/budget.test.mjs are unchanged.

## Turned down

- True, the small print on the two enlarged boxes is broken. It was turned down in the last round and nothing is new: larger publisher pictures are awaited, the originals are missing (D42.2), and smaller boxes would bring back the fault repaired on Star Trek. These two stay first on the list of pictures to get.
- Prices and stock are known to wait for the shop. 'Out now' is ruled as the release date, and the set page says 'since Nov 13' under it. 'Not on the shelf' would claim something nobody has entered.
- Mostly turned down in the last round. The card moves under the pointer because the owner asked for that, the rows have a hand cursor, a blue band and an underline, and the heading 'Which card?' stands above the search field. A hint in the field would be a convenience.
- Photos, phone number and email address wait for the shop. Parking and which door to use are facts only the shop can give: put both on the question list, build nothing.
- Real, but only after an empty submit, Back and then another set. Nothing is lost, and the marks go as soon as somebody types. Too rare for another change to a form that works.
- Correct when one looks closely, but the coin still reads as a coin leaning on a stack. The coins were redrawn in the last round and came out well; a square of a few pixels is not worth opening the drawing again.
- The figure on Legacy has been redrawn twice. Two jurors praise it as clearly a person, the visitor from outside found no drawing she could not read, and the checker saw a wanderer with a staff at once. The hood and the near touch of staff and rift are matters of taste now. A third repair is more likely to make it worse.
- A small light blue stump between light blue rays, seen only when one looks for it. It covers nothing and hides nothing.
- Tight, but nothing is cut or touching, and the fields are wider for it, which helps on a phone. The seat form was named as a model in the first round.
