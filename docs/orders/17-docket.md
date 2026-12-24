# 17. The jury's docket, first round

Seven jurors looked at the public preview on 2026-12-23 as the owner sees it: a large monitor, a phone, as a first visitor, as a manager, as the owner. Two people checked their seventy points, one judge wrote these orders (D47). R1, R2, R3, R6 and R11 share style sheets; R12 comes last.

## R1. Links on the raised card work with a mouse, and everything pressed answers at once

Start after the hover team has committed, and tell them about this fault first: any card that tilts or pops up can get it.
1. On the raised card in Home's hand, 'Hold a seat', 'More seats in the list', the set's name and 'Ask us to hold one' are dead for a mouse. The card tilts in 3D and the drawing, or the outer card, comes to lie in front of the text. Fix the cause: the text and its links stay in front while the card tilts, or only the drawing and the shine tilt. Check every card that got the new pop-up for the same fault.
2. The three words above the hand: move the line on press, not 1.4 seconds later. Deal without a shuffle for the words; Mulligan keeps one shuffle, not two. A new press during a deal ends it and goes to the last choice.
3. One shared rule for quiet links and small buttons (Hold a seat, Ask us to hold one, More, All events, Register on TopDeck, calendar button, Pause, sun, foot links, seat numbers, Cash and Store credit): thicker line or tint on hover and keyboard focus, a short press-down on press, about 0.15 seconds. With reduced motion only colour or line changes. Home has no bytes left: take the second shuffle out and remove hover rules this one replaces. No limit in test/budget.test.mjs rises.

**Why:** The most visible 'Hold a seat' on the site does nothing on a computer: 8 of 8 real clicks failed at four sizes. The owner will press it first. Once the cards pop up, silent links beside them will feel dead too.

**Done when**

- [ ] At 1366x625, 1440x730, 1920x950 and 2560x1290: move a real pointer onto 'Hold a seat' on today's card, wait 400 ms, press. The seat form opens. Same result for 'More seats in the list' with its own target.
- [ ] In New and next in the hand, the set's name and 'Ask us to hold one' open their pages the same way at 1440x730 and 1920x950.
- [ ] While the pointer rests on such a link, the cursor is a hand and elementFromPoint returns the link or a child of it.
- [ ] The line under the three words moves within 100 ms of the press, and the new hand stands still within 1 second for the words.
- [ ] Pressing a second word during a deal ends with that word's hand, without a second full deal.
- [ ] A before and after comparison of computed style on hover shows a change for: Hold a seat, All events, Ask us to hold one on Shop, Register on TopDeck, calendar button, Pause, foot Instagram, Cash, seat number 2.
- [ ] A tap on the same links at 390x664 still works.
- [ ] npm test is green and no limit in test/budget.test.mjs was raised.

## R2. In 'New and next' no card covers a face or cuts a word

Our card stands at one fixed spot in front of every publisher picture. Give each set its own crop and its own card place in the few per-set rules that already exist, so every face and every word in the picture is whole, or wholly out of sight. Hololive: the text names Subaru, Noel and Lamy, so all three faces must be free. Pokemon: the logo of the online game 'Pokemon Trading Card Game LIVE' must not be visible at all, and 'Mega Evolution Delta Reign' in the picture is whole or gone; the box already says it. Do not solve it by enlarging a small part of the file until it blurs: make the window narrower, or let card and box cover the logos completely. Generate no picture parts. Also in this section: (a) the tabs all name the set: Starter decks, Diva Fever, Star Trek, Delta Reign, Legacy, Volume Vortex. The headline keeps 'Game: Set' (D42.5 stands). (b) The heading 'New and next' gets the same size as 'This week'. (c) After somebody chooses a set, the button says Play and not Pause. Bytes: these are changed values and words, not new parts; replace the per-set rules instead of adding to them. The hat on Star Trek belongs to the art team, not here.

**Why:** It is the largest official art on the site. Today the middle singer's whole face is hidden, 'Delta Reign' is cut, and the shop advertises an app it does not sell. It is the owner's complaint about covered text, but inside a picture. D43.4 accepted a half-covered face at 390 only.

**Done when**

- [ ] Pictures of all six sets at 390x664, 1366x625, 1440x730, 1920x950 and 2560x1290 exist, and in none does our card or box cut through a word or a face.
- [ ] Hololive: three whole faces are visible at 1366, 1440, 1920 and 2560.
- [ ] Pokemon: the word LIVE is nowhere in view at any of the five sizes.
- [ ] No publisher picture looks blurred at 2560x1290 compared with the live site today.
- [ ] The six tabs read Starter decks, Diva Fever, Star Trek, Delta Reign, Legacy, Volume Vortex and fit without cut words at 360 and 390.
- [ ] 'New and next' and 'This week' have the same computed font size at 1440 and 1920.
- [ ] After pressing a tab the button reads Play and the set does not change for 20 seconds; pressing Play starts the turning again.
- [ ] No limit in test/budget.test.mjs was raised.

## R3. Home's first screen: Mulligan whole, directions beside their sentence, a new set in sight

Rework the left half of the first screen as one column on one left edge.
1. From 1366 wide up the slogan stands on two lines, 'Stop in and stay / for a game.'
2. 'Get directions' follows the sentence about tonight at a fixed gap of about 2rem, or stands in the row with 'Just come in.', never at the far end of the column.
3. The Mulligan button is whole on the screen.
4. Put the newest set that is out, with its real box, into the empty strip between slogan and today's card from 1440 wide up: one small card with the box, 'Out now', the set's name, and a link to its page. Take set and picture from the data the stage already uses, in the small file (star-trek-bundle-400.webp, 22 KB); do not type the set in by hand. It must not cover text or crowd the hand; the hand stays the first thing one sees. At 1366x625 leave it out if there is no room.
5. On phones, today in 'This week' becomes one line like the other days, linking to today on Events. The card above already lists today in full, and this brings New and next up by about 500 px. This changes D42.3 for phones only. Bytes: no limit rises. If the new card does not fit, today becomes one line at every width and the code for full rows leaves Home. That trade is worth it: new sets high on Home is the owner's oldest open wish. List in the report what went out.

**Why:** On five usual window sizes, 1920 among them, the site's own best idea is cut by the window's edge, while the strongest coloured button floats alone in the middle. The owner asked on 2026-11-20 for new releases at the top of the screen; today the first product picture starts 1,461 to 2,088 px down.

**Done when**

- [ ] At 1366x625, 1440x730, 1536x730, 1707x820, 1920x950 and 2560x1290 the lower edge of the Mulligan button is at least 16 px above the window's edge, with 'Commander Open Play' and with 'Avalon Hill Tabletop Open Play' in the sentence.
- [ ] At the same sizes the slogan has two lines.
- [ ] 'Get directions' is at most 48 px away from the text it belongs to, in both cases.
- [ ] At 1440x730, 1536x730, 1707x820, 1920x950 and 2560x1290 the first screen shows a product box with 'Out now' and the set's name without a click, and pressing it opens that set's page.
- [ ] The new card overlaps no text, no button and no card of the hand at those sizes, in dark and light.
- [ ] At 390x664 'New and next' starts at 1,640 px or higher (today 2,088), and today's four events appear in full only once.
- [ ] Nothing scrolls sideways at 360, 390, 820, 1366, 1920 or 2560.
- [ ] No limit in test/budget.test.mjs was raised, and the report says what was removed.

## R4. The site sends people to the right night at the right time

All four faults sit in the sentences built in nights.js.
1. While a night without a fee and without sign-up is running, it comes first in the large line: 'Commander Open Play is on now.', then 'Just come in.' and the next start in the small line.
2. A night with a fee or sign-up, or a lesson, that has begun gets no invitation: say 'started at 7pm', and the large line moves to the next thing one can still join; if there is none, to the plain sentence that the shop is open.
3. A free table that began more than four hours ago is not greyed out as over while the shop is open: 'Started at 2pm' in full ink. Do not write how late one may join; the shop has not said it. Put that question in docs/questions.md.
4. Ways to play: leave championships out of the weekday line, so Pauper no longer says 'Sat noon'. When nights in the next seven days are unconfirmed, give no count: 'Every open day. Check first this week.' Other kinds get 'Check first' too when their next date is unconfirmed. D33.3 stands: unconfirmed days are never counted as sure. The card's last line links to Events with that game chosen.
5. 'Never played?': the date of the lesson is a link to /events/#day-YYYY-MM-DD on Home, Events and Visit, with the date from the data. On Visit it replaces 'See Magic nights'. Home's bytes: pay with the removed count code; no limit rises.

**Why:** The largest fact on the page sends people away until 5 while a game is on, invites them at 9:30pm to a draft that began at 6, and tells Pauper players to come on Saturday at noon when the door is locked. The one line written for newcomers leads nowhere.

**Done when**

- [ ] Clock at Wed 3pm: the large line on Home names Commander Open Play as on now, and Avalon Hill at 5 stands in the small line.
- [ ] Clock at Wed 9:30pm, Sat 9:30pm and Sun 7:30pm: the words 'Come in and join' appear nowhere for Pauper Night, Draft or Learn to Play.
- [ ] Clock at Wed 6:30pm: Commander Open Play on Home and Events is in full ink with 'Started at 2pm'.
- [ ] Ways to play: no card says 'Sat noon', and no card says '1 of the next 7 days' with today's data.
- [ ] Ways to play: a card whose next date is unconfirmed says 'Check first'.
- [ ] The last line on the Commander card opens Events with Commander chosen.
- [ ] On Home, Events and Visit the lesson's date is a link that lands with Sunday, Jan 3 in view, also when pressed on Events itself.
- [ ] Tests in test/nights.test.mjs cover each case above with a fixed clock, and npm test is green without a raised limit.

## R5. Events: the filter shows what was asked for, the crown is never missing, and one press leads back to this week

1. With a filter on, each open card lists the matching nights first, in full ink, with that game's small sign first in the row; only the rest is counted in '+n more'.
2. Without a filter, a day card shows the signs of all its games. Today the fourth sign is in the page but hidden, so Wednesday has no crown, although Visit tells Commander players to look for it. If a width truly cannot hold them, the crown stays.
3. From the second week on, a plain link 'Back to this week' stands beside the deck and deals this week in one press. The words on the big slab stay as ruled in D42.11. Keep the turning of the cards without that game: it is one of the best things on the page.

**Why:** Someone picks Commander and reads Pauper Night and Standard Showdown. It looks like a broken filter, and following the site's own advice makes a Commander player stay home on Wednesday. Looking at next week leaves no way back except three more deals.

**Done when**

- [ ] For each of the seven filters, in this week and next week, at 390x664, 1440x730 and 1920x950: every card that lies face up names at least one night of that game.
- [ ] With Commander chosen, Wed 23 names 'Commander Open Play' and shows the crown as first sign.
- [ ] With Academy chosen and next week dealt, Sun Jan 3 names the lesson.
- [ ] Without a filter, Wed 23 and Wed 30 show a crown at 360, 390, 820, 1440 and 1920.
- [ ] On weeks two, three and four 'Back to this week' is visible and one press shows Dec 23 to 29; on week one it is absent.
- [ ] No sign and no text on a card is cut or covered at those sizes.
- [ ] A test checks the first point for every filter, and npm test is green.

## R6. Large screens: small text grows with the page and rows hold together

1. One rule in the shared stylesheet: the root size stays as it is up to 1920 wide, then grows evenly to 20px at 2560 and stops. Write it relative to the browser's own setting, so people who chose larger text keep it. The page's container queries count in rem and follow the root size, so check every breakpoint between 1920 and 2560.
2. Lists: in the Events rows, price, 'Hold a seat' and the calendar button follow directly after the words at a fixed distance; do the same for the times on Visit and the counts under 'What is inside' on set pages. Use the space won on Events for larger day names or that night's existing drawing, not for a new hole.
3. Home's hours list starts with today, as Visit's does.
4. Shop: 'Magic' stands at the top of its shelf, level with the cards, so it is readable on the first screen; the other four game names grow with the width too; the Star Trek caption lines up with its card. Shelf dates get weight 400, because Protest Strike has one weight and the browser fakes the bold, and at least 22px from 1440 up.
5. The root size also puts Shop's heading back on two lines; still, the shelf must not touch its letters at any width. Cost on Home: one rule and a changed order of days.

**Why:** The owner looked on a large monitor today. Headings double there while body text, menu and buttons stay at 16 to 22px, so the texts read like fine print under posters. On Events at 2560 a night's name and its price are up to 1,346px apart. This comes next after what he already said.

**Done when**

- [ ] At 2560x1290 body text on Events, Visit, Sell and in the foot is at least 22px and the menu at least 27px; at 1920x950 and below all sizes are as before.
- [ ] At 1920 and 2560, on Events, Visit and one set page, the gap between the end of the longest line in the name column and the price, time or count beside it is at most 300px.
- [ ] No empty field wider than 600px opens beside the Events list at 1920 or 2560.
- [ ] On Home and on Visit the first row of the hours is today, on a Wednesday and on a Saturday clock.
- [ ] On Shop at 1536x730, 1707x820, 1920x950 and 2560x1290 the whole word 'Magic' is visible without scrolling.
- [ ] On Shop at 2300, 2400 and 2560 wide no letter of 'Open something good.' is cut.
- [ ] The left edge of the caption 'Star Trek' and of its card differ by at most 4px at 1920 and 2560.
- [ ] No date on a shelf has a computed weight above 400.
- [ ] At 2560x1290 Home's first screen still holds the whole Mulligan button, and no page scrolls sideways at 1920, 2240 or 2560.

## R7. From a set to 'hold one': date and button in the first view, a form that knows what you chose

Set page.
1. On phones, 'Out now' or 'Out Feb 5' and 'Ask us to hold one' stand in the first view: directly under the name with the card after them, or beside a smaller card as on Shop's shelves.
2. On large screens the button stands under the text on the left on every set page, not alone in the middle.
3. The neighbour set gets a line above its card that says what it is ('Next from Magic') and is at most half as wide as the set's own card. The neighbour itself stays (D41.7). Hold page.
4. When a set or box was chosen: 'Ask us to hold' as heading with the product's name in a smaller second line; on phones the picture is a thumbnail beside it. Then only 'Which one?' (still starting at 'Not sure yet', D43.3), name, email and the button. The list box and the game are out of sight behind a line 'Add something else'; what is sent to the store stays the same.
5. If the photo shows another box than the chosen one, show the drawn card without the photo.
6. On Shop, pressing 'Ask us to hold one' on a shelf adds a step to the browser's history, so Back returns to that shelf. Drawings are the art team's work; this order moves and sizes only.

**Why:** One comes to a set page to learn whether it is out and to ask for one. On a phone neither is in the first view, although D37.6 rules exactly that. The form then shows the same product again, with a sentence that sounds typed by a machine. On a large screen the first picture beside 'Star Trek' is a fish tank with another date.

**Done when**

- [ ] At 390x664 and 360x640, on all ten set pages, date line and hold button are fully inside the first view.
- [ ] At 1440x730, 1920x950 and 2560x1290 the hold button's left edge is the left edge of the text above it on all ten pages.
- [ ] On Star Trek at 1536x730, 1920x950 and 2560x1290 a line above the neighbour card says it is another set, that line is in the first view, and the card is at most half as wide as Star Trek's.
- [ ] At /shop/?hold=mtg-star-trek the first field is fully visible in the first view at 390x664, and the send button's lower edge is at 1,000 px or higher.
- [ ] The text 'Hold one: Magic, Star Trek, not sure which one' is not visible on the page, and the managers' inbox still receives set and box.
- [ ] At 1366x625, 1440x730 and 1536x730 heading and product name of ?hold=mtg-star-trek&box=trk-collector-booster-box are not cut by the window.
- [ ] That page shows no photo with the word BUNDLE.
- [ ] Back after 'Ask us to hold one' on a shelf returns to Shop within 100 px of the place where it was pressed.

## R8. Managers: a day's hours in one tap, and nobody closes the shop by accident

1. In 'Close or change a date' nothing is chosen in advance. Three choices: 'Usual hours' with the times, 'Other hours', 'Closed'. The save button says what it does ('Close Thursday, Dec 24'), and after saving the line has Undo. The question for days with sign-ups (D35) stays.
2. On the Hours tab each unconfirmed date is a row of its own with these three choices; 'Usual hours' confirms with one tap. The day headings marked 'Hours not confirmed' in the Coming list lead to that row.
3. Today says how many dates need hours and links there.
4. After confirming usual hours, say the hours once ('Open 2pm to midnight, confirmed'). The link 'Use usual hours' now puts such a date back to not confirmed: name it for what it does.
5. The orange button follows the tab: 'Add an event', 'Add a weekly night', 'Change a date'; the small line for the same job goes.
6. On phones an opened night adds a step to the history, so Back closes it at the same row. 'Leave without saving?' stays.

**Why:** Seven dates over Christmas need an answer now, and each costs several taps and a calendar. Worse, a date plus Save closes the shop and cancels three nights on the website, because 'Closed' is already chosen. These are the pages the owner wants to show the managers.

**Done when**

- [ ] Opening 'Close or change a date' and choosing Dec 24 leaves all three choices empty, and saving without a choice asks for one.
- [ ] Confirming all seven dates with their usual hours takes seven taps on the Hours tab, without the date box.
- [ ] With Dec 24 closed, the button read 'Close Thursday, Dec 24', and Undo brings back EDH Open Play, Deck Building and Pre-Modern Weekly on the public Events page.
- [ ] Today shows a line with the number 7 that leads to the rows; when all are confirmed the line is gone.
- [ ] After confirming, the hours stand once in the line and the public Events page no longer says 'Check first' for that day.
- [ ] On the Weekly tab at 390x664 the orange button opens the form for a weekly night.
- [ ] At 390x664 Back closes an opened night and shows the same row; with typed text it asks first.
- [ ] No button or field in these steps is covered by the bottom bar at 390x664 or 360x640, and npm test is green.

## R9. Managers: the item list says what is true, and forms and buttons are not hidden

1. In the item list the action is called 'Mark sold out'. 'Sold out' is only the tag on an item that is, and there the action is 'Back in stock', leading to the count. Price and count stay in the same columns in every row.
2. 'Add a single': order Name, Price and Quantity, Condition with Foil, then Game and Set. The panel has no scrollbar of its own beside the page's, no hint is cut by the save bar, and both save buttons stand side by side in it. A single saved without a condition is asked for one, with 'None' as the way out.
3. On phones the bottom bar covers nothing one needs next: the three Add buttons on Today stand in one flat row above tonight's list, and in the Inbox 'Put aside' comes into view when the date box opens.
4. In a want list each card says at once 'In Shop items: 2' or 'Not in Shop items', before 'Put aside until...'. Nothing counts down by itself (D43.2).
5. A sale taken off the website leaves 'Running now' at once for its own part 'Off the website', with a quiet title. The wording 'Take off the website' stays (D31.1).
6. The yellow demo bar runs the full window width.
7. 'See the website' opens the page that belongs to the managers' page: Events to Events, Shop to Singles, all others to Home.

**Why:** A manager opening the list for the first time reads 'Sold out' in red beside every item in stock. On a laptop Price and Foil are hidden below a bar, and on a phone the Add buttons and the button that finishes a job lie behind the bottom bar. That is the first minute of the owner's demo.

**Done when**

- [ ] In /admin/shop/ the words 'Sold out' appear only on the item that has a count of 0 (and in the Show menu); every other row says 'Mark sold out'.
- [ ] Price and count boxes have the same left edge in all rows at 1366, 1440 and 2560.
- [ ] At 1366x625 and 390x664 Name, Price, Quantity, Condition, Foil and both save buttons are visible in 'Add a single' without scrolling, also after '1 added'.
- [ ] At 1366x625 and 1440x730 there is only one vertical scrollbar in the window and no hint is cut.
- [ ] Saving a single with only a name asks for the condition; 'None' is accepted.
- [ ] At 390x664 and 360x640 all three Add buttons on Today are whole in the first view.
- [ ] At 390x664 and 360x640, after 'Put aside until...', the button 'Put aside' is whole and above the bar without scrolling by hand.
- [ ] The sample want 'fire lizard' says 'Not in Shop items' before anything is pressed.
- [ ] A sale taken off is not under 'Running now', also after a reload.
- [ ] The yellow bar's left edge is 0 and its right edge is the window's edge at 1920 and 2560 on all six pages.

## R10. Sell: a clean headline, one form instead of two, no lump in the paper

1. 'Bring the whole closet.': the tail of the g and the l below it are one black shape at every size. Give the heading enough line height, or break it so that no tall letter stands under the g. Then look at every other heading of two or more lines on the public pages for the same (g, p, y above b, d, h, k, l, t) and fix only those that touch.
2. The form: list, Cash and Store credit, 'Anything else?', name and email share one outer width. On wide screens 'Anything else?' stands on the left half and name and email on the right half, as the seat form on Events does; use that grid. 'How worn is it?' ends on the page's right margin.
3. Turn or move the green card and the crown card in the pile so that nothing cream touches the cream paper below. Move the cards only; the drawings themselves are the art team's work, so agree on the final art first.

**Why:** The largest word on the page looks like a printing fault at every size, on phones too. The form where the shop gets collections falls apart into three widths with an empty right half, and the paper edge has a lump. Cut paper only works when the cuts look meant.

**Done when**

- [ ] At 360, 390, 820, 1366, 1440, 1536, 1707, 1920 and 2560 there is clear ground colour between the g of 'Bring' and every letter below it.
- [ ] The report lists all public headings of two or more lines, and in none do letters of two lines touch at 390, 1440 and 1920.
- [ ] At 1440, 1920 and 2560 the list, the payment boxes and the pair 'Anything else?' with name and email have the same left and right outer edge (within 4px).
- [ ] At 1920 and 2560 no empty field wider than 400px stands beside the form fields between the list and the send button, apart from the gap to 'How worn is it?'.
- [ ] 'How worn is it?' ends on the page's right margin at 1920 and 2560 (within 4px).
- [ ] At 1366, 1440, 1536, 1920 and 2560 no cream shape in the pile touches the edge of the cream paper.
- [ ] At 390x664 the form is still one column and 'Start my list' is in the first view.
- [ ] Sending a list still works and arrives in the managers' inbox.

## R11. A foot that leads on, and a row of games at the top of Shop

1. One foot for all public pages that uses the full width: logo, '445 York Road, Warminster, PA 18974' with Get directions, today's hours from the same source as the header, the four pages Events, Shop, Sell and Visit in the headline letter, then the social links and Privacy with even gaps, then the legal line. Its top edge is cut paper like every other section, not a hairline.
2. Take out the loose link strips above it on Sell, Singles and the set pages; keep a sentence there only if it says something the foot does not.
3. On Shop, one row of words directly under the search field jumps to the shelves: Magic, Pokemon, One Piece, Riftbound, Hololive, At the counter. Use the row of game names from Singles, with the same look and two lines on phones. The sale line keeps its place (D42.8). No sticky menu and no menu that slides in: nobody asked for it, and the foot solves it. Header and foot stay the same bytes on every page. On Home the foot costs a few hundred bytes. It is worth it because it ends every page, but Home's limit does not rise: pay with the old foot's rules and the repeated 'Get directions' lines in Home's own address block if needed, and say what left.

**Why:** After nine phone screens of Home the page ends with five links that leave the site and none to the shop's own pages. People go to the foot for address and hours. On Shop a Hololive player swipes past everybody else's shelf for almost four screens, and the first price stands almost five screens down.

**Done when**

- [ ] On Home, Events, Shop, Singles, Sell, Visit, Privacy, a set page and the page not found, the foot shows the address, today's hours, the four page links, the social links and Privacy.
- [ ] The hours in the foot are the same as in the header on a Wednesday, a Monday and Dec 24.
- [ ] At 1440, 1920 and 2560 the right half of the foot is not empty, and its top edge is a cut edge.
- [ ] At 390x664 every foot link is at least 44px high, and the social links and Privacy have equal gaps.
- [ ] No loose link strip stands above the foot on Sell, Singles or a set page.
- [ ] On Shop at 390x664 and 360x640 the row of six words is whole in the first view with the search field, and each word lands with its shelf's name in view.
- [ ] No phone number, email or other invented fact was added.
- [ ] No limit in test/budget.test.mjs was raised.

## R12. Words that say what happens next

Change sentences only, after the orders for these pages are in.
1. Under each email field, one clear sentence instead of 'So the store can reach you. The website sends no email.': what the address is for, and that no automatic receipt comes.
2. After sending, the green box says in this order: the store has it, what it is not yet (held, sold), what to do if one hears nothing. No line may claim that the store writes or answers (DESIGN.md), and Instagram stays the named way (D32.5). Use the same pattern on all four forms.
3. 'Deals' on the blue buttons becomes 'Shows' ('Shows New and next', 'Shows Dec 30 to Jan 5', 'Shows the week after'): in a shop with a sale label beside it, deals are offers. The big words on the slab stay as ruled in D42.11.
4. On Events: 'No fee listed? Ask at the counter or write to us.', with 'write to us' as a link to the form on Visit.
5. Put these on the owner's question list if they are not there: who answers requests and within how many days; age, price and length of the beginners' lesson, whether cards are lent, whether a parent stays. Home gets no longer sentence than it has.

**Why:** People give name and email and are then told to write again on Instagram or drive there, so they ask why they filled in the form. Parents and people buying presents read 'Deals' as an offer.

**Done when**

- [ ] The sentence 'So the store can reach you. The website sends no email.' appears nowhere in the site.
- [ ] The four forms use the same sentence under the email field, apart from the word for the thing sent.
- [ ] After sending on Sell, Shop, Visit and Events, the box says that the store has it and what to do if one hears nothing.
- [ ] No sentence says that the store will write, call or answer, and none names a number of days.
- [ ] The word 'Deals' appears on no button.
- [ ] On Events the note about fees has a link that lands on the form on Visit.
- [ ] docs/questions.md holds the questions named in the order.
- [ ] No heading starts with 'The', no text on a button wraps badly at 360, and npm test is green without a raised limit.

## What the jury wants kept

- Home's fanned hand with today's card standing out of it, and Mulligan as a real button with a real deal: shorten it, never remove it.
- The week as seven cards on Events with deck and filters on one screen; the filter that turns cards without that game face down.
- Visit's '445 York Road' from edge to edge, and Sell's box tipping out its cards.
- Shop's full-width colour shelves with slanted edges, one colour per game, and the real product boxes in front of the cards.
- The seat form on Events in two columns, with the night already chosen: the model for the Sell form.
- The large headline letter with the calm text letter, short dry sentences, near-black ground, and purple only in the logo.
- Honest words: 'Check first', 'Not held yet', 'Hours not confirmed', 'Sample:', 'You pay at the counter'. Changed sentences keep that honesty.
- The header line that says on every page whether the shop is open and until when.
- Links to one day (/events/#day-...) that deal the right week and stop at the right day.
- The card that travels from Shop's shelf to the set page and back to the same spot.
- Big counts under 'What is inside' and the exact box arriving in the hold form.
- Singles: the whole row picks a card, the hand grows beside the list, and an empty search leads to the want list.
- Forms that name what is missing beside the field and keep what was typed; the visible frame around the keyboard focus.
- Managers: Undo after changes, price and count changed in the list, 'Leave without saving?', a question before a night with sign-ups is cancelled, and 'As the website shows it' while typing.
- Phone layouts at 390 and 360 without sideways scrolling, with large thumb areas and text of 16px or more.
- The visible Pause for the turning sets, and no motion switch for the whole site.
