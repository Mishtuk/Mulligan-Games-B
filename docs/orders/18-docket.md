# 18. The jury's docket, second round

Seven new jurors looked at the public preview on 2026-12-24, after the first docket (order 17) was built. They gave 51 points, one person checked each of them, one judge wrote these eight orders for 34 points and turned down 17 (D50). S1 to S5 share style sheets and tests; S6 comes after S2 and S3, S8 after S2 and S5; S7 stands alone.

## S1. A card that comes up in Home's fan never lies on words

Make room for the rise. When a mouse points at a card in the lower fan, that card must still come up clearly, but its highest point must stay below the last line of text on the large card above it. Lower the fan, or let the overlapping cards rise less (--rise on '.hand .card'), whichever keeps Mulligan and the lines beside it where they are. Do not shrink the large card or its text, and do not take the pop-up away. The same applies when another card is held up, and in the hands New and next and Ways to play. Then teach tools/covered.mjs to ask its question with a real mouse pointer resting on each card of the fan: on a Wednesday and a Saturday, for all three hands, once with the first and once with the last card held up. Home has 6 bytes left under its limit (test/budget.test.mjs), so take out as much as you add. The limit does not rise. Note the ruling in DECISIONS.md, because it narrows D45.2: a raised card may lie over its neighbour's edge, never over text.

**Why:** The owner's first complaint was pieces that cover text, his second wish was cards that pop up. Now the second causes the first, on the first screen of a large monitor, over '$20, 16 seats.' and 'More seats in the list'. I saw it live at 1920 and 2560, and in New and next at 2560 the raised card touches 'Ask us to hold one' too.

**Done when**

- [ ] At 1366x625, 1440x730, 1536x730, 1707x820, 1920x950 and 2560x1290, on Wednesday, January 13 and Saturday, January 16, 2027, a real mouse on the date of each fan card in each of the three hands covers no letter of the large card: yes or no.
- [ ] The same is true with the last card of the fan held up instead of the first.
- [ ] At 1920x950 every fan card except the one held up still rises at least 12 pixels under the mouse.
- [ ] At rest no text on Home's first screen is covered at the six sizes, and no date in the fan is hidden by its neighbour.
- [ ] On a phone (390x664) a tap on a fan card still raises it at once, a thumb still slides along the fan, and Mulligan is still whole on the screen as before.
- [ ] node tools/covered.mjs fails when the old rise is put back, and passes with the new one.
- [ ] npm test passes and the limits in test/budget.test.mjs are unchanged.

## S2. Card backs: no empty cream shape, no gaps in the frame, no hump on Sell

One rule for all card backs: the cream shape in the middle belongs to the logo. Where a back shows no logo, there is no shape, only orange and black rays inside the paper frame. (1) In the page: tie the shape to the logo, so that hiding the logo hides it too. Today '.back::before' in site.css draws it always, while home.css and events.css hide only the picture. (2) In the drawing: take the cream middle out of design/art/back.svg and build art.svg again with tools/art.mjs. This removes the cream hump where the pile on Sell meets the cream paper, and the empty hole on Home's loose card and on the worn cards. (3) The loose back in loose.css has no ground, and its drawing is a little too short for its frame, so the cards below show through a slit. Let the drawing fill the frame and give it a black ground. The logo and its shape stay on the pile, on the closed Tuesday on Events from tablet size up, on the back beside Hold a seat and on the page not found. Leave the yellow Closed tags as they are. test/week.test.mjs expects the cream middle in back.svg: change the test with the rule. This replaces the paper middle of D45.9 and D48 A1 for backs without a logo, so write that down in DECISIONS.md and DESIGN.md. Home and Events have almost no bytes left. This order should save some; no limit rises.

**Why:** When the logo was taken off so that no neighbour cuts it, its empty frame stayed. It is the brightest thing on Home's first screen every Wednesday and looks like a picture that did not load. On Sell the same shape melts into the paper as a hump about 200 pixels wide: colour on colour, the owner's own complaint. One cause, six findings.

**Done when**

- [ ] Home on Wednesday, January 13, 2027 at 390x664, 1536x730, 1920x950 and 2560x1290: the cards Mon 18 and Tue 19 in the fan show only rays, a frame and the date tag, with no cream shape.
- [ ] Events at 390x664, with Every night and with Pauper chosen: no face-down card shows an empty cream shape.
- [ ] Events at 1536x730 and 1920x950: the pile and Tue 19 still show the whole logo on its cream shape. So do the back beside Hold a seat and the page not found.
- [ ] Sell at 390, 1366, 1536, 1920 and 2560 wide: the upper edge of the cream paper is one clean cut line, and no cream area of a card runs into it.
- [ ] Sell and Home, Sell us your cards, at the same widths: no colour from below shows between the frame and the drawing of the loose card backs.
- [ ] With Home's fan dealt again by Mulligan and with Events' Next week, cards still turn over cleanly from back to face.
- [ ] npm test passes and the limits in test/budget.test.mjs are unchanged.

## S3. The big list fields look like fields, and Shop's form fills its half of the screen

(1) Give both list fields ('.ruled textarea' in shared.css) the white ground, the 2 pixel black edge on all four sides and the inner space that the message field on Visit has (visit.css, '.post textarea'), with the writing lines kept inside. One rule for all ruled fields. The text must still stand on the lines, also after scrolling inside the field. The red error edge and the focus edge stay as on the other fields. (2) Sell: say that a rough count is enough where the visitor starts. Small line under 'Your cards, one on each line': 'Like this: 4 Brainstorm, light play. Or: 1 binder, about 300 cards, mostly Magic.' Then take 'A big collection? Tell us roughly how many cards.' away from 'Anything else?' so it is not said twice, and take care that nothing still points to an empty help line. (3) Shop from 96rem up: make the form flatter, so that the left half is no longer a bare field beside a tall form. For example list on the left, game, name and email on the right inside the same sheet. If that is too narrow, set the heading above and let the sheet run across the page as on Sell. No new drawing and no new picture. The short form for 'Ask us to hold one', with the set's card beside it, keeps working as it is.

**Why:** Four of seven jurors named this independently. The largest field on two pages still has the colour of the paper behind it, almost word for word what the owner complained about, while the small fields beside it are white boxes. The empty half beside Shop's form was put off in the first round until the new art was there.

**Done when**

- [ ] At 390x664, 1366x625, 1920x950 and 2560x1290, light and dark: 'Your cards, one on each line' and 'Cards or sets, one on each line' have a white ground and a visible black edge on all four sides before anybody touches them.
- [ ] Eight typed lines stand on the ruled lines in both fields, also after scrolling inside the field.
- [ ] Sending either form empty still turns the list field's edge red, names what is missing and puts the cursor there.
- [ ] Sell shows both examples directly under the list field, and the sentence about a big collection stands nowhere else.
- [ ] Shop at 1536x730, 1920x950 and 2560x1290: between the last line of text on the left and the end of the form there are at most 300 pixels of empty ground.
- [ ] 'Ask us to hold one' on Shop still opens the short form with the set's name and card, 'Add' still shows the list field, and Back returns to the same shelf.
- [ ] Nothing scrolls sideways at 360 and 390 wide or with text at 150%.
- [ ] npm test passes and no weight limit rises.

## S4. Home says what is really on, and names every night of the week

Two places, one fault: a night that is there is not named. (1) tonight() in nights.js: when nothing is 'On now' and nothing is left to join, but nights that were not cancelled have started today, never say 'Nothing else is booked'. Say 'Open until midnight' (the day's real closing time) as the large line and 'Commander Open Play started at 2pm, Draft at 6pm.' as the small one. Do not claim that they are still running or that one can still join. 'Nothing is booked. Come in anyway.' stays for a day without a night. When two free tables are on at once, the large line stays as ruled in D47 R4 (the one that began last), and the small line adds the other: 'Commander Open Play is on too.' (2) dayLine() in week.js: take out the rule that cuts a row at 34 letters and counts the rest as '+2'. Name every kind of night with its time, in order of time, and let the row take a second line where it is narrow. This makes the script shorter and pays for (1). Leave the seven cards on Events as they are: they show the sign of every night and say '+2 more'. Home has 6 bytes left, so the sum must not grow. Change the tests that expect '+2'.

**Why:** On Saturday evening, the best hour of the shop, the first screen says 'Nothing else is booked' beside a card with two nights. And a Commander player reads the week and finds no Commander on Wednesday and Thursday, although it is on every open day.

**Done when**

- [ ] Home on Saturday, January 16, 2027 at 7pm and at 8:30pm: the words 'Nothing else is booked' do not appear. The line says until when the shop is open and names Commander Open Play and Draft with their start times.
- [ ] Home on Wednesday, January 13, 2027 at 5:30pm: both Avalon Hill Tabletop Open Play and Commander Open Play are named as on now beside the slogan.
- [ ] Home on an open day without any night still says 'Nothing is booked. Come in anyway.'
- [ ] A day on which every night is cancelled still says so and names no cancelled night as started.
- [ ] This week on Home in the week of January 13: Today and Thu 14 name every kind of night, Commander included, in order of time, and no row shows a plus sign with a number.
- [ ] At 360x640 and 390x664 at these three times, the large line, the small line, Get directions and the line 'Never played?' are all on the first screen without scrolling.
- [ ] At 320, 390 and 1366 wide no row of This week is cut or runs into its arrow.
- [ ] npm test passes and Home's limit is unchanged.

## S5. Events: the filter answers on a phone, Back leads back, and one line for parents and other games

(1) With a kind chosen in the filter, each day card shows only the sign of that kind, not the others behind it. With Every night all signs come back. On a phone the single sign may be larger if it fits. This replaces 'the chosen kind, then the crown, then the rest' of D48 R5 while a filter is on. No times and no names on the small cards: that ruling stands. (2) A press on a day card and on 'Hold a seat' in the list makes one step in the browser's history. Back then returns to the place the visitor pressed, with week and filter as they were, instead of leaving Events. Use what the browser does by itself with a history step on the same page before writing code for it. A link that comes from another page straight to a day must still lead back to that page with one Back. (3) Words: under the week, 'No fee listed? Ask at the counter or write to us.' becomes 'No fee listed, another game, or bringing a child? Ask at the counter or write to us.' with the same link. On Visit under 'Never played?' add: 'Bringing a child? Write to us first and tell us the age.' with a link to the form on that page. Promise nothing about age, price or length. Events has 127 bytes left, so save as much as you add.

**Why:** Commander is on every open day, so the most used filter changes nothing that can be seen on a phone and looks broken. Back is how people return after a jump on a phone, and Shop already does it right. Parents and Pokemon players find no word for them on Events, and this one line is true whatever the shop decides.

**Done when**

- [ ] Events at 390x664 and 1440x730 in the week of January 13, 2027: after a press on Commander every open day shows the crown alone; after Every night all signs are back.
- [ ] After a press on Pauper the days without Pauper still lie face down, as before.
- [ ] Events at 390x664 and 1440x730, reached from Home: press a day card, then Back. The page is still Events and stands at the cards. A second Back goes to Home.
- [ ] Press 'Hold a seat' in the list, then Back: the page stands at the same row, with the same filter and the same week, also when Next week had been dealt before.
- [ ] A day link on Home opens Events at that day, and one Back returns to Home.
- [ ] A press on 'Hold a seat' still opens the form with that night chosen.
- [ ] The new line stands under the week on Events, and the new sentence with its link stands under 'Never played?' on Visit. Both links open the message form.
- [ ] npm test passes and Events' limit is unchanged.

## S6. Four drawings that still look odd: torn pack, coins, worn cards, the figure on Riftbound Legacy

Run after S2 and S3, because they touch the same drawing and page. Follow DESIGN.md, 'Make or change a drawing': the largest silhouette alone must say what it is. Change only these. (1) s-pack: today a tall black bar without an end, read as a post or an arm. Make it a booster pack: shorter and wider, about one and a half cards wide, with the zigzag seams of the other pack drawing (s-pack-b), a foot that can be seen, a torn upper edge, and all three cards starting inside the opening. (2) s-coin: the stack ends in the middle of the green. Let stack and loose coin stand lower and larger on the ground with a flat dark green shadow, as the book has (s-book). In the tall Tonight card in the list on Events the lower third must no longer be plain green. (3) Worn cards: give the card behind the wear a dark edge in place of the cream frame (the rect in sell/index.astro and singles.astro), so that cream nicks and scratches can be seen on it, and make the five steps clearly different: near mint whole, light play two worn corners, medium play worn edges and scratches, heavy play worn all round with a corner that folds, damaged with a crease and a torn piece. The words beside them stay and must fit the picture. (4) s-rift: the figure must stand out from the hill as a person, with neck, bent arm, legs or cloak in one clear outline and a thin staff longer than the head, without the two loose cream strips. Keep the glowing rift. Corners under the date and the signs stay free in every crop. Do not touch the cat, the old player, the crown, the hourglass or the other drawings.

**Why:** The owner asked for all art to be checked because some of it was weirdly proportioned. The pack is the largest drawing on Home's first screen on a Saturday. The coins float on the card for tonight. The worn cards have a job, and white wear on a white frame on cream paper cannot do it.

**Done when**

- [ ] Somebody who has not read this order, shown s-pack alone at about 300 pixels, names it a pack of cards.
- [ ] Home on Saturday, January 16, 2027 at 1366x625, 1536x730 and 1920x950: both ends of the pack can be seen or it plainly stands on the paper, and all three cards come out of its opening.
- [ ] Events on Wednesday, January 13, 2027 at 390x664, 1536x730, 1920x950 and 2560x1290: the coins stand on the ground with a shadow, on the card and in the list beside Tonight.
- [ ] In the list on Events at 1920 and 2560, no more than a quarter of Tonight's card below the coins is plain green.
- [ ] Sell at 390, 1366 and 1920 wide: the five worn cards, shown without their names in mixed order, can be put in the right order by somebody who has not seen them.
- [ ] A picked single on Singles shows the same new wear, whole and not cut.
- [ ] Riftbound Legacy at 1920x950 and its card on Shop: the figure is recognisable as a person with a staff, and no loose strip hangs beside it.
- [ ] No sign, date or word is touched by the new drawings in any place where they are used, and no other drawing in art.svg has changed.
- [ ] npm test passes and no weight limit rises.

## S7. Managers: a warning before a wrong time, and no untrue lines in Inbox and Sales

(1) In the form for an event and for a weekly night, while somebody types: when the time lies outside the hours of that day, say so in the preview, before Save. For example 'The shop opens at 2pm on Saturdays. Is 7am right?' and for a day off 'Mondays are closed. The website will say open from 11pm for this night.' Use the usual week that the site already has, and for one date its own hours if it has any. It is a notice, not a lock: saving stays possible, because a noon championship is real. Where the form already warns that a night will show as Cancelled, that warning stays and there is no second one beside it. (2) Inbox: a card put aside of which none is left says 'The website may still list this. Find it in Shop items'. When Shop items has it with a count of 0, say 'Sold out on the website' instead. That 'Take one off' does not remember after a reload stays as ruled in D42.9; it needs the database and is on the hand-over list. (3) Sales: the website shows one sale at a time everywhere, not only on Home. A running sale that another one hides must not stand under 'Running now'. Put it under its own heading 'Waiting' with the line 'Not on the website until' and the date after the other one ends. If it ends no later than the other one, say that it will not be shown. Say the same in the form before Save, and also say when a new sale would hide one that is running. Correct docs/managers.md, which names Home only. The public side of sales does not change.

**Why:** AM instead of PM is the usual slip, and today it puts players before a locked door every Saturday and makes Visit say 'Saturday 7am to midnight', without a word to the manager. The other two lines tell the store something that is not true.

**Done when**

- [ ] Weekly night, Saturday, 7:00 AM: before Save the form names the opening time on Saturdays and asks whether 7am is right. At 7:00 PM the notice is gone.
- [ ] Weekly night, Monday, 11:00 PM: before Save the form says that Mondays are closed and what the website will say.
- [ ] An event on one date outside its hours shows the notice too. On a date with its own hours only one warning stands there.
- [ ] The night can still be saved with the notice showing, and an ordinary night inside the hours shows none.
- [ ] Inbox: put aside a request for a card with one left, take one off, load the page again. The line says that it is sold out on the website and not 'may still list this'.
- [ ] Sales with two that overlap: only the one the website shows stands under 'Running now'. The other stands under 'Waiting' with the right date or the word that it will not be shown.
- [ ] The sale form names the hidden sale before Save when the new one would hide it.
- [ ] All of it fits at 390x664 and 1366x625 without sideways scrolling, and Undo and 'Leave without saving?' work as before.
- [ ] npm test passes, with one test each for the time notice and for the hidden sale.

## S8. Clear distances: pile and closed card, closed line, seat form on phones, Star Trek at 2560

Run after S2 and S5, because they touch the same files. Four distances, nothing else. (1) Events from 60rem up: the pile for next week and the row of seven cards never touch. Leave at least 16 pixels between them at rest, by moving or slightly shrinking the pile. The green slab, the filter and the row stay where they are. (2) Events, list This week from 96rem up: in the line for two closed days the word stands directly behind its day, with one normal gap: 'Monday Jan 18 Closed' and beside it 'Tuesday Jan 19 Closed too', as one group from the left. (3) Events, Hold a seat below 60rem: at least 16 pixels between the text and the card in the corner, by a narrower text column or a slightly smaller card. (4) Star Trek above 1920 wide: the picture may not grow beyond 510 pixels (D42.2), so the card may not grow away from it. Keep the card at about the size it has at 1920, and let the boxes stand across its lower half as they do there. The other set pages do not change. Events has almost no bytes left, so save as much as you add.

**Why:** These are what is left of 'stacked pieces' and of odd proportions on large monitors: two equal card backs that touch, a word 570 pixels away from its day, a card that seems to push the words away on a phone, and a giant rocket with the product as an afterthought on the set the owner asked for by name.

**Done when**

- [ ] Events on Wednesday, January 13, 2027 at 1366x625, 1440x730, 1536x730, 1707x820, 1920x950 and 2560x1290: at rest at least 16 pixels lie between the pile and every card of the row.
- [ ] At the same sizes no text on the first screen is covered, and the seven cards have the same size as before.
- [ ] At 1920x950 and 2560x1290 the word 'Closed' starts at most 60 pixels behind its date, for Monday and for Tuesday.
- [ ] In a week in which only one closed day stands alone in the line, the line still says when the doors open again.
- [ ] Events at 360x640 and 390x664: at least 16 pixels between the card and every word beside it in Hold a seat, with no night chosen and with one chosen.
- [ ] Star Trek at 2560x1290: the boxes are at least 85% as wide as the card, whole on the first screen, and no wider than 510 pixels.
- [ ] Star Trek at 390, 1366, 1536 and 1920 wide, and Delta Reign and Starter Decks at every size, look as before.
- [ ] npm test passes and Events' limit is unchanged.

## Turned down

- Turned down in the first round and nothing is new: the staircase on Visit reads as deliberate and playful, the text is clear, and near-black ground is the owner's wish. Taste more than a fault.
- Real, but the place of the sale line on a phone is ruled in D42.8, and moving it down was rejected there. The date and the top of the first set card are in view at 390. Not worth reopening.
- The foot is long on a phone but tidy and at the very end. One foot everywhere was built in the first round, and hardly anybody will mind its height.
- Both appear only with text at 150%. Nothing is lost there, and D42.5 and D45.6 allow the sun button to lie on running text for a moment.
- Only at 360 wide on two evenings: the open line moves to its own row and the page starts 20 pixels lower. Nothing is cut or covered.
- Turned down in the first round: swiping the stage is a new way of using the page. The names above it work with a tap. The swipe to the right is the browser's own gesture.
- Every card comes up under the pointer because the owner asked for it. 'Pick a card' stands right beside the list to pick from, and days without a match lie face down. A small thing, not worth new behaviour.
- Few people press a closed day. The worst of it, that Back does not lead up again, is fixed by S5.
- Only after a reload; going back and forth keeps the hand. It belongs with the typed form text lost on a reload. Both need storage and a line on Privacy, so they go together or not at all.
- The log can be read and searched. Links on every line were weighed in the first round and are a convenience: nobody loses data by it.
- For a sale, 'Take off the website' stands right beside the new line. For a weekly night, taking off asks first on purpose, because it reaches every coming date and showing it again is not an exact way back.
- That the page emails nobody is ruled and said plainly. A mail with ready words is a new part nobody asked for, and its wording is for the store. Good for the hand-over list.
- The tab is for exceptions and says so in one true sentence. The usual hours stand on Visit, and a permanent change is not made in this tool.
- How soon the store answers and how long it holds are facts only the shop has. The order of the words before and after sending was ruled in D49 R12.
- True, the small print on the two enlarged boxes is broken. But larger publisher files are already awaited, the originals are missing here (D42.2), and showing the boxes smaller would make the fault that S8 repairs on Star Trek. Put these two boxes first on the list of pictures to get from the publishers.
- Placed on purpose so that no face is covered (D45.7, D48 R2), and three jurors praise exactly that. Fixed places would bring back a fault the owner did see.
