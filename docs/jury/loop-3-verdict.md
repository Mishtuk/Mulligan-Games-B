# Verdict: jury loop 3, 2026-12-22

Commit judged: 3b8656f. I looked at every page and walked the site on a phone before I read a sheet. My weakest: a set page with nothing inside (Diva Fever), Home from "More sets" to "Bring your good deck" at 1440, Singles at rest at 1440. The jurors would forget the set pages (1, 2), Sell below its first screen (3), the Singles list (4) and Privacy (5).

## 1. Scores, exactly as given

| Juror | Identity | Composition | Type | Colour | Imagery | Phone | Craft | Words | Average |
|---|---|---|---|---|---|---|---|---|---|
| 1 Regular | 4.5 | 4 | 4 | 4 | 3.5 | 4.5 | 3.5 | 3.5 | 3.94 (sheet: 3.9) |
| 2 Manager | 4.5 | 4 | 4 | 4 | 3.5 | 4.5 | 4.5 | 4 | 4.13 (sheet: 4.1) |
| 3 Art director | 4.5 | 4 | 4 | 4 | 3.5 | 4.5 | 4 | 4 | 4.06 |
| 4 Parent | 4.5 | 4 | 4 | 4.5 | 4 | 4 | 4 | 3 | 4.0 |
| 5 Usability | 5 | 4 | 4 | 4.5 | 4 | 4.5 | 4 | 4.5 | 4.31 (sheet: 4.3) |
| **Average** | **4.6** | **4.0** | **4.0** | **4.2** | **3.7** | **4.4** | **4.0** | **3.8** | **4.09** |
| Loop 2 | 4.5 | 4.0 | 4.1 | 4.2 | 3.8 | 4.3 | 3.9 | 3.9 | 4.09 |
| Loop 1 | 4.6 | 4.0 | 4.1 | 4.2 | 3.8 | 3.8 | 4.1 | 3.8 | 4.05 |
| Change on loop 2, points | +0.5 | 0 | -0.5 | 0 | -0.5 | +0.5 | +0.5 | -0.5 | **0** |

**FAIL.** 163.5 of 200 points, the same as loop 2; a pass needs 180. Six scores are under 4: imagery (1, 2, 3), craft (1), words (1, 4).

**STOP.** The rule in order 15 is "two loops in a row gain under 0.1". Loop 2 gained 0.04, loop 3 gained 0.00. It is read correctly: the scored loops end here.

## 2. Did loop 2's fixes hold?
- **1, the card travels: held.** Shop to Star Trek and back, 390, real touches: one card, about 0.35 s, never stretched. One flaw: Legacy and Volume Vortex change their picture on the way (point 11).
- **2, every set is one card: held.** But three jurors now see an empty card behind the box (point 11).
- **3, the week once: held.** Events at 1440 is 3,941 px (limit 4,200), its form at 390 starts at 2,669 (limit 3,000), Home at 390 is 5,940 (limit 6,400).
- **4, untrue or invisible: held,** with one gap. No seat number in the built page; the tab says what you took; "Take one off" made 3 into 2 on the public list; typed words stay on Singles; the calendar button is there. The ring: juror 5 always saw it, I did not measure it. Gap: lines typed by hand (point 7).
- **5, small faults: I saw (a), (b), (d), (e), (f), (i) hold.** Not (g), the empty black card shapes (point 4), and not (h), the sun (point 9). I did not check (c), (j), (k).
- **Fixes or different jurors?** 30 of 40 scores are the same as the same viewpoint gave in loop 2. The ten that moved cancel out: juror 1 0, juror 2 -0.5, juror 3 -1, juror 4 0, juror 5 +1.5. The gains in phone and craft fit the fixes, but one point is within what a new juror brings.

## 3. Why three rounds did not move the number
**Each round starts with five new people who score the site they see, not the distance it has come.** The faults of loop 2 are gone, so they found the next smaller ones and gave the same marks. All fifteen jurors gave Composition exactly 4, although Home lost 1,500 px and Events was rebuilt. On this scale 4 is "good, clearly professional" and 5 is "I would show it to a colleague"; in 120 scores there have been two 5s. The number measures a class, not progress. The last judge expected up to 9 points from the fixes; they brought none, so that estimate was wrong.

**What it says about the site:** it is steadily good, with an identity near the top (4.6). What jurors refuse to ship has shrunk from a wrong seat count and an invisible ring to a short black screen, a clipped date and a jumping cursor. What is missing is not design: all five jurors wrote that they saw no photo of the shop, and no page says anything about children.

**What the owner would have to give for 4.5:** photos and the family answer first, then the rest of section 8. I estimate 6 points from that and 1 or 2 from the list below, so about 4.3. **4.5 needs about ten more half points, which means several jurors giving 5s. I would not promise it even with everything from the owner.** Better goals from now on: nothing untrue, nothing broken, and no juror who refuses to ship.

## 4. Last list: built and checked, not scored again
Slow phone: 1.6 Mbit/s, very slow: 400 kbit/s, both with the processor slowed four times. Home's weight limit does not rise (D42.10).

**Broken or untrue**
1. **The seat form throws you out while you type.** Events from "Hold a seat"; measured at 390, the cause does not depend on width. Build, words. *Wrong:* when the script arrives the browser jumps to the heading #seat. Letters typed after that are lost, and the space bar scrolls to the foot of the page: 6 of 6 runs. Until then the form says "Pick a night" though you chose one: 2.2 to 3.2 s after the tap on a slow phone, 6 to 7 s on a very slow one. *Fixed:* a field in use keeps the focus and every letter (take #seat out of the address at the first focus, as `events.js` does for a day). From the first paint the field says that your night is on its way. The test types through the arrival.
2. **A black page before the form on Shop.** From "Put it on my want list" and from every "Ask us to hold one". Build. *Wrong:* the header stands over nothing for 0.7 to 1.1 s on a slow phone, 3.8 s on a very slow one. The cause is in `shop.css`: `.js.asks[data-wait] main` is hidden until the script is done. *Fixed:* heading and form are there in the first paint; only the shelves above wait, and the button is off until it works.
3. **A press that does nothing.** "Next week" on Events, Mulligan on Home, first visit. Build. *Wrong:* the button is painted before its script. On Events it is dead for 0.4 to 0.6 s here, 0.7 to 0.8 s slow, 2 s very slow; on Home 0.3 s slow. *Fixed:* a press in that time is kept and dealt when the script is ready.
4. **Empty black shapes instead of cards.** Home, first visit, dark (light too, by D42.14). Look. *Wrong:* about a second here, longer on a slow phone; jurors 3, 4 and 5 all met it. *Fixed:* the back's orange lies under its drawing, so the first paint shows card backs.
5. **Dates cut on Home's closed cards.** Both themes. Look. *Wrong:* on a closed day "Mon 18" loses half its 8 at 390, 1024 and 1440. On an open Saturday the neighbour covers the number: "Mon 11" reads "Mon 1" at 390, and only "Mon" is left at 1440. *Fixed:* weekday above number as on every other card, "Closed" under them, the number inside the strip that stays visible. *Leaves:* the wide label.
6. **"Play Magic here" on a set nobody can play yet.** Nauctis (out Feb 5) names tonight's Draft, 390 and 1440. Words, build. *Fixed:* before release the line names only a night of that set, otherwise it is not there. And where a game has no night in the four live weeks its set pages say so, in the words Events already has: "None in these four weeks. Tell us at the counter that you want one." Today no page links to that answer about Pokemon. Not when the live list failed.
7. **A card put aside that the site still offers.** Inbox, 390 and 1440. Build, words. *Wrong:* a line typed by hand gets no "Take one off", and nobody is told that the number stays. *Fixed:* once put aside, such a line says that the website may still list the card, with a link that opens Shop items with the name already in the search (the words before the first comma, without a leading number). There the manager sees set, wear and foil and changes the number. No button that counts on a guess: D42.4 stays, and the wrong card is never counted down.
8. **"Ask us to hold one", but one of what?** Star Trek (10 products), Nauctis (6), Delta Reign (4), Legacy and ST-37/38 (2 each); from Shop, stage and set page. Build, words. *Wrong:* the request names only the set; on Delta Reign the picture beside it shows the Elite Trainer Box, so a parent believes that is what they asked for. *Fixed:* with more than one product the form asks which one, and the line carries the answer; "not sure" is allowed.
9. **The sun on facts.** Build. *Wrong:* it covers a price on Singles (768), "2 here" on Singles (320), "12 here" on Shop (390), the sale's last day on Home (1024, first screen) and "since Nov 13" on Star Trek (320, first screen). `theme.js` tests five points of the button, and its list has no stock counts or dates. *Fixed:* it tests its whole square, also against counts, dates and the sale line. It may still rest on running text (D42.5).
10. **One batch.** Look: (a) "Come In, World (OP-19)", its own page, 1440: the comma touches the O and reads "Ó"; break or space the lines so it does not. (b) Other sets, 1440, both themes: thin orange or blue lines across the black foot of Nauctis, Diva Fever, Bouncer Bound and Come In, World. Build: (c) Home's stage: the link around the card has no name on One Piece, Star Trek and Pokemon; hide it from screen readers as on the other three. (d) Home, read aloud: "all 2 nights on Events" becomes "both nights".

**Two improvements**

11. **No empty cards, no card with two faces** (jurors 1, 2, 3; partly 5). Shop, stage, set pages. Look, then build. *Star Trek and ST-37:* our Magic hat and our ship stand on the card instead of rays. I tried it on the running pages at 390 and 1440: the hat rises over the box and the card has something to say. Delta Reign keeps its rays, because its box hides the drawing. *Legacy and Volume Vortex:* Shop shows our drawing, their page the publisher's picture. It swaps before the flight when loaded, after landing on a slow first visit. Use the drawing at both ends, and key art in the stage's wide window, as Star Trek has it. *Leaves:* the rays on two cards, key art as a card face. *Changes D42.2 and D42.13, so the boss rules first.* If that is no: no travel mark on these two, a plain cut.
12. **Small text up to 16 px** (jurors 1, 2, 4, 5). Day cards on Home and Events, 390. Look. *Wrong:* "On now", "$20, 8 seats left", "Just come in" and the hours are 14 px on a tilted card. *Fixed:* 16 px in full ink; grey only for what is over or cancelled. *Leaves:* the hours at the foot of today's card on Home, since the header says "Open now, until midnight".

## 5. Keep: no fix may change these
1. The hand of seven days: Mulligan, "Next week", nights that turn face down, and tonight's line at the top of Home.
2. The giant 445 on Visit.
3. The cut-paper world in its five inks: the sleeping cat, the spilled long box, and the card that flies from Shop to its page.

## 6. Claims I checked
- **Wrong: the new page change holds the picture back.** With `travel.js` blocked the form came after 1.90 and 2.00 s, with it after 1.85 and 1.95. Singles does not load that file. The hidden `main` does it (point 2). On a fast line it is 0.05 s.
- **Half wrong: "the text survived" the focus jump (5).** What was typed before does; what follows is lost. It is worse than reported.
- **Half wrong: Riftbound "lands, then swaps" (3).** Only on a slow first visit; otherwise it swaps before it moves.
- **Place corrected:** "Mon 18" is cut on Home, not on Events. The comma meets the O on the set's own page at 1440, not on Shop and not at 390.
- **Explained:** "Next week did nothing" (1) was a press in the first half second, not chance. The coordinator's reading of `take.js` is right: four lines sent, only the one the site wrote got the button.
- **True as said:** the late night in the form, hairlines, sun on content, Nauctis and tonight's Draft, the unlinked Pokemon answer, the unnamed link, "all 2 nights", no question about which box.

## 7. Set aside, and why
- *The same email twice (5):* D40. *The late sale line on Shop (3):* D42.8. *Stalled loads:* this computer.
- *Card pictures on Singles (1):* no pictures we may use (D41.1). *Search that forgives typos (1), a warning for an empty condition (2), Shop's Magic band, Sell's lower half and pale light Shop (3):* one juror each, nothing broken.
- *A ready reply for want lists (2, also in loop 2):* the best next thing for managers, but one viewpoint, and it needs to know how the store answers.
- *Commander and EDH, two names (1):* the store's own names, explained on Events. *Diva Fever and Privacy forgettable:* true, and no facts to add.

## 8. Only the owner can give, most points first
1. **Photos:** can you send three or four of the room, one of them with full tables on a busy night?
2. **Children:** from what age are they welcome, does a parent stay, and which day is best?
3. **Pokemon:** is a play day planned, or is it only for buying and trading?
4. **Draft:** which set is drafted this week, and who types it in each week?
5. **Boxes:** may the site show prices for sealed boxes, and will somebody keep the stock current?
6. **Contact:** which phone number may we publish, and how fast does somebody answer a hold request?
7. **Pictures:** may we download the publishers' larger product pictures?
