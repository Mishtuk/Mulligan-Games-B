# Verdict: jury loop 2, 2026-12-22

Commit judged: 28ebf85. I ranked every page alone before I read a sheet: weakest Events below the hand at 1440, then Shop (three kinds of picture on one shelf), then the set pages without official art. The jurors would forget Privacy (1, 5), Diva Fever (2), Star Trek (3) and the Singles list (4).

## 1. Scores, exactly as given

| Juror | Identity | Composition | Type | Colour | Imagery | Phone | Craft | Words | Average |
|---|---|---|---|---|---|---|---|---|---|
| 1 Regular | 4.5 | 4 | 4 | 4 | 3.5 | 4 | 4 | 3.5 | 3.94 (sheet: 3.9) |
| 2 Manager | 4.5 | 4 | 4 | 4.5 | 4 | 4.5 | 4 | 4 | 4.19 (sheet: 4.2) |
| 3 Art director | 4.5 | 4 | 4.5 | 4 | 3.5 | 4.5 | 4 | 4.5 | 4.19 (sheet: 4.2) |
| 4 Parent | 4.5 | 4 | 4 | 4.5 | 4 | 4 | 4 | 3 | 4.0 |
| 5 Usability | 4.5 | 4 | 4 | 4 | 4 | 4.5 | 3.5 | 4.5 | 4.13 (sheet: 4.1) |
| **Average** | **4.5** | **4.0** | **4.1** | **4.2** | **3.8** | **4.3** | **3.9** | **3.9** | **4.09** |
| Loop 1 | 4.6 | 4.0 | 4.1 | 4.2 | 3.8 | 3.8 | 4.1 | 3.8 | 4.05 |
| Change, points | -0.5 | 0 | 0 | 0 | 0 | **+2.5** | -1 | +0.5 | +1.5 |

**FAIL.** 4.09 against 4.5, and five scores under 4: imagery (1, 3), words (1, 4), craft (5). A pass needs 16.5 more points. Juror 3 would refuse to ship the wrong first seat count, the invisible ring and the Star Trek picture; juror 5 the ring and the silent second seat.

## 2. What moved, and why
- **Loop 1's fixes that held:** 1 (Singles turn over), 2 (set pages), 4 (nights' drawings and lines). 3 mostly: layout shift on Events is now 0.0000 at 390 and 1440 (was 0.313 and 0.152), and Home agrees after you take a seat; but the first paint still shows an old count, and on a slow phone the cards are empty black frames for about a second. 5: (a), (c), (d), (e), (g), (j) held. (b) prices are clear, the sun still rests on text on Star Trek and Sell at 390. (h) the words no longer overlap, the two pictures do. (i) Singles still has five, as D41.5 allows. (f) I did not check again.
- **Phone is the fixes:** directions on the first screen and the form opening first gave +2.5 points, from four jurors. **All else is different jurors:** 28 of 40 scores are the same, and the other eight changes add up to -1. The invisible ring and the search that overwrites you were already in loop 1's code; that jury did not meet them.
- By juror, in points: 1 -0.5, 2 +1, 3 -0.5, 4 +0.5, 5 +1.

## 3. What is really holding this site at 4?
**More than half of it is ours to build; the rest only the owner has.** Rebuilding two forgotten pages moved almost nothing because jurors score the whole site by item, and each item has its own lid:
- **Composition (4.0, ours).** All ten jurors of both loops gave exactly 4. Their reasons are length and repetition: Home is nine screens on a phone, Events shows the week as cards, then as a list, then three times more, with the seat form near the bottom.
- **Craft (3.9, ours).** Nothing carries over from page to page, and small lapses of trust: a ring nobody can see, an old seat count, "1 here" for a card put aside.
- **Imagery (3.8, half ours).** Glossy boxes, a cropped anime picture and flat drawings look like two sites (1, 2, 3): ours. No photo of the room (1, 2, 4), and small product files: the owner's.
- **Words (3.9, the owner's).** Juror 4's 3 is the silence about children, in both loops. Juror 1's 3.5 is the unnamed draft set, the cEDH start time and the prerelease. We may not invent any of it.

| My estimate, points | Identity | Comp. | Type | Colour | Imagery | Phone | Craft | Words | Sum | Average |
|---|---|---|---|---|---|---|---|---|---|---|
| We can build | +0.5 | +2 | +0.5 | +0.5 | +2 | +0.5 | +2.5 | +0.5 | +9 | **4.3** |
| Only with the owner | +0.5 | | | | +2 | +0.5 | | +2.5 | +5.5 | **4.45** |

**Honest ceiling without the owner: about 4.3, and still a fail,** because the two word scores under 4 stay. Even with the owner's answers, 4.5 needs a few 5s, and in 80 scores there has been one. So: one more loop with the bold fixes below, ask the owner now, and if loop 3 gains under 0.1, stop as order 15 says.

## 4. Fixes

**1. The card travels.** Home, Events, Shop, set pages; 390 and 1440. Who: look, then build.
- *Wrong:* every page change is a hard cut, and the stage blends two pictures into a muddy one. The deal promises cards that move; then nothing does.
- *Fixed:* tap a set on Shop, the stage, More sets or Other sets, and that same card or box moves to its place on the set's page, and back again. Tap a day, and its card goes to Events; "Hold a seat" brings it beside the form. If the week has not arrived, it travels face down and turns over there. Only that one card moves, 0.4 s at most, and nothing waits for it. On the stage the old set leaves like a card and the next is dealt; the pictures never mix. Its sets, turning and Pause stay (D41.5).
- *How:* the browser's own page transition, no library. I tried it on the running site in Chrome at 1440 and 390: the Star Trek box went from shelf to page in one movement. Reduced motion, and browsers without it, keep today's cut.
- *Leaves:* the stage's fade; the large empty card back beside the seat form at 1440 once a night comes with you.

**2. Every set is one card.** Shop, set pages, Other sets; 390 and 1440. Who: look, then build.
- *Wrong:* three treatments on one shelf. Star Trek's page is a glossy picture with a soft shadow, shown about 800 px wide from a 548 px file, so its small print is mush. On Nauctis (1440) a small Star Trek box floats in the head, which loop 1's fix 2 caused, and an underwater set is orange.
- *Fixed:* one object everywhere: the black-edged card on its game's flat ink, date top left, game mark. With an official box, the box stands in front of the card and breaks its edge, with a hard paper shadow. Without one, our drawing fills the card. No box is shown wider than the publisher's file: Star Trek about 480 px, with a large card behind it to fill the space. Delta Reign's box stays big (juror 4). Volume Vortex gets an existing Hololive drawing on Shop; its key art stays on Home's stage and its own page. Nauctis is sea blue everywhere.
- *Leaves:* the soft shadows, key art as a card on Shop, the Star Trek box from Nauctis's head (it stands under Other sets).

**3. Say the week once.** Events and Home. Who: look, then build.
- *Wrong:* Events 1440 has three equal columns with the same 13 events. At 390 the seat form starts at 4,700 px. Home 390 has 1,700 px of championship cards that Events shows again.
- *Fixed, Events:* a "Next week" button on the hand gathers the seven cards and deals the next seven, up to the third week, with the list below following; next Saturday is one tap from the first screen. The seat form comes straight after the week, before the championships: above 3,000 px at 390. The page at 1440 ends under 4,200 px (now 5,456).
- *Fixed, Home:* one card for the next championship and a link to the rest. Home at 390 ends under 6,400 px (now 7,484).
- *Leaves:* the three columns at 1440 (the folded weeks stay at 390, and all of it with scripts off), and all but one championship card on Home. That also pays for fix 1 inside D39.5.

**4. Nothing on the page is untrue or invisible.** All widths. Who: build; words for (c) and (d).
(a) One focus ring in two lines, cream and black, so one of them shows on any ground; `check-site` then measures its contrast (3:1) in both themes. (b) The built page carries no seat number; the first number you see is live. (c) The tab knows what it just did: "You hold 1 seat for this night. This adds more," then "You now hold 2 seats." The server still stores it (D40). (d) After "Put aside", Inbox says "The website still says 1 here" with "Take one off" and Undo. (e) Singles: the script never changes a field somebody has typed in, and "Getting the list." stands in the page from the start. (f) "Your seat is held" gets the calendar button the event rows have.

**5. Small faults, one batch.** Who: build, words for (d) and (f).
(a) Home 390: "Hold a seat" on today's card is the orange button, not a small link. (b) Shop 390: the shelf's edge never runs behind "Ask us to hold one". (c) Visit, dark: the crown's band and the pack's body get an ink that shows on black. (d) Home's stage names the game: "Pokemon: Delta Reign", and so for all. (e) Other sets in date order. (f) Diva Fever: one fact from the publisher's page instead of "A Hololive booster set." (g) Events: day-card details at 16 px at 1440; card backs in the first paint, no empty black frames; the filter keeps its order when the week arrives. (h) The sun never rests on text (Star Trek, Sell, 390). (i) Mulligan tells a screen reader what it dealt. (j) Managers: "signed up" counts seats; say seats. (k) 320 with doubled text: a date never breaks in two.

## 5. Keep: no fix may change these
1. The hand of day cards and its Mulligan deal, with tonight's line at the top of Home.
2. The giant 445 on Visit.
3. The cut-paper world in its five inks: the sleeping cat, the spilled long box on Sell.

## 6. Claims I checked
- *Ring, "light is fine" (5):* **wrong.** Dark is as they say (orange and blue buttons, 1.02 to 1.06:1). In light, Mulligan's ring is cream on cream (1.15:1), and the black buttons in the managers' Inbox have 1:1 in both themes. Our check missed it because `check-site.mjs` only asks whether an outline exists and has a width, never its colour; `a11y-check.mjs` looks at the theme button alone.
- *Smeared faces on the Star Trek box (3):* **half wrong.** The faces are soft; the small print is what breaks. A "clean source file" does not exist here yet.
- *Refused field above the screen edge at 1280 (5):* **not reproduced;** it stood fully in view.
- *Ten screens for Home, seven for Shop (2, 4):* a little high: 8.9 and 6.0 at 390 by 844. *No loading message on Singles (1):* there is one, but it comes about 1.3 s after the field on a slow phone.
- **True:** "16 seats" before the live count (0.3 s on my slow phone); the search changing "Sol Ring" back to "dragon", and to nothing without a search in the address; crown and pack in dark; the shelf edge; "1 here" after putting aside; the silent second seat.

## 7. Set aside, and why
- *Refuse the second seat (5):* D40. *Stalled loads:* this busy computer. *Privacy is forgettable (1, 5):* it may be.
- *The purple logo (1, 2):* the owner's. *445 loses its orange in light (3):* one juror; it is a Keep. *Ready reply for want lists (2), half-empty Log and Today (3):* managers' side, not what holds the score. *"Ask us to hold one" nine times (3):* each set needs its own.

## 8. Only the owner can give (most points first)
1. **Children:** from what age, does a parent stay, which day is best, what can a Pokemon child do here? Without this, one score stays at 3 and every round fails.
2. **Photos** of the room and tables on a full night, and a yes to downloading the publishers' larger product pictures.
3. Which set is drafted, when cEDH starts, whether prereleases run here. 4. A phone number; prices for sealed boxes.
