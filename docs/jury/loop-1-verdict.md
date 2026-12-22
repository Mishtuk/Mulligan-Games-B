# Verdict: jury loop 1, 2026-12-22

Commit judged: 347dae0. I looked at every page alone and ranked them before I read a sheet: weakest Singles, then the thin set pages (Diva Fever), then Events below the cards. The jurors would forget the same two: Singles (1, 4) and Diva Fever (2, 3, 5).

## 1. Scores, exactly as given

| Juror | Identity | Composition | Type | Colour | Imagery | Phone | Craft | Words | Average |
|---|---|---|---|---|---|---|---|---|---|
| 1 Regular | 4.5 | 4 | 4 | 4 | 4 | 4 | 4 | 3.5 | 4.0 |
| 2 Manager | 4.5 | 4 | 4 | 4 | 3.5 | 4 | 4.5 | 4 | 4.06 (sheet: 4.1) |
| 3 Art director | 5 | 4 | 4.5 | 4.5 | 3.5 | 4 | 4 | 4.5 | 4.25 |
| 4 Parent | 4.5 | 4 | 4 | 4.5 | 4 | 3.5 | 4 | 3 | 3.94 (sheet: 3.9) |
| 5 Usability | 4.5 | 4 | 4 | 4 | 4 | 3.5 | 4 | 4 | 4.0 |
| **Average** | **4.6** | **4.0** | **4.1** | **4.2** | **3.8** | **3.8** | **4.1** | **3.8** | **4.05** |

**FAIL.** 4.05 against 4.5, and six scores under 4: imagery (jurors 2, 3), phone (4, 5), words (1, 4).
A pass needs 18 more points, which is half a point on 36 of the 40 scores. Repairs alone will not do that, so fixes 1 and 2 lift the two forgotten pages. Nobody would refuse to ship.

## 2. Fixes

**1. Singles: pick a card and it turns over.** /shop/singles/, 1440 and 390. Who: look, then build.
- *Wrong:* jurors 1 and 4 would forget it, juror 3 calls it not of the same family. A yellow band and a grey table; not one of the 43 rows can be tapped. A chosen game is lost on the way to the want list, which then refuses with "Pick a game."
- *Fixed, 1440:* "Which card?" gets an answer. One shop card lies face down beside the list. Pick a row and it turns over, as the night card on Events does: name in big type, set, wear drawn as on Sell, foil, price, how many, in the game's ink with its suit, and the button "Ask us to hold it".
- *Fixed, 390:* the row opens in place with the same facts and button.
- The button opens the want list with card, set, wear and game filled in; a search that finds nothing takes the chosen game along too. A sold-out row says "Put it on my want list". The answer stays "Not held yet". Keyboard works; reduced motion turns at once.
- *Leaves:* the columns Set, Condition and Foil at 1440. They become one line under the name, as on the phone. D31.5 stands: this is a job, not decoration.

**2. Thin set pages: built like Star Trek.** Diva Fever first, then Bouncer Bound, EB-06, OP-19; 1440 and 390. Who: look, then build.
- *Wrong:* a hollow middle, one line of copy, a card cut off flat at the foot. On all eight sets that are not Magic, "Look for ‹game› nights" leads to "None in the next four weeks either".
- *Fixed:* the name runs across the page and the set's card stands whole in front of it, as the Star Trek box does. Beside it, smaller, stand the game's other sets with their dates, each a link (Hololive and One Piece have three each). One line says what comes next, from our own release list. The nights link shows only when the live calendar has such a night, and then names it.
- *Leaves:* the empty nights link, and from "Other sets" every set already shown above.

**3. The week stands still from the first frame.** Events and Home, 390 and 1440. Who: build.
- *Wrong:* Events first shows a week without dates, then seven cards push it down (layout shift 0.313 at 390, 0.152 at 1440). Home shows a black gap for 2 to 3 seconds on a slow phone; four jurors saw it. After you take a seat, the card beside "Your seat is held" still says 8 left.
- *Fixed:* seven cards lie face down in their final places at once, with day and date, and turn over when the week arrives. Layout shift under 0.02 at both widths. The week without dates and its Instagram line come only with scripts off, on a failure or after 4 seconds (D19). A seat link opens at the form, with no other page first.
- *Seat count:* for two minutes the page shows the smaller of two numbers: the live count, or the count it showed before minus your own seats. Kept in the tab, so Home agrees. This lives with both 60-second caches and costs no database read.
- *Leaves:* the undated list from the loading view. Home stays inside D39.5.

**4. Every night looks and reads like itself.** Events and Home, 390 and 1440. Who: look and words, then build.
- *Wrong:* on Events 1440 the crown is on all five open days and leads four of them, although each of those four has something rarer. On Sunday and Thursday the paper cuts off the book. Commander and Draft have a plain line, but only under Today; Pauper, Standard, Premodern, Tabletop, Deck Building and Learn to Play have none.
- *Fixed, pictures:* the big crown is only for days with nothing but Commander, and for cEDH. Otherwise the night's own drawing fills the card: pack, book, coin. A second pack night takes the second pack drawing. The small crown under the date stays, because Visit points to it. No new drawings.
- *Fixed, words:* in the Events list every kind of night has one plain line the first time it appears in the week, from the rules in Ways to play. Learn to Play is marked as the one for people who have never played. The store's own note, where there is one, stays as typed.
- *Leaves:* the words "Add to calendar", up to 12 times in one view. The icon stays, with its name for screen readers, as in the later weeks, and lines up on full nights too.

**5. Small faults, one batch.** Who: build, with words for (g) and (i).
(a) Home 390: "Get directions" beside "Hold a seat"; "Commander Open Play is on now" leaves that line, the card below says it. (b) The sun rests on prices at Singles 390: price cells are missing from its keep-off list. (c) Shop 320 with doubled text: art covers "Nauctis:", "Extra" and "Come In,"; no name may be covered. (d) "Ask us to hold one" shows the top of Shop first; open at the form. (e) 1440: recrop Volume Vortex so no lettering is cut ("March 19 (F"), show the whole trophy on Events; 390: remove the thin dark lines under Shop's cards. (f) Events, later weeks: write "Closed" beside a closed date. (g) Shop shelf: the prerelease date leaves; it stays on the set's page beside "Prerelease here? Ask at the counter." (h) Home stage: the old headline is gone before the new one comes; they overlap for about 0.3 s. (i) "Ask at the counter" at most twice on a page (Singles: five). (j) Delta Reign: "damage-counter dice" gets the publisher's number or becomes a note.

## 3. Keep: no fix may change these
1. The hand of day cards and its Mulligan deal (all five jurors), with tonight's line at the top of Home.
2. The giant 445 on Visit.
3. The cut-paper world: the cat asleep on closed days, the spilled long box on Sell.

## 4. Claims I checked and found wrong, or not quite right
- *The sun sits on the search field at 320 with doubled text (5):* not at rest. It moves away by itself. The covered price is true.
- *Show the next night for that game on a set page (3):* Pokemon, One Piece, Riftbound and Hololive have none in the next four weeks.
- *1 to 4 seconds at the top of Shop before the form (4):* true, but 0.7 s on my slowed phone and about 0.1 s on a fast line.
- *Jan 22 contradicts itself (2):* that is the publisher's prerelease date, not the store's. It does read like a promise, hence 5(g).

## 5. Set aside, and why
- *Stalled page loads (1, 2, 5):* one stall in 1,380 measured loads, while five browsers were running.
- *Vague message for the same email twice (5):* changed since this copy was made.
- *Next Saturday in the hand (1):* two taps today; seven days, seven cards is the idea. *Cards that travel between pages (3):* lovely, but it lifts pages that are strong already. Later.
- *"Draft FNM", "Pre-Modern", EDH or Commander (1):* the store types these names. *One treatment for all official art (3), sharper Star Trek box (3):* needs larger publisher files.
- *Reply text for want lists, a screen for new sets, a lost tap on Hours while loading (2):* managers' side, not what holds the score down. *Sun into the header (5):* 5(b) solves it.

## 6. Only the owner can give
- **Children:** from what age, does a parent stay, what does Learn to Play cost and how long is it, what can a Pokemon child do here? None of the six main pages says a word about it. Juror 4's 3 for words will hardly reach 4 without this, and one score under 4 fails the round.
- **Photos** of the room and tables on a full night (jurors 1, 2 and 4 miss them). Imagery may stop near 4 without them.
- Phone number; larger publisher pictures; whether prereleases run here; tables: power level, proxies, how pods form; one spelling for each night's name; who enters new sets; whether the store answers requests by email or Instagram.
