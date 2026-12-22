# Words for the public pages

Words for order 06. Read at commit `f774811` on Dec 22, 2026.

- ‹ › marks a value the page fills in. "Words now" is the piece of the old text to search for, not always the whole line.
- "Most letters" was measured in Chrome at 390 px wide with the site's own fonts: what fits in the lines that slot has room for. "Longest" is the longest real text, counted.
- The two tables for order 05d were measured at 320 px by the page designer (`.work/05d/report.md`).
- A line that is not here stays as it is.
- `(09)` means the part comes with order 09.
- The file paths are the design workshop. The same words also live in `src/` and `public/js/`; change both.

## Rulings these lines follow

- **Today or tonight:** from 5pm on it is tonight, before that today. An event goes by its own start time. A heading for the whole day goes by the clock.
- **Email:** the website sends none, so no line says we write, answer or check. Each such line has a second version near the end, for the day the owner says they do.
- **Holding:** the button is "Ask us to hold one". Nothing says held until a person has said so.
- **A seat** is different: the website counts it at once, so "Your seat is held" is true.
- **Hours not confirmed:** one sentence from `src/data/store.json` for Home, Events and Visit; the short forms are in the first table.
- **How the store pays** (D32): that the shop buys cards is known, how it pays is not. So no line says cash or credit, except the question on the sell form, which asks what the seller would rather have. The old words are second versions.
- **Free play** (D32): the store said it once, for one Sunday. Until the owner answers we say "Nothing is booked. Come in anyway.", which is true whenever the doors are open.

## Shared: day, hours, nights

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Today’s heading on card, list and hero | `design/site/js/cards.js, week.js` | Tonight | Today (until 5pm) / Tonight (from 5pm) | 15 in 1 line. Longest: 7 | 2pm is not tonight. One clock rule for the day: before 5pm Today, from 5pm Tonight. Tomorrow stays |
| One night in a sentence | `design/site/js/nights.js` | tonight at / today at | no change | not measured | Goes by the night’s own start, 5pm or later is tonight. Already right |
| More on a busy card | `design/site/js/cards.js` |  more tonight | +‹3› more today / +‹3› more tonight | 33 in 1 line. Longest: 16 | Same clock rule |
| Foot of a card with several seats | `design/site/js/cards.js` | Hold a seat for the others | More seats in the list | 36 in 1 line. Longest: 22 | It read as holding seats for other people, and the form now does exactly that |
| Hero, open and nothing booked | `design/site/js/nights.js` | Free play tonight | Open today / Open tonight | 60 in 2 lines. Longest: 13 | D32. Today or tonight by the clock |
| Line under it | `design/site/js/nights.js` | Nothing is booked, so the tables are yours until  | Nothing is booked. Come in anyway. / Nothing else is booked. Come in anyway. | 95 in 2 lines. Longest: 39 | D32. "Nothing else" when an event that day is over or cancelled. The closing time stands in the header |
| Card with no event, note | `design/site/js/cards.js` | Nothing is booked. Free play, so come in and use a table. | Nothing is booked. Come in anyway. | 88 in 3 lines. Longest: 34 | D32 |
| The same card, hidden name | `design/site/js/cards.js` | 'free play' | Pick up ‹Thursday›, nothing booked | not measured (screen readers) | D32 |
| Week list, open day with no event | `design/site/js/week.js` | Free play. Come in and use a table. | Nothing is booked. Come in anyway. | 88 in 2 lines. Longest: 34 | D32 |
| The same row, scripts off | `src/pages/index.astro` | Free play | Nothing is booked. Come in anyway. | 88 in 2 lines. Longest: 34 | D32 |
| After closing | `public/js/hours.js, public/js/nights.js` | Closed for tonight | Closed for today (until 5pm) / Closed for tonight | 66 in 2 lines. Longest: 19 | A day typed as noon to 3pm is over before the night starts |
| Name of the first part of Home (screen readers) | `design/site/index.html` | Tonight and this week | Today and this week | not measured | Same rule |
| Open line in the header, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Holiday hours: check first | 47 in 1 line. Longest: 26 | Shorter. The sentence with the link stands on the page |
| Row of the hours table, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Not confirmed | 17 in 1 line. Longest: 13 | It stood there five times. Shut days still say Closed |
| Day line in list and card, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Hours not confirmed | 29 in 1 line. Longest: 19 | Same |
| Hero, today not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Check today’s hours first | 67 in 2 lines. Longest: 26 | Says what to do |
| Line under it | `public/js/nights.js` | (only the night) | They are not confirmed. Planned: ‹Draft tonight at 6›. | 90 in 2 lines. Longest: 77 | "Planned" promises nothing. With no night, the first sentence alone |
| Closed day, next day not confirmed | `public/js/nights.js` | (Holiday hours: check our Instagram.) | ‹Wednesday›’s hours are not confirmed. Check first. | 75 in 3 lines. Longest: 49 | Names the day |
| A night on such a date | `design/site/js/nights.js` | (Hold a seat / Just come in) | Check first | 11 in 1 line. Longest: 11 | D30 |
| Who teaches (Home, Events, Visit) | `design/site/js/nights.js` | Magic Academy teaches Magic on  | Learn ‹Magic› on ‹Sunday, Dec 27› at ‹4pm›. | 146 in 3 lines. Longest: 78 | Filled from the next Learn to Play night that is on, so a cancelled one cannot make it false. Uses the night’s game: a Pokemon lesson no longer says Magic Academy. On the day itself: Learn Magic today at 4pm. For game "Other": Learn to play on ... |
| The same, none planned | `design/site/js/nights.js` | Tell us at the counter and we will show you how. | Say so at the counter. Everybody started somewhere. | 136 in 3 lines. Longest: 82 | Nobody promised a lesson at any hour |
| The same, scripts off | `design/site/index.html` | Ask at the counter and we will show you how. | Say so at the counter. Everybody started somewhere. | 155 in 3 lines | Same. Also in events/index.html |
| Ways to play, foot of a card | `design/site/js/cards.js` | Every day we are open | ‹5› of the next 7 days | 36 in 1 line. Longest: 20 | Counted from nights that are on (D31.6) |
| Ways to play, three times | `design/site/js/nights.js` | .join(' and ') | ‹Wed 7pm›, ‹Fri 7pm› and ‹Sat 6pm› | 28 in 1 line. Longest: 28 | "A and B and C" |
| Sale line | `design/site/js/week.js` | until  | ‹10% off sleeves.› Until ‹Jan 2›. | 140 in 3 lines | Orders 05e and 09. A full stop is added when the store typed none |

## Shared: holding

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Button on every set (stage, shelves, cards, set page) | `design/site/index.html` | Hold one for me | Ask us to hold one | 28 in 1 line. Longest: 18 | Nothing is held until a person does it. Hidden end: ", ‹Star Trek›" |
| The same on a card in the hand | `design/site/js/cards.js` | Hold one for me | Ask us to hold one | 33 in 1 line. Longest: 18 | Same |
| The same on a shelf | `design/site/shop/index.html` | Hold one for me | Ask us to hold one | 18 in 1 line. Longest: 18 | Same |
| Button on one box | `design/site/shop/mtg-star-trek/index.html` | Hold this one for me | Ask us to hold this one | 33 in 1 line. Longest: 23 | Same |
| Heading of the form, a set chosen | `design/site/js/shop.js` |  for me | Ask us to hold ‹Star Trek› | 96 in 5 lines. Longest: 59 | Longest: Delta Reign’s Build & Battle Box, 60 letters |
| Button of the form, a set chosen | `design/site/shop/index.html` | Send my list | Ask us to hold it | 32 in 1 line. Longest: 17 | The button says what is sent |
| Set link not known | `design/site/shop/index.html` | We could not tell which one you wanted held. | no change | not measured | Good |
| Sent, heading | `design/site/js/shop.js` | We have your list | Not held yet | 34 in 2 lines. Longest: 12 | Ruling in the order |
| Sent, first line | `design/site/js/shop.js` | We write to you at  | The store has your request for ‹Star Trek›. | 153 in 4 lines. Longest: 76 | The website does this much by itself |
| Sent, lines 2 and 3 | `design/site/js/shop.js` | Want to know today? Ask at the counter. | It is yours once somebody at the store says so. / Message us on Instagram before you make a trip, or ask at the counter. | 85 in 3 lines at 320, each. Longest: 70 | What happens next. Asking at the counter is the trip itself, so Instagram comes first (D32). Two lines, so both fit at 320 |
| Sent, button | `design/site/shop/index.html` | Write another list | Ask for another | 35 in 1 line. Longest: 15 | Only after a hold; after a list it stays |
| Date on a shelf, not out | `design/site/js/shop.js` | In store  | Out ‹Jan 29›, prerelease from ‹Jan 22› | 44 in 2 lines. Longest: 33 | "In store" promises a box on the shelf. We only know the release date |
| Card of a set, not out | `design/site/js/cards.js` | In store  | Out ‹Jan 29›. ‹line› | 100 in 3 lines. Longest: 53 | Same. "Out now" stays |
| Set page, date | `design/site/js/product.js` | in store. Prerelease  | Out ‹Feb 5› + prerelease from ‹Jan 29› | not measured | Large: Out Feb 5. Small: prerelease from Jan 29. Matches "Out now, since Nov 13" |
| Set page, under the summary (only before the prerelease) | `design/site/js/product.js` | (new) | Prerelease here? Ask at the counter. | 94 in 2 lines. Longest: 36 | We know the publisher’s dates, not whether the shop runs one |

## Shared: forms

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Help under Your email, seat form | `design/site/events/index.html` | We use it if the night changes. | So the store can reach you. The website sends no email. | 101 in 2 lines. Longest: 55 | One line on all four forms: why we ask, and what not to wait for |
| The same, want list | `design/site/shop/index.html` | We write to you here if we have it. | So the store can reach you. The website sends no email. | 101 in 2 lines. Longest: 55 | Same |
| The same, sell list | `design/site/sell/index.html` | We answer here about your list. | So the store can reach you. The website sends no email. | 101 in 2 lines. Longest: 55 | Same |
| The same, message | `design/site/visit/index.html` | We answer here. | So the store can reach you. The website sends no email. | 101 in 2 lines. Longest: 55 | Same |
| Refused by the server (403), heading | `design/site/js/forms.js` | (new) | That was not accepted | 74 in 2 lines. Longest: 21 | Order 09 wants its own words for 403 |
| Refused by the server (403), text | `design/site/js/forms.js` | (new) | What you typed is still here. Copy it, reload the page and send it again, or ask at the counter. | 290 in 6 lines. Longest: 96 | Reloading empties the form, so it says to copy first |
| By the button and in each sent panel, preview only | `(09)` | (new) | Demo: this stays in your browser. The store does not get it. | 104 in 2 lines. Longest: 60 | Ruling in the order. The banner uses the same words |

## Home

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Note under the list | `design/site/index.html` | No fee listed? Ask at the counter. New Year’s hours are not confirmed, so check our | No fee listed? Ask at the counter. EDH and Commander are the same game. | 186 in 4 lines. Longest: 71 | One line says it. The hours sentence comes from store.json, above the list |
| Hidden names of set links and cards | `design/site/js/stage.js` |  about  | More about ‹Star Trek› | not measured | A screen reader said "More about Star Trek has landed". Use the set’s name, not the headline. Also in "Pick up ..." and after the hold button |
| Stage line, Star Trek | `src/data/releases.json` | Magic's new set, with Commander decks. | Magic meets Star Trek, with Commander decks. | 72 in 2 lines. Longest: 44 | "New" stops being true on Feb 5 |
| Stage line, Delta Reign | `src/data/releases.json` | The new Pokemon set, in store. | A Mega Evolution set of over 135 cards. | 86 in 2 lines. Longest: 39 | Nobody has typed in any stock. Count: product-contents.md |
| Stage line, Legacy | `src/data/releases.json` | The 2027 opener, with Pre-Rift events. | Riftbound’s first set of 2027, 239 cards. | 83 in 2 lines. Longest: 41 | It read as events in our shop. Count: product-contents.md |
| Stage line, Volume Vortex | `src/data/releases.json` | BIG3 on the packaging. | BIG3 on the pack: Subaru, Noel and Lamy. | 81 in 2 lines. Longest: 40 | Names fans know. Source: src/lib/product.js, publisher page |
| Stage line, Nauctis | `src/data/releases.json` | A Magic set with Commander decks. | A Magic set with four Commander decks. | 79 in 2 lines. Longest: 38 | Source: refresh-2026-12-21.md |
| Description | `design/site/index.html` | Game nights Wednesday to Sunday, new sets, and cash or credit for your cards. 445 York Road, Warminster. | Game nights Wednesday to Sunday, new sets, and a counter that buys cards. 445 York Road, Warminster. | 155 for a description. This: 100 | D32 |
| Sell, heading | `design/site/index.html` | Your cards for cash or credit | Sell us your cards | 26 in 2 lines. Longest: 18 | D32 |
| Sell, first text | `design/site/index.html` | We go through it with you at the counter, and you pick cash or store credit. | Bring singles, a binder or the whole closet. We go through it with you at the counter. | 179 in 4 lines. Longest: 86 | D32 |
| Sell, second text | `design/site/index.html` | Rates are set at the counter. A list saves time. | Ask at the counter what we pay. A list saves time. | 184 in 4 lines. Longest: 50 | D32 |

## Events

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Count of a week | `design/site/js/events.js` |  nights | ‹14› events / 1 event | 32 in 1 line. Longest: 9 | 14 nights do not fit in one week. Count only the events that are on, not the cancelled ones |
| Note under the list | `design/site/events/index.html` | No fee listed? Ask at the counter. Commander is four players with 100-card decks. | No fee listed? Ask at the counter. EDH and Commander are the same game: four players, 100-card decks. | 187 in 4 lines. Longest: 101 | The one line that says it |
| Championships, first line | `design/site/js/events.js` |  at our own tables. Register ahead on TopDeck. | ‹Six› dates at our own tables. cEDH is Commander, played to win. Register ahead on TopDeck. | 170 in 4 lines. Longest: 89 | Says what cEDH is. Count only the dates that are still on |
| Note under the name of an event (09) | `(09)` | (new) | ‹the store’s own note, as typed› | not measured. Up to 500 letters, so it wraps | D32: in full, also when the event is cancelled; only on Events, not on Home or the cards. No label of ours before it |

## Events, the seat form (final, after order 05d)

All rows of this form are here; the email help is under "Shared: forms". Every line is a paragraph of its own in the sent panel.

| Slot | File | Words now | New words | Most letters at 320 | Why |
|---|---|---|---|---|---|
| Question | `design/site/events/index.html` | How many seats? | no change | 35 in 1 line. Longest: 15 | Good |
| More than there are | `design/site/js/events.js` | , or join the waitlist for all  | ‹2› seats left. Choose ‹2›, or join the waitlist for all ‹3›. / 1 seat left. Choose 1, or join the waitlist for both. | 74 in 2 lines. Longest: 55 | "both" for two people. The rest stays |
| Button | `design/site/js/events.js` | Hold my seat / Hold my seats / Join the waitlist | no change | 24 in 1 line. Longest: 17 | Good |
| Help under Anything we should know? | `design/site/events/index.html` | First time here, or coming with friends. | First time here? Say so. | 78 in 2 lines (as on Sell). Longest: 24 | Friends are counted above now |
| Refused, one text for every cause | `design/site/events/index.html` | We could not hold that seat. The night may have changed, or that email may be on its list already. What you typed is still here. | We could not hold that seat. The night may have changed, or that email may be on its list already. What you typed is still here: try once more, or ask at the counter. | not measured. Longest: 166; 5 lines at 390 | Adds what to do. Still tells nobody whether an address is on the list |
| Sent, heading | `design/site/js/events.js` | Your seat is held / Your seats are held | Your seat is held / Your ‹3› seats are held | 27 in 2 lines. Longest: 21 | The website does hold them: the count goes down at once |
| Sent, line 1 | `design/site/js/events.js` | 2 seats: Draft, Saturday, Dec 26 at 6pm. | no change | 85 in 3 lines. Longest today: 53 | Good |
| Sent, line 2 | `design/site/js/events.js` |  at the counter.  | ‹$20› at the counter. Give your name when you come in. / ‹$20› each, at the counter. Give your name when you come in. / no fee: Give your name when you come in. | 85 in 3 lines. Longest: 58 | Two seats at $20 are not $20 |
| Sent, line 3 | `design/site/js/events.js` | (new) | No email follows, so note the date. | 85 in 3 lines. Longest: 35 | Stops people waiting for one |
| Waitlist, heading | `design/site/js/events.js` | You are on the waitlist | no change | 27 in 2 lines. Longest: 23 | Good |
| Waitlist, line 1 | `design/site/js/events.js` | 3 seats: Draft, Saturday, Dec 26 at 6pm. | no change | 85 in 3 lines. Longest today: 53 | Good |
| Waitlist, line 2 | `design/site/js/events.js` |  we write to you, in the order people signed up. | The store moves people up by hand. No email goes out. | 85 in 3 lines. Longest: 53 | D32: no promise to write, for one seat or for three |
| Waitlist, line 3 | `design/site/js/events.js` | (new) | Message us on Instagram before you come, or ask at the counter. | 85 in 3 lines. Longest: 63 | D32. "Look here again" would mislead: the page shows a full night, never your own place in line |
| Sent, link | `design/site/events/index.html` | Plans changed? Write to us | no change | 29 in 1 line. Longest: 26 | Good, for a seat and for the waitlist |
| Sent, button | `design/site/events/index.html` | Hold another seat | Hold a seat on another night | 29 in 1 line. Longest: 28 | The same email is refused twice on one night |

## Shop, singles and sets

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Shop, description | `design/site/shop/index.html` | New Magic, Pokemon, One Piece, Riftbound and Hololive sets at Mulligan Games in Warminster. We hold one for you at the counter. | New Magic, Pokemon, One Piece, Riftbound and Hololive sets at Mulligan Games in Warminster. Ask us to hold one, and pay at the counter. | 155 for a description. This: 135 | No promise to hold |
| At the counter now, line below | `design/site/shop/index.html` | Boxes, sleeves and dice come and go. Ask at the counter what is on the shelf today. | Things come and go. Ask at the counter what is on the shelf today. | 200 in 4 lines. Longest: 66 | No source says the shop sells sleeves and dice |
| Group for other items | `design/site/js/shop.js` | Sleeves, dice and the rest | Everything else | 63 in 2 lines. Longest: 15 | Same. True for whatever a manager types in |
| Nothing typed in, text | `design/site/js/shop.js` | Nothing is written up here yet. Come and look, or send us your list below and we will check. | Nothing is written up here yet. Come and look, or write down below what you are after. | 173 in 4 lines. Longest: 86 | No promise to check |
| Want list, first lines | `design/site/shop/index.html` | A set, a box or one card. We look for it and write back if we have it. Nothing is paid online. | A set, a box or one card. Write it down and it is on the store’s own list. Nothing is paid online. | 199 in 4 lines. Longest: 98 | What the website does by itself |
| Want list sent, first line | `design/site/js/shop.js` |  lines. We write to you at  | ‹2 lines›, with ‹sam@example.com›. | 71 in 4 lines. Longest: 56 | Shows a typing mistake in the address. One line: "1 line, with ..." |
| Want list sent, second line | `design/site/js/shop.js` | Want to know today? Ask at the counter. | Nobody has checked the shelf yet. Want to know today? Ask at the counter. | 147 in 4 lines. Longest: 73 | Says where things stand |
| Picture credits | `design/site/shop/index.html` | Product pictures: Wizards of the Coast. Star Trek is a trademark of CBS Studios / Paramount.; The Pokemon Company International; Riot Games; COVER Corp. / Bushiroad; Bandai / ONE PIECE CARD GAME. | Product pictures: Wizards of the Coast, The Pokemon Company International, Riot Games, COVER Corp. / Bushiroad, Bandai / ONE PIECE CARD GAME. Star Trek is a trademark of CBS Studios / Paramount. | not measured | ".;" in the middle. Same owners, same words |
| Singles, description | `design/site/shop/singles/index.html` | or tell us which card you want and we look for it. | Search singles listed at Mulligan Games in Warminster, or put the card you are after on your want list. | 155 for a description. This: 103 | No promise to look |
| Singles, no match | `design/site/js/singles.js` | It may be here and not typed in yet. Ask at the counter, or have us look for it. | It may be here and not typed in yet. Ask at the counter, or put it on your want list. | 194 in 4 lines. Longest: 85 | Same, and it names the button |
| A set, link to its nights | `design/site/shop/hololive-diva-fever/index.html` | Hololive nights | Look for ‹Hololive› nights | 44 in 1 line. Longest: 25 | There are no Hololive nights on the calendar today, and the link said there were |
| A set, above the boxes | `design/site/shop/mtg-star-trek/index.html` | Pick the box you want. We tell you at the counter whether it is on the shelf. | Open one to see what is in it. Ask at the counter which ones we have. | 139 in 3 lines. Longest: 69 | No promise, and it says what the rows do |

## Sell

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Description | `design/site/sell/index.html` | List them here or bring the box, and pick cash or store credit. | Sell Magic, Pokemon and other cards at Mulligan Games, 445 York Road, Warminster. List them here or bring the box, and ask what we pay. | 155 for a description. This: 135 | D32 |
| First lines | `design/site/sell/index.html` | We buy cards for cash or store credit. | Singles, a binder, or the box nobody has opened since school. We buy cards. Ask at the counter what we pay. | 224 in 5 lines. Longest: 107 | D32 |
| Step two | `design/site/sell/index.html` | We look at the cards with you at the counter and make an offer. | We look at the cards with you at the counter and tell you what we can offer. | 191 in 4 lines. Longest: 86 | An offer for every card is a promise |
| Step three | `design/site/sell/index.html` | Pick. Cash or store credit. If you would rather keep them, take them home. | **Decide.** Sell them to us, or take them home again. | 177 in 4 lines. Longest: 49 | D32 |
| Question on the form | `design/site/sell/index.html` | Cash or credit? | What would you rather have? | 27 in 1 line. Longest: 27, exactly full | D32: the seller’s wish. The answers Cash and Store credit stay, and so does the mistake "Pick cash or store credit." |
| Help under it | `design/site/sell/index.html` | (empty) | Your wish, not a promise. Ask at the counter what we pay. | 102 in 2 lines. Longest: 57 | D32. It must stay when the mistake shows, so it needs its own line |
| Link under the form | `design/site/sell/index.html` | What credit buys | See the shop | 42 in 1 line. Longest: 12 | D32. Same link |

## Visit

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Commander | `design/site/visit/index.html` | There is a Commander table every day we are open. | Look for the crown on this week’s cards. EDH is the same game. | 114 in 4 lines. Longest: 62 | False the day one night is cancelled. The crown is on the Events cards at every width |
| Never played, scripts off | `design/site/visit/index.html` | Magic Academy teaches Magic on Sundays at 4. | Say so at the counter. Everybody started somewhere. | 109 in 4 lines. Longest: 68 | With scripts on: the "Who teaches" line |
| Help under Your message | `design/site/visit/index.html` | (empty) | Giving up a seat? Say which night. | 104 in 2 lines. Longest: 34 | The seat panel sends people here |
| Sent, first line | `design/site/js/visit.js` | We answer you at  | It is on the store’s list, with ‹sam@example.com›. | 105 in 4 lines. Longest: 73 | Heading "We have your message" stays, and so does "In a hurry? ..." |

## The other new slots (order 05d)

| Slot | File | Words now | New words | Most letters at 320 | Why |
|---|---|---|---|---|---|
| Sell, label of the box | `design/site/sell/index.html` | Your cards, one on each line | no change | 35 in 1 line. Longest: 28 | Good |
| Sell, example | `design/site/sell/index.html` | Like this: 4 Brainstorm, light play | no change | 78 in 2 lines. Longest: 35 | Good |
| Sell, empty | `design/site/sell/index.html` | Write at least one card. Got too many to list? Bring the box. | no change | 78 in 2 lines. Longest: 61 | Good |
| Sell, too much | `design/site/sell/index.html` | Up to 50 lines, with 100 letters on a line. | no change | 78 in 2 lines. Longest: 43 | Good |
| Sell, wear guide, heading | `design/site/sell/index.html` | How worn is it? | no change | 16 in 1 line, 24 on a phone. Longest: 15 | Good |
| Sell, wear guide, first sentence | `design/site/sell/index.html` | Add the wear if you know it. We check every card with you anyway. | Add the wear if you know it. We look at the cards with you anyway. | 104 in 3 lines. Longest: 66 | "Every card" is a lot of cards in a closet |
| Sell sent, line 1 | `design/site/js/sell.js` | , for  | ‹50 lines›. You would rather have ‹store credit›. / 1 line. You would rather have ‹cash›. | 85 in 3 lines. Longest: 45 | D32: the seller’s wish, not what the store pays |
| Sell sent, lines 2 and 3 | `design/site/js/sell.js` | Bring them in when we are open and we go through them together. If we have a question first, we write to you at  | Bring them in when we are open and we go through them together. / Nothing is sold until you say so. | 85 in 3 lines, each. Longest: 63 | Drops the promise to write |
| Holiday line, Home, Events and Visit | `design/site/index.html` | Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel. | no change | 117 in 3 lines. Longest: 84 | From `src/data/store.json` |
| Closed date, title on the card and in the hero | `design/site/js/nights.js` | Closed / Closed today | no change | 34 in 2 lines. Longest: 12 | Good: the card already shows the day. "Mondays we rest" stays for the usual closed days |
| Visit, card on a closed date | `design/site/js/visit.js` | Closed today. | no change | 42 in 2 lines. Longest: 13 | Good. "We rest today" stays on Mondays and Tuesdays |
| Visit, a coming date | `design/site/js/visit.js` | Thu, Jan 7: noon to 5pm / Thu, Jan 7: closed | no change | 36 in 1 line. Longest: 28 | Good. Typed by the store |
| Visit, name of that list (read aloud) | `design/site/visit/index.html` | Coming dates with other hours | no change | no limit | Good |
| Singles, button | `design/site/shop/singles/index.html` | Put it on my want list | no change | 22 in 1 line. Longest: 22, exactly full | Good |
| Singles, none listed, heading | `design/site/js/singles.js` | No singles are listed yet. | no change | 38 in 2 lines. Longest: 26 | Good |
| Singles, none listed, sentence | `design/site/js/singles.js` | Tell us the card you want. | no change | 61 in 2 lines. Longest: 26 | Good, and no promise to look |

## Page not found (404)

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Sell card, top and big word | `design/site/js/404.js` | Cash or / credit | Sell us / cards | not measured. Longest: 7 and 5, was 7 and 6 | D32. The rest of the card stays |

## Hours not confirmed, the one sentence

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Home (above the list), Events, Visit | `src/data/store.json` (notice) | Home: New Year’s hours are not confirmed, so check our Instagram before you travel. | Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel. | not measured. Longest: 84 | Visit already says it. One text, one place to change it. It shows only on dates in the notice |

## Privacy

File: `design/site/privacy/index.html`. Everything else on the page stays. Sources: `migrations/0001_init.sql` and `src/worker.js`; seats from order 08c. Running text and a table that wraps, so no line limit.

| Slot | Words now | New words | Why |
|---|---|---|---|
| First lines | Only what you type into a form, and the day you sent it. It goes on the store’s own list, for the people who run the store. | What you type into a form, and the day and time you sent it. It goes on the store’s own list, for the people who run the store. The website sends no email. | No "Only": the store adds notes of its own. The time is stored too. 155 letters |
| Holding a seat, what | your name, your email, the night, and anything you add about players. | your name, your email, the night, how many seats, and anything you add. | Seats are new; the note is about more than players |
| Holding a seat, why | the seat is yours, and we can write if the night changes. | the seat is yours, and the store can reach you. | No promise to write |
| Want list, name | Want list | Want list, or asking us to hold one | It is the same form |
| Want list, why | we can look for it, and write if we have it. | the store knows what you are after, and can reach you. | Same |
| Selling cards, what | your name, your email, the cards, cash or credit, and your note. | your name, your email, the cards, what you would rather have for them, and your note. | D32 |
| Selling cards, why | we can go through the list with you. | we can go through the list with you at the counter. | Says where |
| Writing to us, why | we can answer. | the store can read it, and can reach you. | Same |
| Spam check; Sun and moon | (both) | no change | True: the address is used for the check and the limit of 5 a minute (`wrangler.jsonc`), and no table has a column for it |
| New part under the table: **Our own notes** | (new) | We also note what we did with it: done, on the waitlist, or put aside until a day. At the counter we may write down your name and how many seats you want. | Stored, and no visitor types it (order 11). 154 letters |
| New part before Spam check: **Where it runs** | (new) | This site and its lists run at Cloudflare. It sees your internet address and the pages you open. | Order 11. The link to Cloudflare’s policy stays under Spam check. 96 letters |
| New part after Spam check: **Searching** | (new) | Words you search for can stand in the address of the page. We do not save them. | Order 11. 79 letters |
| New part after Searching: **Ads and tracking** | (new) | No ads and no tracking code. Cloudflare counts visits for the store. | Order 11. It says nothing about cookies, on purpose. 68 letters |
| Preview only, above everything: **This is a demo** | (new) | What you type stays in this browser, your name and email too, until you reset the demo or clear site data. The store does not get it. The rest of this page is about the finished site. | Order 11. 183 letters |
| How long we keep it | (nothing) | Waits for the owner, see the end | Today nothing is deleted by itself |

## Set pages: title, description, summary

File: `src/lib/product.js` (`COPY`). The heading stays, and so does "Contents not announced yet". Titles hold 60 letters, descriptions 155; all fit. No line says we have a set, only when it came out, so none goes stale on release day. Facts: `src/data/product-contents.json` and `src/data/releases.json`; the four Nauctis decks: `docs/research/refresh-2026-12-21.md`.

| Set | Title | Description | Letters | Summary |
|---|---|---|---|---|
| `mtg-star-trek` | Star Trek Magic set \| Mulligan Games | Star Trek for Magic, released Nov 13, 2026. See what is in each box, then ask us to hold one at Mulligan Games in Warminster. | 36 / 125 | Sixty years of crews, adversaries and starships come to Magic, with new cards and mechanics. |
| `pokemon-delta-reign` | Mega Evolution: Delta Reign \| Mulligan Games | Mega Evolution: Delta Reign for Pokemon, released Nov 6, 2026. See what is in each box, then ask us to hold one. Mulligan Games, Warminster. | 44 / 140 | A Mega Evolution set of over 135 cards, with Pokemon ex and Trainer cards. |
| `one-piece-st37-38` | One Piece starter decks ST-37, ST-38 \| Mulligan Games | Two One Piece starter decks, released Dec 18, 2026. See what is in each, then ask us to hold one at Mulligan Games in Warminster. | 53 / 129 | ST-37 is a Red/Blue deck of fast, repeated attacks. ST-38 is a Blue/Black Baroque Works deck that cycles your hand. |
| `riftbound-legacy` | Riftbound: Legacy \| Mulligan Games | Riftbound: Legacy, release date Jan 29, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster. | 34 / 127 | Riftbound’s first set of 2027 has 239 cards, 93 of them Showcase. |
| `hololive-volume-vortex` | Hololive: Volume Vortex \| Mulligan Games | Hololive: Volume Vortex, release date Mar 19, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster. | 40 / 133 | BIG3 on the pack: Oozora Subaru, Shirogane Noel and Yukihana Lamy. New color variations, and cards for decks you already have. |
| `mtg-nauctis` | Nauctis: The Sunken Realm \| Mulligan Games | Nauctis: The Sunken Realm for Magic, release date Feb 5, 2027. See what is in each box, then ask us to hold one at Mulligan Games in Warminster. | 42 / 144 | A Magic set with four Commander decks. |
| `hololive-bouncer-bound` | Hololive: Bouncer Bound \| Mulligan Games | Hololive: Bouncer Bound, release date Jan 29, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster. | 40 / 133 | A Hololive booster set with 24 holomem in it. |
| `hololive-diva-fever` | Hololive: Diva Fever \| Mulligan Games | Hololive: Diva Fever, released Nov 20, 2026. Ask us to hold one at Mulligan Games in Warminster, and pay at the counter. | 37 / 120 | A Hololive booster set. |
| `one-piece-eb06` | One Piece EB-06: East Blue \| Mulligan Games | One Piece Extra Booster EB-06: East Blue, release date Jan 29, 2027. Ask us to hold one at Mulligan Games in Warminster. | 43 / 120 | An extra booster set with 67+1 card types. |
| `one-piece-op19` | One Piece OP-19: Come In, World \| Mulligan Games | One Piece booster set OP-19: Come In, World, release date Mar 5, 2027. Ask us to hold one at Mulligan Games in Warminster. | 48 / 122 | A booster set with 126+1 card types. |

Why: the old descriptions said "hold one" as if it were done, and "out now at Mulligan Games", which nobody has checked. "Cards are tournament legal 7 days after release" goes from the One Piece summary: useful for one week in December. The plain text for a set with no row here stays; it promises nothing.

## Lines that state a fact, and where it comes from

| Fact on the page | Source | How sure |
|---|---|---|
| 445 York Road, Warminster, PA 18974 | `src/data/store.json` | Confirmed there; the Wizards page says 455 |
| Open Wednesday to Sunday, and every hour shown | `src/data/store.json` | Likely: a directory, not the store |
| Hours from Dec 24 to Jan 1 are not confirmed | `src/data/store.json` (notice) | Ours, true |
| Weekly nights, times, fees, seats | `src/data/events.json`, from the Wizards locator | Likely |
| Six dates at our own tables, TopDeck | `src/data/events.json` | Likely; no start time for the four cEDH dates |
| Commander: four players, 100-card decks, one legendary creature in charge; EDH is the same game; cEDH is Commander played to win | Rules of the format, not a store fact | Sure |
| Draft, Standard, Pauper, Premodern (1995 to 2003) in Ways to play | Rules of the format, not a store fact | Sure |
| Avalon Hill board games at an open table | `src/data/events.json`, Wednesday 5pm | Likely |
| Nothing is paid online | `CONTEXT.md` and the forms: the site takes no payment | Sure |
| We buy cards | `CONTEXT.md`, "buying cards" | Sure |
| Cash or store credit, only as what the seller would rather have | No source that the store pays either; `docs/research/mulligan-games.md` lists it as a question | **Ask the owner**. No page says the store pays it |
| Nothing is booked. Come in anyway. | `src/data/events.json` for the day, `src/data/store.json` for the hours | True whenever the doors are open. "Free play" stood once, on a flyer for one Sunday (`docs/research/instagram.md`) |
| Release and prerelease dates, card counts, box contents | `src/data/releases.json`, `src/data/product-contents.json` | Each row there says how sure |
| ST-37 and ST-38, 51 cards each | `src/data/product-contents.json` | Confirmed. Starter decks, never packs |
| "Stop in and stay for a game." | The store's own words, `docs/research/` | Sure |

## Second versions, for the day the owner says they do answer

Use a row only when the owner has said yes to that form. Add a time only if the owner names one.

| Slot | Now (above) | Second version |
|---|---|---|
| Your email, seat | So the store can reach you. The website sends no email. | We write to you here if the night changes. |
| Your email, want list | the same | We write to you here if we have it. |
| Your email, sell | the same | We write to you here if we have a question. |
| Your email, message | the same | We answer here. |
| Seat sent, third line | No email follows, so note the date. | We write to ‹sam@example.com› if the night changes. |
| Waitlist sent, lines 2 and 3 | The store moves people up by hand. No email goes out. / Message us on Instagram before you come, or ask at the counter. | If a seat opens we write to ‹sam@example.com›, in the order people signed up. / If ‹3› seats open we write to ‹sam@example.com›, in the order people signed up. (no line 3) |
| Hold sent, lines 2 and 3 | It is yours once somebody at the store says so. / Message us on Instagram before you make a trip, or ask at the counter. | We write to ‹sam@example.com› when it is put aside. (no line 3) |
| Want list sent, second line | Nobody has checked the shelf yet. Want to know today? Ask at the counter. | We write to you if we have it. Want to know today? Ask at the counter. |
| Sell sent, one more line | (nothing) | If we have a question first, we write to ‹sam@example.com›. |
| Message sent, first line | It is on the store’s list, with ‹sam@example.com›. | We answer at ‹sam@example.com›. |
| Privacy, the reasons | ... the store can reach you. | seat: and we can write if the night changes. want list: and we can write if we have it. message: we can answer. |

## Second versions, for the day the owner says how they pay

Only if the owner says both, cash and store credit. If it is one of the two, name that one and take the question off the form.

| Slot | Second version |
|---|---|
| Home, description | Game nights Wednesday to Sunday, new sets, and cash or credit for your cards. 445 York Road, Warminster. |
| Home, heading | Your cards for cash or credit |
| Home, texts | Bring singles, a binder or the whole closet. We go through it with you at the counter, and you pick cash or store credit. / Ask at the counter what we pay. A list saves time. |
| Sell, description | Sell Magic, Pokemon and other cards at Mulligan Games, 445 York Road, Warminster. List them here or bring the box, and pick cash or store credit. |
| Sell, first lines | Singles, a binder, or the box nobody has opened since school. We buy cards for cash or store credit. |
| Sell, step three | **Pick.** Cash or store credit. If you would rather keep them, take them home. |
| Sell, question and help | Cash or credit? / (no help) |
| Sell, link | What credit buys |
| Sell sent, first line | ‹12 lines›, for ‹cash›. |
| 404 card | Cash or / credit |
| Privacy | your name, your email, the cards, cash or credit, and your note. |

## Second versions, for the day the owner says tables are free on any open day

| Slot | Second version |
|---|---|
| Hero, and the line under it | Free play today / Free play tonight. Nothing is booked, so the tables are yours until ‹10pm›. |
| Card note, and its hidden name | Nothing is booked. Free play, so come in and use a table. / Pick up ‹Thursday›, free play |
| Week list, also with scripts off | Free play. Come in and use a table. |

## For the coder

- The refused-seat text says "may" for every cause, so it does not say an address is on the list. Someone who sees free seats and is refused can still guess. Words cannot fix that.
- Every ‹email› and ‹card› goes in as text, never as HTML.

## Waiting for the owner

| Sentence | It could say | The question |
|---|---|---|
| Your email, all four forms, and the sent panels | The second versions | Do you answer people who use the website? Which forms, and how fast? |
| Ask us to hold one; Not held yet | We hold it until ‹day› | Do you hold things? Which ones, and for how long? |
| Hours not confirmed | The real hours | What are your hours from Dec 24 to Jan 1? |
| Every hour on the site | The same, without a doubt | Are Wed-Thu 2-10pm, Fri-Sat 2pm-midnight and Sun 1-10pm right? And is it 445, not 455? |
| Ask at the counter what we pay. | The second versions; and that credit gets you more, if so | Do you pay cash, store credit or both, and is credit worth more? |
| Nothing is booked. Come in anyway. | The second versions, or with a fee | Are tables free on any open day? |
| Message us on Instagram | The same, without a doubt | Does somebody read the Instagram messages, and how fast? |
| Never played? | Free, about ‹an hour›, from age ‹8› | What does Learn to Play cost, how long is it, and from what age? |
| Hold a seat / Just come in | Fewer or more nights with seats | Which nights should take sign-ups? |
| Prerelease here? Ask at the counter. | Prerelease here on ‹Jan 29› | Which prereleases do you run? |
| Privacy: how long | We delete it after ‹30 days› | How long do you want to keep entries, and how should people ask to be taken off? |
| Visit: getting here | One line on parking, one on children | Where do people park, and can children come alone? |
| Phone and email | (nothing today) | Which ones may we publish? |
