# Words for the public pages

File names here are from the old drawings, which order 13 deleted. They are in the git history.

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
| Today’s heading on card, list and hero | `js/cards.js, week.js` | Tonight | Today (until 5pm) / Tonight (from 5pm) | 15 in 1 line. Longest: 7 | 2pm is not tonight. One clock rule for the day: before 5pm Today, from 5pm Tonight. Tomorrow stays |
| One night in a sentence | `js/nights.js` | tonight at / today at | no change | not measured | Goes by the night’s own start, 5pm or later is tonight. Already right |
| More on a busy card | `js/cards.js` |  more tonight | +‹3› more today / +‹3› more tonight | 33 in 1 line. Longest: 16 | Same clock rule |
| Foot of a card with several seats | `js/cards.js` | Hold a seat for the others | More seats in the list | 36 in 1 line. Longest: 22 | It read as holding seats for other people, and the form now does exactly that |
| Hero, open and nothing booked | `js/nights.js` | Free play tonight | Open today / Open tonight | 60 in 2 lines. Longest: 13 | D32. Today or tonight by the clock |
| Line under it | `js/nights.js` | Nothing is booked, so the tables are yours until  | Nothing is booked. Come in anyway. / Nothing else is booked. Come in anyway. | 95 in 2 lines. Longest: 39 | D32. "Nothing else" when every event that day is cancelled |
| Hero, all of the day's nights have begun | `js/nights.js`, `tonight` | Open tonight. Nothing else is booked. Come in anyway. | Open until ‹midnight›. ‹Commander Open Play› started at ‹2pm›, ‹Draft› at ‹6pm›. | 3 lines. Longest: 122 | It names what is there and claims neither that it still runs nor that one can join. No closing time known: Open tonight |
| Card with no event, note | `js/cards.js` | Nothing is booked. Free play, so come in and use a table. | Nothing is booked. Come in anyway. | 88 in 3 lines. Longest: 34 | D32 |
| The same card, hidden name | `js/cards.js` | 'free play' | Pick up ‹Thursday›, nothing booked | not measured (screen readers) | D32 |
| Week list, open day with no event | `js/week.js` | Free play. Come in and use a table. | Nothing is booked. Come in anyway. | 88 in 2 lines. Longest: 34 | D32 |
| The same row, scripts off | `src/pages/index.astro` | Free play | Nothing is booked. Come in anyway. | 88 in 2 lines. Longest: 34 | D32 |
| After closing | `public/js/hours.js, public/js/nights.js` | Closed for tonight | Closed for today (until 5pm) / Closed for tonight | 66 in 2 lines. Longest: 19 | A day typed as noon to 3pm is over before the night starts |
| Name of the first part of Home (screen readers) | `index.html` | Tonight and this week | Today and this week | not measured | Same rule |
| Open line in the header, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Holiday hours: check first | 47 in 1 line. Longest: 26 | Shorter. The sentence with the link stands on the page |
| Row of the hours table, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Not confirmed | 17 in 1 line. Longest: 13 | It stood there five times. Shut days still say Closed |
| Day line in list and card, date not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Hours not confirmed | 29 in 1 line. Longest: 19 | Same |
| Hero, today not confirmed | `public/js/hours.js` | Holiday hours: check our Instagram | Check today’s hours first | 67 in 2 lines. Longest: 26 | Says what to do |
| Line under it | `public/js/nights.js` | (only the night) | They are not confirmed. Planned: ‹Draft tonight at 6›. | 90 in 2 lines. Longest: 77 | "Planned" promises nothing. With no night, the first sentence alone |
| Closed day, next day not confirmed | `public/js/nights.js` | (Holiday hours: check our Instagram.) | ‹Wednesday›’s hours are not confirmed. Check first. | 75 in 3 lines. Longest: 49 | Names the day |
| A night on such a date | `js/nights.js` | (Hold a seat / Just come in) | Check first | 11 in 1 line. Longest: 11 | D30 |
| Who teaches (Home, Events, Visit) | `js/nights.js` | Magic Academy teaches Magic on  | Learn ‹Magic› on ‹Sunday, Dec 27 at 4pm›. | 146 in 3 lines. Longest: 78 | Filled from the next Learn to Play night that is on, so a cancelled one cannot make it false. Uses the night’s game: a Pokemon lesson no longer says Magic Academy. On the day itself: Learn Magic today at 4pm. For game "Other": Learn to play on ... Day and hour are a link to that day on Events |
| The same, none planned | `js/nights.js` | Tell us at the counter and we will show you how. | Say so at the counter. Everybody started somewhere. | 136 in 3 lines. Longest: 82 | Nobody promised a lesson at any hour |
| The same, scripts off | `index.html` | Ask at the counter and we will show you how. | Say so at the counter. Everybody started somewhere. | 155 in 3 lines | Same. Also in events/index.html |
| Ways to play, foot of a card | `js/nights.js`, `wayFoot` | ‹5› of the next 7 days | Every open day. / Every open day. Check first this week. / ‹Fri 7pm and Sat 6pm›. Check first. | 2 lines at 390. Longest: 38 | A link to Events with that kind chosen. "Every open day" when each usual open day has one in the next four weeks; "Check first this week" with it when one of the next seven days has none (closed, cancelled) or is not confirmed. Any other kind: its days in the order of the week, "Check first" when the next date is not confirmed; no count, an unconfirmed day would be in it (D33.3). Championships are left out |
| A night that has begun | `js/nights.js`, `stateWord` | On now / Started earlier | On now / Started at ‹7pm› | 11 in 1 line. Longest: 18 | "On now" invites, so only a free table says it, for four hours |
| Hero, a free table is on | `js/nights.js`, `tonight` | ‹Commander Open Play› is on now. Come in and join. | ‹Commander Open Play› is on now. Just come in. ‹Avalon Hill Tabletop Open Play tonight at 5›. | 90 in 2 lines | Before anything that starts later. A second one that is on comes next: ‹Commander Open Play› is on too. A name over 34 letters goes last: On now: ‹name›. |
| Ways to play, three times | `js/nights.js` | .join(' and ') | ‹Wed 7pm›, ‹Fri 7pm› and ‹Sat 6pm› | 28 in 1 line. Longest: 28 | "A and B and C" |
| Sale line | `js/week.js` | until  | ‹10% off sleeves.› Until ‹Jan 2›. | 140 in 3 lines | Orders 05e and 09. A full stop is added when the store typed none |

## Shared: holding

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Button on every set (stage, shelves, cards, set page) | `index.html` | Hold one for me | Ask us to hold one | 28 in 1 line. Longest: 18 | Nothing is held until a person does it. Hidden end: ", ‹Star Trek›" |
| The same on a card in the hand | `js/cards.js` | Hold one for me | Ask us to hold one | 33 in 1 line. Longest: 18 | Same |
| The same on a shelf | `shop/index.html` | Hold one for me | Ask us to hold one | 18 in 1 line. Longest: 18 | Same |
| Button on one box | `shop/mtg-star-trek/index.html` | Hold this one for me | Ask us to hold this one | 33 in 1 line. Longest: 23 | Same |
| Heading of the form, a set chosen | `js/shop.js` |  for me | Ask us to hold ‹Star Trek› | 96 in 5 lines. Longest: 59 | Longest: Delta Reign’s Build & Battle Box, 60 letters. The name stands in a smaller second line |
| Button of the form, a set chosen | `shop/index.html` | Send my list | Ask us to hold it | 32 in 1 line. Longest: 17 | The button says what is sent |
| Set link not known | `shop/index.html` | We could not tell which one you wanted held. | no change | not measured | Good |
| Sent, heading | `js/shop.js` | We have your list | We have your request | 34 in 2 lines. Longest: 20 | R12: after every form the panel says, in this order, that the store has it, what it is not yet, and what to do when you hear nothing. "Not held yet" opens the second line |
| Sent, first line | `js/shop.js` | We write to you at  | ‹Star Trek and 2 cards›, with ‹sam@example.com›. | 153 in 4 lines | R12. The website does this much by itself, and a typing mistake in the address shows |
| Sent, lines 2 and 3 | `js/shop.js` | Want to know today? Ask at the counter. | Not held yet: it is yours once somebody at the store says so. / Heard nothing? Message us on Instagram before you make a trip, or ask at the counter. | 85 in 3 lines at 320, each. Longest: 85 | What happens next. Asking at the counter is the trip itself, so Instagram comes first (D32). Two lines, so both fit at 320 |
| Sent, button | `shop/index.html` | Write another list | Ask for another | 35 in 1 line. Longest: 15 | Only after a hold; after a list it stays |
| Date on a shelf, not out | `js/shop.js` | , prerelease from ‹Jan 22› | Out ‹Jan 29› | 44 in 2 lines. Longest: 10 | 15a: the prerelease date stands only on the set page, beside the question about it. "In store" promised a box on the shelf |
| Card of a set, not out | `js/cards.js` | In store  | Out ‹Jan 29›. ‹line› | 100 in 3 lines. Longest: 53 | Same. "Out now" stays |
| Set page, date | `js/product.js` | in store. Prerelease  | Out ‹Feb 5› + prerelease from ‹Jan 29› | not measured | Large: Out Feb 5. Small: prerelease from Jan 29. Matches "Out now, since Nov 13" |
| Set page, under the summary (only before the prerelease) | `js/product.js` | (new) | Prerelease here? Ask at the counter. | 94 in 2 lines. Longest: 36 | We know the publisher’s dates, not whether the shop runs one |

## Shared: forms

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Help under Your email, seat form | `events/index.html` | We use it if the night changes. | The store can reach you here about your seat, but no automatic receipt comes. | 101 in 2 lines. Longest: 80 | One sentence on all four forms, only the word for the thing sent differs (R12): what the address is for, and what not to wait for |
| The same, want list | `shop/index.html` | We write to you here if we have it. | The store can reach you here about your request, but no automatic receipt comes. | 101 in 2 lines. Longest: 80 | Same. "Request" fits a list and a set to hold |
| The same, sell list | `sell/index.html` | We answer here about your list. | The store can reach you here about your list, but no automatic receipt comes. | 101 in 2 lines. Longest: 80 | Same |
| The same, message | `visit/index.html` | We answer here. | The store can reach you here about your message, but no automatic receipt comes. | 101 in 2 lines. Longest: 80 | Same |
| Refused by the server (403), heading | `js/forms.js` | (new) | That was not accepted | 74 in 2 lines. Longest: 21 | Order 09 wants its own words for 403 |
| Refused by the server (403), text | `js/forms.js` | (new) | What you typed is still here. Copy it, reload the page and send it again, or ask at the counter. | 290 in 6 lines. Longest: 96 | Reloading empties the form, so it says to copy first |
| By the button and in each sent panel, preview only | `(09)` | (new) | Demo: this stays in your browser. The store does not get it. | 104 in 2 lines. Longest: 60 | Ruling in the order. The banner uses the same words |

## Home

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Note under the list | `index.html` | No fee listed? Ask at the counter. EDH and Commander are the same game. | EDH and Commander are the same game. | 186 in 4 lines. Longest: 36 | Home's lines name no fee any more, so they need no word about one. Events keeps it |
| Newest set beside the hand | `home.js` | (new) | Out now / ‹One Piece: two starter decks› | not measured. The name wraps | From 1440 wide. The name is `headline` in releases.json |
| Hidden names of set links and cards | `js/stage.js` |  about  | More about ‹Star Trek› | not measured | A screen reader said "More about Star Trek has landed". Use the set’s name, not the headline. Also in "Pick up ..." and after the hold button |
| Stage line, Star Trek | `src/data/releases.json` | Magic's new set, with Commander decks. | Magic meets Star Trek, with Commander decks. | 72 in 2 lines. Longest: 44 | "New" stops being true on Feb 5 |
| Stage line, Delta Reign | `src/data/releases.json` | The new Pokemon set, in store. | A Mega Evolution set of over 135 cards. | 86 in 2 lines. Longest: 39 | Nobody has typed in any stock. Count: product-contents.md |
| Stage line, Legacy | `src/data/releases.json` | The 2027 opener, with Pre-Rift events. | Riftbound’s first set of 2027, 239 cards. | 83 in 2 lines. Longest: 41 | It read as events in our shop. Count: product-contents.md |
| Stage line, Volume Vortex | `src/data/releases.json` | BIG3 on the packaging. | BIG3 on the pack: Subaru, Noel and Lamy. | 81 in 2 lines. Longest: 40 | Names fans know. Source: src/lib/product.js, publisher page |
| Stage line, Nauctis | `src/data/releases.json` | A Magic set with Commander decks. | A Magic set with four Commander decks. | 79 in 2 lines. Longest: 38 | Source: refresh-2026-12-21.md |
| Description | `index.html` | Game nights Wednesday to Sunday, new sets, and cash or credit for your cards. 445 York Road, Warminster. | Game nights Wednesday to Sunday, new sets, and a counter that buys cards. 445 York Road, Warminster. | 155 for a description. This: 100 | D32 |
| Sell, heading | `index.html` | Your cards for cash or credit | Sell us your cards | 26 in 2 lines. Longest: 18 | D32 |
| Sell, first text | `index.html` | We go through it with you at the counter, and you pick cash or store credit. | Bring singles, a binder or the whole closet. We go through it with you at the counter. | 179 in 4 lines. Longest: 86 | D32 |
| Sell, second text | `index.html` | Rates are set at the counter. A list saves time. | Ask at the counter what we pay. A list saves time. | 184 in 4 lines. Longest: 50 | D32 |

## Events

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Count of a week | `js/events.js` |  nights | ‹14› events / 1 event | 32 in 1 line. Longest: 9 | 14 nights do not fit in one week. Count only the events that are on, not the cancelled ones |
| Note under the list | `events/index.html` | No fee listed? Ask at the counter. Commander is four players with 100-card decks. | No fee listed, another game, or bringing a child? Ask at the counter or write to us. EDH and Commander are the same game. FNM is Friday Night Magic. | 187 in 4 lines. Longest: 148 | 15a: the plain line in the list says how many players and cards. FNM stands in a name and nothing explained it. R12: "write to us" is a link to the form on Visit, so a parent need not drive here to ask |
| Championships, first line | `js/events.js` |  at our own tables. Register ahead on TopDeck. | ‹Six› dates at our own tables. cEDH is Commander, played to win. Register ahead on TopDeck. | 170 in 4 lines. Longest: 89 | Says what cEDH is. Count only the dates that are still on |
| Note under the name of an event (09) | `(09)` | (new) | ‹the store’s own note, as typed› | not measured. Up to 500 letters, so it wraps | D32: in full, also when the event is cancelled; only on Events, not on Home or the cards. No label of ours before it |

## Events, the seat form (final, after order 05d)

All rows of this form are here; the email help is under "Shared: forms". Every line is a paragraph of its own in the sent panel.

| Slot | File | Words now | New words | Most letters at 320 | Why |
|---|---|---|---|---|---|
| Question | `events/index.html` | How many seats? | no change | 35 in 1 line. Longest: 15 | Good |
| More than there are | `js/events.js` | , or join the waitlist for all  | ‹2› seats left. Choose ‹2›, or join the waitlist for all ‹3›. / 1 seat left. Choose 1, or join the waitlist for both. | 74 in 2 lines. Longest: 55 | "both" for two people. The rest stays |
| Button | `js/events.js` | Hold my seat / Hold my seats / Join the waitlist | no change | 24 in 1 line. Longest: 17 | Good |
| Help under Anything we should know? | `events/index.html` | First time here, or coming with friends. | First time here? Say so. | 78 in 2 lines (as on Sell). Longest: 24 | Friends are counted above now |
| Refused, one text for every cause | `events/index.html` | We could not hold that seat. The night may have changed, or that email may be on its list already. What you typed is still here. | We could not hold that seat. The night may have changed. What you typed is still here: try once more, or ask at the counter. | not measured. Longest: 124 | Adds what to do. An email that is on the list already is taken like any other (order 14) |
| Sent, heading | `js/events.js` | Your seat is held / Your seats are held | Your seat is held / Your ‹3› seats are held | 27 in 2 lines. Longest: 21 | The website does hold them: the count goes down at once |
| Sent, line 1 | `js/events.js` | 2 seats: Draft, Saturday, Dec 26 at 6pm. | ‹2 seats› on the store’s list: ‹Draft›, ‹Saturday, Dec 26 at 6pm›. | 85 in 3 lines. Longest today: 73 | R12: the store has it. No email here: the page has no bytes left (D36) |
| Sent, line 2 | `js/events.js` |  at the counter.  | Not paid yet: ‹$20› at the counter. Give your name when you come in. / Not paid yet: ‹$20› each, at the counter. Give your name when you come in. / no fee: Give your name when you come in. | 85 in 3 lines. Longest: 72 | Two seats at $20 are not $20. R12: what it is not yet |
| Sent, line 3 | `js/events.js` | (new) | Heard nothing? Still held. Check our Instagram before you travel. | 85 in 3 lines. Longest: 65 | R12: what to do when you hear nothing |
| Waitlist, heading | `js/events.js` | You are on the waitlist | no change | 27 in 2 lines. Longest: 23 | Good |
| Waitlist, line 1 | `js/events.js` | 3 seats: Draft, Saturday, Dec 26 at 6pm. | ‹3 seats› asked for: ‹Draft›, ‹Saturday, Dec 26 at 6pm›. | 85 in 3 lines. Longest today: 73 | "On the store’s list" stood right above "No seat yet" and read as a seat |
| Waitlist, line 2 | `js/events.js` |  we write to you, in the order people signed up. | No seat yet: the store moves people up by hand. | 85 in 3 lines. Longest: 47 | D32: no promise to write, for one seat or for three. R12: what it is not yet |
| Waitlist, line 3 | `js/events.js` | (new) | Heard nothing? Message us on Instagram before you come, or ask at the counter. | 85 in 3 lines. Longest: 78 | D32. "Look here again" would mislead: the page shows a full night, never your own place in line |
| Sent, link | `events/index.html` | Plans changed? Write to us | no change | 29 in 1 line. Longest: 26 | Good, for a seat and for the waitlist |
| Sent, button | `events/index.html` | Hold another seat | Hold a seat on another night | 29 in 1 line. Longest: 28 | One form is for one night. The same email may sign up twice (D40), so this is a help, not a rule |

## Shop, singles and sets

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Shop, description | `shop/index.html` | New Magic, Pokemon, One Piece, Riftbound and Hololive sets at Mulligan Games in Warminster. We hold one for you at the counter. | New Magic, Pokemon, One Piece, Riftbound and Hololive sets at Mulligan Games in Warminster. Ask us to hold one, and pay at the counter. | 155 for a description. This: 135 | No promise to hold |
| At the counter now, line below | `shop/index.html` | Boxes, sleeves and dice come and go. Ask at the counter what is on the shelf today. | Things come and go. Ask at the counter what is on the shelf today. | 200 in 4 lines. Longest: 66 | No source says the shop sells sleeves and dice |
| Group for other items | `js/shop.js` | Sleeves, dice and the rest | Everything else | 63 in 2 lines. Longest: 15 | Same. True for whatever a manager types in |
| Nothing typed in, text | `js/shop.js` | Nothing is written up here yet. Come and look, or send us your list below and we will check. | Nothing is written up here yet. Come and look, or write down below what you are after. | 173 in 4 lines. Longest: 86 | No promise to check |
| Want list, first lines | `shop/index.html` | A set, a box or one card. We look for it and write back if we have it. Nothing is paid online. | A set, a box or one card. Write it down and it is on the store’s own list. Nothing is paid online. | 199 in 4 lines. Longest: 98 | What the website does by itself. With a set chosen only the last sentence shows |
| Want list sent, first line | `js/shop.js` |  lines. We write to you at  | ‹2 lines›, with ‹sam@example.com›. | 71 in 4 lines. Longest: 56 | Shows a typing mistake in the address. One line: "1 line, with ..." |
| Want list sent, second line | `js/shop.js` | Want to know today? Ask at the counter. | Nobody has checked the shelf yet. / Heard nothing? Message us on Instagram before you make a trip, or ask at the counter. | 147 in 4 lines. Longest: 85 | Says where things stand, and what to do when you hear nothing (R12) |
| Picture credits | `shop/index.html` | Product pictures: Wizards of the Coast. Star Trek is a trademark of CBS Studios / Paramount.; The Pokemon Company International; Riot Games; COVER Corp. / Bushiroad; Bandai / ONE PIECE CARD GAME. | Product pictures: Wizards of the Coast, The Pokemon Company International, Riot Games, COVER Corp. / Bushiroad, Bandai / ONE PIECE CARD GAME. Star Trek is a trademark of CBS Studios / Paramount. | not measured | ".;" in the middle. Same owners, same words |
| Singles, description | `shop/singles/index.html` | or tell us which card you want and we look for it. | Search singles listed at Mulligan Games in Warminster, or put the card you are after on your want list. | 155 for a description. This: 103 | No promise to look |
| Singles, no match | `js/singles.js` | It may be here and not typed in yet. Ask at the counter, or have us look for it. | It may be here and not typed in yet. Ask at the counter, or put it on your want list. | 194 in 4 lines. Longest: 85 | Same, and it names the button |
| A set, link to its nights | `src/pages/shop/[id].astro` | Look for ‹Hololive› nights | (goes) | | 15a: one line that names a real night takes its place, see "Jury loop 1", set pages |
| A set, above the boxes | `shop/mtg-star-trek/index.html` | Pick the box you want. We tell you at the counter whether it is on the shelf. | Open one to see what is in it. | 139 in 3 lines. Longest: 30 | 15a: the line by the button already says to ask what is on the shelf |

## Sell

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Description | `sell/index.html` | List them here or bring the box, and pick cash or store credit. | Sell Magic, Pokemon and other cards at Mulligan Games, 445 York Road, Warminster. List them here or bring the box, and ask what we pay. | 155 for a description. This: 135 | D32 |
| First lines | `sell/index.html` | We buy cards for cash or store credit. | Singles, a binder, or the box nobody has opened since school. We buy cards. Ask at the counter what we pay. | 224 in 5 lines. Longest: 107 | D32 |
| Step two | `sell/index.html` | We look at the cards with you at the counter and make an offer. | We look at the cards with you at the counter and tell you what we can offer. | 191 in 4 lines. Longest: 86 | An offer for every card is a promise |
| Step three | `sell/index.html` | Pick. Cash or store credit. If you would rather keep them, take them home. | **Decide.** Sell them to us, or take them home again. | 177 in 4 lines. Longest: 49 | D32 |
| Question on the form | `sell/index.html` | Cash or credit? | What would you rather have? | 27 in 1 line. Longest: 27, exactly full | D32: the seller’s wish. The answers Cash and Store credit stay, and so does the mistake "Pick cash or store credit." |
| Help under it | `sell/index.html` | (empty) | Your wish, not a promise. | 102 in 2 lines. Longest: 25 | D32. 15a: the top of the page already says to ask what we pay. It must stay when the mistake shows, so it needs its own line |
| Link under the form | `sell/index.html` | What credit buys | See the shop | 42 in 1 line. Longest: 12 | D32. Same link |

## Visit

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Commander | `visit/index.html` | There is a Commander table every day we are open. | Look for the crown on this week’s cards. EDH is the same game. | 114 in 4 lines. Longest: 62 | False the day one night is cancelled. The crown is on the Events cards at every width |
| Never played, scripts off | `visit/index.html` | Magic Academy teaches Magic on Sundays at 4. | Say so at the counter. Everybody started somewhere. | 109 in 4 lines. Longest: 68 | With scripts on: the "Who teaches" line |
| Never played, with a child | `visit/index.html` | (new) | Bringing a child? Write to us first and tell us the age. | 109 in 4 lines. Longest: 56 | "Write to us" leads to the form on this page. No age, price or length until the store has said one |
| Help under Your message | `visit/index.html` | (empty) | Giving up a seat? Say which night. | 104 in 2 lines. Longest: 34 | The seat panel sends people here |
| Sent, first line | `js/visit.js` | We answer you at  | It is on the store’s list, with ‹sam@example.com›. | 105 in 4 lines. Longest: 73 | Heading "We have your message" stays. R12, lines 2 and 3: Nobody has read it yet. / Heard nothing? Message us on Instagram, or ask at the counter when we are open. |

## The other new slots (order 05d)

| Slot | File | Words now | New words | Most letters at 320 | Why |
|---|---|---|---|---|---|
| Sell, label of the box | `sell/index.html` | Your cards, one on each line | no change | 35 in 1 line. Longest: 28 | Good |
| Sell, examples | `sell/index.html` | Like this: 4 Brainstorm, light play | Like this: 4 Brainstorm, light play. Or: 1 binder, about 300 cards, mostly Magic. | 2 lines at 390. Longest: 80 | A rough count is enough, said where the visitor starts. "A big collection? Tell us roughly how many cards." under "Anything else?" is gone (S3) |
| Sell, empty | `sell/index.html` | Write at least one card. Got too many to list? Bring the box. | no change | 78 in 2 lines. Longest: 61 | Good |
| Sell, too much | `sell/index.html` | Up to 50 lines, with 100 letters on a line. | no change | 78 in 2 lines. Longest: 43 | Good |
| Sell, wear guide, heading | `sell/index.html` | How worn is it? | no change | 16 in 1 line, 24 on a phone. Longest: 15 | Good |
| Sell, wear guide, first sentence | `sell/index.html` | Add the wear if you know it. We check every card with you anyway. | Add the wear if you know it. We look at the cards with you anyway. | 104 in 3 lines. Longest: 66 | "Every card" is a lot of cards in a closet |
| Sell sent, line 1 | `js/sell.js` | , for  | ‹50 lines›, with ‹sam@example.com›. You would rather have ‹store credit›. / 1 line, with ... | 85 in 3 lines. Longest: 67 | D32: the seller’s wish, not what the store pays |
| Sell sent, lines 2 and 3 | `js/sell.js` | Bring them in when we are open and we go through them together. If we have a question first, we write to you at  | Nothing is sold until you say so. / Heard nothing? Message us on Instagram, or bring the cards in when we are open and we go through them together. | 85 in 3 lines, 4 at 320. Longest: 110 | Drops the promise to write. R12: what it is not yet, then what to do when you hear nothing |
| Holiday line, Home, Events and Visit | `index.html` | Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel. | no change | 117 in 3 lines. Longest: 84 | From `src/data/store.json` |
| Closed date, title on the card and in the hero | `js/nights.js` | Closed / Closed today | no change | 34 in 2 lines. Longest: 12 | Good: the card already shows the day. "Mondays we rest" stays for the usual closed days |
| Visit, card on a closed date | `js/visit.js` | Closed today. | no change | 42 in 2 lines. Longest: 13 | Good. "We rest today" stays on Mondays and Tuesdays |
| Visit, a coming date | `js/visit.js` | Thu, Jan 7: noon to 5pm / Thu, Jan 7: closed | no change | 36 in 1 line. Longest: 28 | Good. Typed by the store |
| Visit, name of that list (read aloud) | `visit/index.html` | Coming dates with other hours | no change | no limit | Good |
| Singles, button | `shop/singles/index.html` | Put it on my want list | no change | 22 in 1 line. Longest: 22, exactly full | Good |
| Singles, none listed, heading | `js/singles.js` | No singles are listed yet. | no change | 38 in 2 lines. Longest: 26 | Good |
| Singles, none listed, sentence | `js/singles.js` | Tell us the card you want. | no change | 61 in 2 lines. Longest: 26 | Good, and no promise to look |

## Page not found (404)

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Sell card, top and big word | `js/404.js` | Cash or / credit | Sell us / cards | not measured. Longest: 7 and 5, was 7 and 6 | D32. The rest of the card stays |

## Hours not confirmed, the one sentence

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Home (above the list), Events, Visit | `src/data/store.json` (notice) | Home: New Year’s hours are not confirmed, so check our Instagram before you travel. | Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel. | not measured. Longest: 84 | Visit already says it. One text, one place to change it. It shows only on dates in the notice |

## Privacy

File: `privacy/index.html`. Everything else on the page stays. Sources: `migrations/0001_init.sql` and `src/worker.js`; seats from order 08c. Running text and a table that wraps, so no line limit.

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

## Jury loop 1 (order 15a)

These lines win over an older row for the same place. Paths are of today's code. "Room" is what the same place, or one built like it, held in Chrome at 390. "New" means the place is not built yet: the number is the longest text, and the designer measures.

**"Ask at the counter" (5i):** at most once in the text that always stands on a page, or twice on Home, and at most one more in a message that comes and goes. A row without a price still says it (D13) and is not counted.

### Lane B: what kind of night it is

One list, used by the week list on Events and by Ways to play on Home. In the week list a line shows once, the first time its kind comes up in those seven days. The seats follow it: "... one card at a time. 8 seats."

Pick the line by the words in the title, any letter case, not by the drawing: Modern shares its drawing with Standard, and Not-So-Pauper with Pauper, and there the line would be false. All but Tabletop and Learn to Play are for game Magic only. No row fits: no line. The store's own note stays as typed, under it.

| Kind | Title holds | Line | Letters. Room: 88 in 2 lines in the list, 88 in 3 lines on a card |
|---|---|---|---|
| Commander | `commander` or `edh` as a word, not `cedh` | Four people at one table, each with their own deck of 100 cards. | 64 |
| Draft | `draft` | No deck needed. You build one here from new packs, one card at a time. | 70 |
| Pauper | `pauper`, not `not-so-pauper` | Bring a deck of common cards only, the ones packs hold most of. | 63 |
| Standard | `standard` | Bring a deck made only of newer Magic cards. | 44 |
| Premodern | `premodern` or `pre-modern` | Bring a deck of Magic cards that first came out from 1995 to 2003. | 66 |
| Tabletop | game Tabletop and `avalon hill` or `board game` | Board games, not card games, at a table anybody can join. | 57 |
| Deck Building | `deck building` | Learn how to choose the cards for a deck of your own. | 53 |
| Learn to Play | `learn to play`, any game | **Never played ‹Magic›?** This is the one for you. Come as you are. | 61 |
| A championship | `championship`, before every other row | A tournament, with a title for the winner. | 42 |

- Learn to Play is marked by its first words, in bold. ‹Magic› is the game's short name; for "Other" it reads "Never played?".
- No line gives an age, a price or a length. The owner has not said.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Ways to play, card Magic Academy | `cards.js`, `WAYS` | Never played Magic? Start here. Come as you are. | Learn Magic from the start, or how to choose cards for a deck of your own. | 88 in 3 lines. Longest: 74 | Its foot counts both lessons, so the line names both. The other six cards take their line from the list above |
| Ways to play, foot, no night of that kind | `nights.js`, `wayFoot` | None on the calendar yet | No weekly night yet | 36 in 1 line. Longest: 19 | 5i, and it says what is so |
| Card face down | `.deal` on Events, the hand on Home | (new) | ‹Mon› ‹Dec 28› | Same places as on the open card | Day and date, no other word |
| The same, read aloud | the same | (new) | ‹Monday, Dec 28›, not turned over yet | no limit | A blank card needs a name |
| While the week loads, read aloud once | status line | (new) | Getting this week’s nights. | no limit | Same form as "Getting the list." |
| Live week failed, or 4 seconds passed | `Week.astro` | Nights can change. Check our Instagram before you travel. | no change | 186 in 4 lines. Longest: 57 | Good. Only then, and with scripts off |
| Closed date in the next three weeks | `events.js` | (new) | Closed | 29 in 1 line. Longest: 6 | Beside the date. Same word as in the week |
| Closed day with two nights or more | `nights.js`: card, list, tonight’s line | ‹Cup› is cancelled. ‹Draft› is cancelled. | Both nights are cancelled. / All ‹3› nights are cancelled. | not measured. Longest: 27 | The names pushed the paper over the date. One night, or a day the store is open, keeps the names |
| Add to calendar | Events, cards and list | Add to calendar | (leaves the screen) |  | The icon stays; its name for screen readers stays as it is |
| Note under the list, Events | `events.astro` | No fee listed? ... | see "Events" above | 187 in 4 lines. Longest: 98 | Home keeps its own shorter note |
| Help under the wish, Sell | `sell/index.astro` | Your wish, not a promise. Ask at the counter what we pay. | Your wish, not a promise. | 102 in 2 lines. Longest: 25 | 5i. No lane owns this file in 15a: the second coder, after the merge |

### Lane A: Singles, build a hand

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Nothing picked: face-down card, big | `singles.js`, 1440 | (new) | Pick a card | New. 11 | Only when the list has cards |
| The same, small | under it at 1440 | (new) | Up to seven, then ask for them together. | New. 40 |  |
| The same, on a phone | 390, under the count of cards | (new) | Pick up to seven cards, then ask for them together. | New. 51, 2 lines | There is no face-down card at 390. It goes with the first pick |
| Line under a card’s name in the list | `singles.js` | columns Set, Condition, Foil | ‹Modern Horizons 2›, ‹light play›, ‹foil› | Wraps | Leave out what is not typed in. The first word takes a capital: Light play, foil |
| Picked card, set | open card | (new) | ‹Modern Horizons 2› | Wraps | As typed |
| Picked card, wear | open card, by the drawing | (new) | Wear: ‹light play› | New. 17 | "Light play" alone told a parent nothing. No wear typed in: no line |
| Picked card, foil and how many | open card | (new) | Foil / ‹3› here | New. 4 and 7 | Same words as in the list |
| Picked card, price | open card | (new) | ‹$12› / Ask at the counter | New. 18 | Same as in the row (D13) |
| Put a card back | open card, and in the open row at 390 | (new) | Put it back | 28 in 1 line. Longest: 11 | Picking the row again does the same. Read aloud: Put ‹Sol Ring› back |
| A card tucked behind, read aloud | the hand | (new) | Show ‹Sol Ring›, ‹$2› | no limit | On screen only price and suit |
| Full: an eighth pick | by the hand; in the strip at 390 | (new) | Seven is a full hand. Put one back to pick another. | New. 51, 2 lines | The eighth card is not picked |
| Read aloud after each pick | status line | (new) | ‹Sol Ring› picked, ‹3› in your hand. / ‹Sol Ring› put back, ‹2› in your hand. / Your hand is empty. | no limit |  |
| Count in the strip | foot of the page, 390 | (new) | 1 card / ‹3› cards | New. 7 | May stand above the button at 320 |
| Ask, one card | hand and strip | (new) | Ask us to hold it | 28 in 1 line. Longest: 17 | Same as on Shop |
| Ask, several | hand and strip | (new) | Ask us to hold them | 28 in 1 line. Longest: 19 | The count stands beside it. No sum |

The three texts for no singles, no match and a list that failed stay as they are. Only one of them shows at a time.

### Lane A: Shop, the form after a pick

The head and the button go by the lines in the box that start with "Hold one: ". Nothing from the address stands in a head, a button or an answer.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| A line in the box | `singles.js`, read by `shop.js` | (new) | Hold one: ‹Magic›, ‹Sol Ring›, ‹Commander Masters›, ‹light play›, ‹foil› | 100, the field’s own limit | The set is shortened first. The card’s name is never cut |
| Head, one card | `shop.js` | (new) | Ask us to hold this card | 96 in 5 lines. Longest: 24 |  |
| Head, several | `shop.js` | (new) | Ask us to hold these ‹3› cards | 96 in 5 lines. Longest: 28 |  |
| Head, other lines in the box, or a name from a search | `shop.js` | Tell us what you are after | no change | 96 in 5 lines. Longest: 26 | Button: Send my list, no change |
| Button of the form, one / several | `shop.js` | Ask us to hold it | Ask us to hold it / Ask us to hold them | 32 in 1 line. Longest: 19 | Under the two heads above |
| Sent, heading, one line or more asks to hold | `shop.js` | Not held yet | We have your request | 34 in 2 lines. Longest: 20 | R12, see "Shared: holding" |
| Sent, first line | `shop.js` | The store has your request for ‹Star Trek›. | ‹1 card›, with ‹sam@example.com›. / ‹3 cards›, with ... / ‹Star Trek› and ‹2 cards›, with ... | 153 in 4 lines | Cards are counted, sets are named |
| Sent, after that | `shop.js` | It is yours once somebody at the store says so. | Not held yet: it is yours once somebody at the store says so. / Not held yet: they are yours once somebody at the store says so. | 85 in 3 lines at 320. Longest: 64 |  |
| Sent, a line more, only when other lines were on the list | `shop.js` | (new) | 1 more line is on your want list. / ‹2› more lines are on your want list. | 85 in 3 lines at 320. Longest: 35 | What the visitor wrote. Stands before "Not held yet" |

### Lane A: set pages

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| What comes next | `product.js`, under the summary | (new) | Next in ‹Hololive›, ‹Jan 29›: ‹Bouncer Bound›. | 94 in 2 lines. Longest: 58 | The name is the link. "Next in" stays true on the page of a later set. None left, or scripts off: no line |
| Above the card of another set | `product.js` | (new) | Next from ‹Magic› / Also from ‹Hololive› | 1 line at half a card. Longest: 19 | Says that the card is not this set. "Next" is the game's next release, "Also" any other |
| A night for this set | `product.js`, `.linked` | Play it here. ‹title, when›. ‹Hold a seat›. | **Play it here.** ‹Nauctis Prerelease, Fri, Jan 29 at 6pm› | 94 in 2 lines. This one: 52 | Title and time are the link. No time typed in: the date alone |
| No night for the set, one for its game | the same line | Look for ‹game› nights | **Play ‹Magic› here.** ‹Magic Academy: Deck Building, Thu, Dec 24 at 5pm› | 94 in 2 lines. Longest today: 65 | The next one that is on. None in the live list: no line |
| The same, on a date with hours not confirmed | the same line | (new) | ... ‹Thu, Dec 24 at 5pm›. Check first. | 94 in 2 lines. Longest today: 79 | D30 |
| The game’s other sets on the ledge | `product.js` | (new) | ‹Volume Vortex› / Out now / Out ‹Mar 19› | New. Longest name: 30 | Same words as on a shelf. Read aloud, name of the group: More ‹Hololive› sets |
| Above the boxes | `[id].astro` | Open one to see what is in it. Ask at the counter which ones we have. | Open one to see what is in it. | 139 in 3 lines. Longest: 30 | 5i |
| Below the boxes | `[id].astro` | Counts come from the publisher. No price here means ask at the counter. | Counts come from the publisher. Prices come from us, at the counter. | 139 in 3 lines. Longest: 68 | 5i. No box has a price there |
| Delta Reign Elite Trainer Box, dice | `product-contents.json` | damage-counter dice | Damage-counter dice. The publisher gives no number. | Wraps | A note without a number, after the counted lines. Address under "Lines that state a fact" |
| Shelf on Shop, date | `shop.js` | Out ‹Jan 29›, prerelease from ‹Jan 22› | Out ‹Jan 29› | 44 in 2 lines. Longest: 10 | 5g. On the set page the prerelease date and its question stay |

## Jury loop 2 (order 15b)

These lines win over every older row for the same place. "Room" and "New" as in loop 1. Each line is true with scripts off, with the live list refused and in the fourth week; where it needs a script, it is not there without one. What this tab remembers is said in the past tense.

### Events: four hands

‹week› is This week, Next week, In two weeks or In three weeks: the words the seat form already uses for the same seven days. ‹dates› is "Dec 29 to Jan 4" or "Jan 5 to 11".

**Slab and heading, week by week** (D42.11), with Jan 13 as today. Big words are bold.

| Week shown | Slab: big / small | Heading of the list, dates small beside it |
|---|---|---|
| 1 | **Next week** / See ‹Jan 20 to 26› | **This week** ‹Jan 13 to 19› |
| 2 | **‹Jan 27 to Feb 2›** / See the week after | **Next week** ‹Jan 20 to 26› |
| 3 | **‹Feb 3 to 9›** / See the week after | **In two weeks** ‹Jan 27 to Feb 2› |
| 4 | **This week** / See ‹Jan 13 to 19› | **In three weeks** ‹Feb 3 to 9› |

- Longest big line on the slab: 15 letters ("Jan 27 to Feb 2"). Longest small line: 21.
- Scripts off: no slab; the heading is This week, no dates, over the weekdays, as now.
- After a press a screen reader hears the week that now lies there, in the words of its heading: "Dealt: in two weeks, Jan 27 to Feb 2. 13 events." It is heard only, never seen, at any width. The rows below give its other endings.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Blue slab that deals; heading of the list, `#week-h` | Under the hand; above the list | This week | see the table above (D42.11) | Slab: 18 in the big line, 28 in the small one. Heading: 29 in 1 line | The same words never name two different weeks |
| The hand, read aloud | `.deal` | This week, one card a day | ‹week›, one card a day | no limit |  |
| After a deal, read aloud only | status line, not on screen | (new) | Dealt: ‹next week›, ‹Jan 20 to 26›. ‹13› events. / 1 event. / Nothing booked yet. | no limit | Cancelled nights are not counted |
| The same, a filter on | status line | (new) | Dealt: ‹next week›, ‹Jan 20 to 26›. ‹2› with ‹Draft›. / No ‹Draft›. | no limit |  |
| The same, the live list not in yet | status line | (new) | Dealt: ‹next week›, ‹Jan 20 to 26›. Getting the nights. | no limit | Then the line above, once |
| While nights load | `Week.astro` | Getting this week’s nights. | Getting the nights. | no limit | True for all four hands, and on Home |
| Filter, none in the week shown, heading | `#no-night` | No ‹Draft› this week. | No ‹Draft› in these seven days. | 96 in 5 lines. Longest: 34 | One line for all four hands: "No Draft in three weeks" would say something else |
| The same, text, another week has one | `#no-night` | Next one is ‹...›. It is in the list below. | There is one on ‹Wednesday, Jan 7›. | 193 in 4 lines. Longest: 35 | The first after the week shown, else the first before it. Never a cancelled one |
| The same, button | `#no-night` | (new) | Show that week | 28 in 1 line. Longest: 14 | Stands before "Show every night", which stays. The filter stays on |
| The same, text, none in all four | `#no-night` | None in the next four weeks either. Tell us at the counter that you want one. | None in these four weeks. Tell us at the counter that you want one. | 193 in 4 lines. Longest: 67 | "Either" and "next" were wrong from a later hand. No week button |
| Live list refused | `Week.astro` | Nights can change. Check our Instagram before you travel. | no change | 186 in 4 lines. Longest: 57 | Above all four weeks |
| Later weeks, heading | `events.astro` | Next three weeks | (goes) |  | The button says it |

### Home

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Heading of the list | `#week-h` on Home | This week | no change | 29 in 1 line. Longest: 9 | The week stands under it, with scripts on and off |
| Championship, head | `index.astro`, `.champs` | Bring your good deck | no change | 96 in 5 lines. Longest: 20 | Names no date, so it is true without one |
| Championship, text | the same | Play for the title at our own tables. Register ahead on TopDeck. | no change | 170 in 4 lines. Longest: 64 | Same |
| Championship, link to the rest | the same | See the store on TopDeck | All championship dates | 35 in 1 line. Longest: 22 | To the championships on Events. It also stands with scripts off |
| Mulligan, read aloud after the deal | status line | (new) | Dealt: ‹New and next›, ‹7› cards. / 1 card. | no limit | Also after a press on one of the three hand names |

**One line for each open day.** On Home, scripts on. Today's says "Today", and "Closed for tonight" once that is so. A day that is closed as usual has none, today neither. 16 px, 48 px high, room for about 42 letters at 390; a longer row takes a second line, and a name stays with its time. The whole line is the link to that day on Events.

- **The name** is the word on the filter's button for that night (`SUITS[suitOf(e)]`). Nothing the store typed stands here.
- **None leaves.** Every kind of night is named with its time, in order of time, however long the row.

| Day | Line | Letters | Why |
|---|---|---|---|
| Two nights that fit | Thu 14: Commander 5pm, Academy 7pm | 34 | The form: short day, date, colon, then each night in order of time |
| Two of one kind | Sat 16: Commander 2pm and 7pm | 29 | The kind is said once |
| Three or four | Wed 13: Commander 2pm, Tabletop 5pm, Pauper 7pm, Standard 7pm | 60 | Two lines on a phone, three at 320 |
| One is cancelled | Fri 15: Commander 5pm, Draft cancelled | 38 | The word takes the place of the time |
| All are cancelled, the store is open | Fri 15: Both nights are cancelled. | 34 | Three or more: All ‹3› nights are cancelled. |
| No time typed in | Sun 17: Commander (no time yet) | 31 | Stands last |
| Closed against the usual hours | Thu 14: Closed | 14 | Nothing after it, also when nights were planned. The usual closed days have no line |
| Hours not confirmed | Thu 24: Hours not confirmed | 27 | No nights: a time here would read as a promise |
| Open, nothing booked | Thu 14: Nothing booked. Come in anyway. | 39 |  |

- **Read aloud:** the line as it stands, then a hidden end: ". ‹Thursday, Jan 14›, all ‹3› nights on Events". Fewer than two nights, closed or not confirmed: ". ‹Thursday, Jan 14›, on Events". The words on screen come first, so somebody who speaks to their phone can say them.
- **Limit:** the filter calls a Modern night "Standard". None is on the calendar; if one comes, the filter needs its own word first, and this line follows.

**Stage heads (5d).** Field `headline` in `releases.json`. It also names the set in New sets, More sets and on its card, so those name the game as well. Room: wraps, 27 letters today.

| Set | Head now | New head | Letters |
|---|---|---|---|
| `mtg-star-trek` | Star Trek has landed | Magic: Star Trek | 16 |
| `pokemon-delta-reign` | Mega Evolution: Delta Reign | Pokemon: Delta Reign | 20 |
| `riftbound-legacy` | Riftbound: Legacy | no change | 17 |
| `hololive-volume-vortex` | Hololive: Volume Vortex | no change | 23 |
| `one-piece-st37-38` | Two new starter decks | One Piece: two starter decks | 28 |
| `mtg-nauctis` | Nauctis: The Sunken Realm | Magic: Nauctis | 14 |
| `hololive-bouncer-bound` | Hololive: Bouncer Bound | no change | 23 |
| `hololive-diva-fever` | Hololive: Diva Fever | no change | 20 |
| `one-piece-eb06` | One Piece: East Blue | no change | 20 |
| `one-piece-op19` | One Piece: Come In, World | no change | 25 |

- Star Trek's line said the game a second time: "Magic meets Star Trek, with Commander decks." becomes "Crews and starships, with Commander decks." (42; room 72 in 2 lines).
- The tab "Delta Reign" becomes "Pokemon" (7), like the tabs Riftbound, Hololive and One Piece: a parent looks for that word. The other tabs stay.

### A second seat for the same night (4c)

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Before sending | seat form, under How many seats? | (new) | You took 1 seat for this night. This takes ‹1› more. / You took ‹2› seats for this night. This takes ‹3› more. | 74 in 2 lines. Longest: 51 | Only when this tab took a seat for the night that is picked. The number follows the choice |
| The same, the choice does not fit | the same | (new) | You took ‹2› seats for this night. | 74 in 2 lines. Longest: 34 | First sentence alone, then the waitlist sentence that is there now |
| Sent, heading | `events.js` | Your seat is held / Your ‹3› seats are held | no change | 27 in 2 lines. Longest: 21 | It is about the seats just sent |
| Sent, a line after line 1 | `events.js` | (new) | That makes ‹4› seats for this night. | 85 in 3 lines at 320. Longest: 35 | Line 1 counts the seats just sent, this one adds them up. "You took 4 seats" right under "3 seats" read as a contradiction. Not after a waitlist answer: a place there is not a seat |
| Sent, calendar button (4f) | `events.js` | (new) | Add to calendar | 29 in 1 line. Longest: 15 | With its icon. Read aloud as in the rows, with the night. Not on the waitlist |
| Privacy, new part before Sun and moon: **Seats you took** | `privacy/index.astro` | (new) | This tab remembers which nights you took seats for, and how many, until you close it. No name and no email, and it is not sent to us. | Running text. 133 | Names what the tab stores and nothing else |

### Diva Fever (5f)

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Summary on its page | `src/lib/product.js` | A Hololive booster set. | A Hololive booster set with 125 card types. | 94 in 2 lines. Longest: 43 | Same form as EB-06 and OP-19 |
| Its line in the list of sets | `releases.json` | A Hololive booster set. | A booster set with 125 card types. | 72 in 2 lines. Longest: 34 | The head names the game |

### Shorter lines on Home and Events

| Page and place | Words now | Shorter | Letters | Why nothing is lost |
|---|---|---|---|---|
| Home, by Mulligan | Don’t like your hand? Shuffle up and draw again. Mulligans are free here. | Don’t like your hand? Mulligans are free here. | 73 to 46 | The button does the shuffling |
| Home, sell | Bring singles, a binder or the whole closet. We go through it with you at the counter. / Ask at the counter what we pay. A list saves time. | Bring singles, a binder or the whole closet. A list saves time. / Ask at the counter what we pay. | 136 to 95 | Sell tells the rest |
| Events, championships | ‹Six› dates at our own tables. cEDH is Commander, played to win. Register ahead on TopDeck. | ‹Six› dates at our own tables. cEDH is Commander, played to win. | 89 to 63 | Each date has "Register on TopDeck" |
| Events, above the seat form | For nights with a fee or a seat count. Every other night, just come in. You pay at the counter. | For nights with a fee or a seat count. You pay at the counter. | 95 to 62 | Every other night says "Just come in" in the list, also with scripts off |

## Last list (15c)

These lines win over every older row for the same place. Letters are counted, not measured in Chrome.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| 1. A night was chosen and is not in the field yet | seat form, "Which night", in the field’s place | Pick a night | Getting your night | 30. This: 18 | Same form as "Getting the nights." True until the list is in, also when the night turns out not to be there |
| The same, the list says it is not there, or the list failed and we do not know it | seat form | Pick a night below / That one is not taking seats here. ... | no change | as today | The field then says "Pick a night" again |
| 6. A game with no night in the four live weeks | `product.js`, `.linked`, every set page of that game | (new) | **‹Pokemon› nights.** None in these four weeks. Tell us at the counter that you want one. | 94 in 2 lines. Longest: 85 | Bold and form as "Play Magic here." Events’ own words after it. List refused: no line |
| 6. Before release, no night of that set | the same line | Play ‹Magic› here. ‹Draft, ...› | (no line) |  | The game has nights, but not for this set |
| 6. Before release, a night of that set; after release | the same line | Play it here. ‹...› / Play ‹Magic› here. ‹...› | no change | 94 in 2 lines |  |
| 8. The question | Shop’s form, above the lines | (new) | Which one? | 30. This: 10 | The head above it names the set |
| 8. First answer, already chosen | the same select | (new) | Not sure yet | 30. This: 12 | Then the products by name, as on the set page |
| 8. The list and the game, out of sight | the same form, under the question | (new) | Add something else | 1 line. This: 18 | Opens both; our line is in the list already |
| 8. Our line, not sure | the lines box, read by the store | Hold one: ‹Magic›, ‹Star Trek› | Hold one: ‹Magic›, ‹Star Trek›, not sure which one | Up to 100 a line. The new part: 20 | The store sees that somebody has to ask. The game’s name as today |
| 8. Our line, one chosen | the same | Hold one: ‹Star Trek Bundle› | no change | Up to 100 a line | As from a box on the set page. Head and answer name what was chosen, as they do there |
| 8. Picture credits | foot of Shop | Product pictures: ... Riot Games, COVER Corp. / Bushiroad, ... | Product pictures: Wizards of the Coast, The Pokemon Company International, Bandai / ONE PIECE CARD GAME. Star Trek is a trademark of CBS Studios / Paramount. | wraps | Riot Games and COVER have no picture on Shop |
| 10d. A day with two nights, read aloud | Home, the day’s one line, hidden end | . ‹Thursday, Jan 14›, all 2 nights on Events | . ‹Thursday, Jan 14›, both nights on Events | no limit | Three or more: all ‹3› nights on Events. Fewer than two: no change |

## Sets that are not out yet, and a full day (T4, T5)

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Under the button, before release | `[id].astro`, `.shelf-line` | You pay at the counter. Ask there what is on the shelf. | You pay at the counter, once it is out. | 1 line. This: 39 | There is no shelf to ask about yet. On the day the last words go. Items of the set in the list: ‹See what is here now›, as today. A set that is out: no change |
| Above the boxes, one product | `[id].astro` | Open one to see what is in it. | (goes) | | It is open already. Two products or more: no change |
| Volume Vortex, counts | `product.js` | Set of 125 standard types (OSR 7, RR 12, ...) and 130 parallel types (SEC 4, ...) / includes a total of 25 holomem | **125** card types in the whole set / **130** parallel versions / **25** holomem in the whole set | wraps | Nobody new knows the codes, and nobody may read it as one pack |
| Bouncer Bound, EB-06, OP-19, counts | `product.js` | includes a total of 24 holomem / Set of ‹67+1› card types | **24** holomem in the whole set / **‹67+1›** card types in the whole set | wraps | The same |
| A day card, a night it leaves out is the first of the day | `events.js` | +2 more | +2 more from ‹2pm›; +2 more once all it leaves out have begun | not shown there | The two named begin at 7pm, and the afternoon looked empty |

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
| `hololive-diva-fever` | Hololive: Diva Fever \| Mulligan Games | Hololive: Diva Fever, released Nov 20, 2026. Ask us to hold one at Mulligan Games in Warminster, and pay at the counter. | 37 / 120 | A Hololive booster set with 125 card types. |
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
| Commander: four players, 100-card decks; EDH is the same game; cEDH is Commander played to win; FNM is Friday Night Magic | Rules and names of the game, not a store fact | Sure |
| Draft, Standard, Pauper, Premodern (1995 to 2003): the plain lines | Rules of the format, not a store fact | Sure |
| Deck Building and Learn to Play: what each is for | Their names in `src/data/events.json` and nothing more | Likely |
| Diva Fever: 125 card types ("125 types + Parallel Cards" there) | https://en.hololive-official-cardgame.com/products/post/diva-fever/, read Dec 22, 2026 | Sure |
| Damage-counter dice in the Delta Reign Elite Trainer Box, no number | https://www.pokemon.com/us/news/pokemon-tcg-mega-evolution-delta-reign-product-showcase, read Dec 22, 2026 | Sure that the page gives none. Shops say six; that is not the publisher |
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
| Your email, seat | The store can reach you here about your seat, but no automatic receipt comes. | We write to you here if the night changes. |
| Your email, want list | the same | We write to you here if we have it. |
| Your email, sell | the same | We write to you here if we have a question. |
| Your email, message | the same | We answer here. |
| Seat sent, third line | Heard nothing? Still held. Check our Instagram before you travel. | We write to ‹sam@example.com› if the night changes. |
| Waitlist sent, lines 2 and 3 | No seat yet: the store moves people up by hand. / Heard nothing? Message us on Instagram before you come, or ask at the counter. | If a seat opens we write to ‹sam@example.com›, in the order people signed up. / If ‹3› seats open we write to ‹sam@example.com›, in the order people signed up. (no line 3) |
| Hold sent, lines 2 and 3 | Not held yet: it is yours once somebody at the store says so. / Heard nothing? Message us on Instagram before you make a trip, or ask at the counter. | We write to ‹sam@example.com› when it is put aside. (no line 3) |
| Want list sent, lines 2 and 3 | Nobody has checked the shelf yet. / Heard nothing? Message us on Instagram before you make a trip, or ask at the counter. | We write to you if we have it. Want to know today? Ask at the counter. |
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

- The refused-seat text is one for every cause. A second sign-up with the same email is stored like any other (D40), so a refusal says nothing about who is on the list.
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
| The plain line of each night | For ages ‹10› and up. A parent can stay. | Which nights can children join, from what age, and can a parent stay? A parent on the jury missed this most |
| Visit: getting here | One line on parking, one on children | Where do people park, and can children come alone? |
| Phone and email | (nothing today) | Which ones may we publish? |
