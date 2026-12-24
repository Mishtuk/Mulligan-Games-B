# Design: managers' screens

Drawn on 2026-12-22 (orders 05c and 05e), on the real back end since order 12. This file says what is there; when it and the pages in `src/pages/admin/` differ, the pages win.
Users: shop staff with a phone in one hand and a customer in front of them, sometimes the counter computer. Hard rules 1, 2, 3 and 13 of CONTEXT.md apply.

## Files

| File | What |
|---|---|
| `src/layouts/Admin.astro` | The shell of all six pages: logo, theme button, areas, "Signed in as ...". One place for what was "shared shell" |
| `src/pages/admin/index.astro`, `events/`, `shop/`, `sales/`, `inbox/`, `log/` | One page each, at `/admin/...`. Built with nothing from the database in them |
| `src/pages/admin/_night.astro`, `_hours.astro` | The two panes used by more than one page. `_hours.astro` also hands the scripts the usual hours and the unconfirmed dates |
| `src/styles/admin.css` | Loads after `site.css`. Uses its type, inks, paper, buttons, fields and messages; adds rows, panes and the area bar |
| `public/js/admin/ui.js` | Page building (`h()`, text only), the back end (`../api.js`), messages, questions, panes, forms, drafts, and the demo bar when the demo answers |
| `public/js/admin/late.js` | Notes of a price or quantity whose answer has not come: what is sent again, and what is asked about |
| `public/js/admin/words.js` | Money, dates, chips, the website's word for a night, and the log's sentences. No page code |
| `public/js/admin/night.js` | One night, open, with Add a person. Used by Today and Events |
| `public/js/admin/hours.js` | Closed or other hours on a date. Used by Events, and by Today for its first line |
| `public/js/admin/today.js` ... `log.js` | One per page |
| `test/admin-pages.test.mjs`, `test/admin-screens.test.mjs`, `test/admin-run.test.mjs` | What may never be in these pages; the words, money, notes and the Inbox number; the scripts themselves, run without a browser |

The forms and the back end both call `check()` from `public/js/rules.js`, so a limit lives in one place.

## Look
- Site's type, inks and black table (light: its pale blue). Lists are flat rows on one strip of paper with a slightly cut edge.
- No fan, tilt, shuffle, rotation, picture or chart. Only the logo is an image. Movement: a colour block grows a little under the pointer, the fold arrow turns, the theme button swaps sun and moon. None under reduced motion.
- Orange = add. Red = takes something away from players. Black = everything else that is the main button. Underlined brown = quiet action.
- A state is always a word. Open is plain text; Full yellow, Waiting blue, Cancelled and Outside hours red, Off the website black add a colour to the word.
- Text 16px or more, targets 48px or more, contrast 4.5:1 or more in both themes.

## Shell
- "See the website" opens the page that shows what is changed here: Events to Events, Shop to Singles, all others to Home.
- **Phone and tablet:** demo bar, logo, "See the website", theme button, page title with its Add button, the list, and a bar of six words at the bottom: Today, Events, Shop, Sales, Inbox (with the number waiting), Log. All six fit at 320px, so there is no "More" menu.
- **From 64rem (1024px):** three columns. Areas down the left, the list in the middle, and what you open on the right, beside the list and not over it. When nothing is open the right column holds something useful: Today's three buttons and inbox counts, Hours and the weekly nights, the add form (Shop, Sales), Put aside and Done (Inbox), the filters (Log).
- Widths are container queries, so doubled text gets the phone layout. There the bottom bar stops sticking.
- "Signed in as ..." closes each page, with Sign out beside it: a link to Cloudflare's own sign-out, which first takes half-typed forms out of the tab. It is not there in the preview. There is no sign-in page of ours.
- Skip link, one `h1`, landmarks, and the site's focus ring.

## Screens
1. **Today.** Date and hours; a date with its own hours says so, then the usual ones. A line with the number of dates that need hours, to the first of them; none, no line. Tonight's nights: time, title, seats taken, words. Three buttons: Add a single, Add an event, Add a sale; each opens its form with the cursor in it. On a phone they are one flat row above tonight's list, so the bar never covers them. Inbox counts by kind, each a link. Last five changes. A day with no nights names the next one.
2. **Events.** Weeks as folding groups: This week and Next week open, the following two shut, everything after "Later". Weekly nights and Hours are two more lists: three tabs on a phone, the right column on a computer. One form serves nights and weekly nights.
   **Hours:** each date nobody has confirmed is a row with Usual hours, Other hours and Closed. Usual hours confirms at once, unless a night would fall outside: then the form names it first, as it does for the other two. A day heading "Hours not confirmed" under Coming leads to its row, and the date there gets a yellow mark, as after each save. Every save looks first: a date somebody else has changed meanwhile is shown as it is now, and nothing is saved over it unasked. One form for any date: the same three choices, none chosen in advance, and a button that says what it does ("Close Thursday, Dec 24"). While typing it names the nights that fall outside and how many signed up. A saved date stays in its place, says its hours ("confirmed" when they are the usual ones) with Undo, links to each night that is off (its Copy emails is there), and has Change and Use usual hours; on a holiday the second is "Put back to not confirmed", because that is what it does.
   On a phone the big button follows the tab: Add an event, Add a weekly night, Change a date. On a computer the lists stand beside each other, and the other two have a link of their own.
3. **A night, open** (Today and Events). When, state, seats, fee. Buttons: Cancel this night, Add a person. Links: Change, Take off the website. The public words it has now. Waiting, with Move up, stands above Signed up. A name opens Email, Remove and, when others signed up after it, "Remove this and later sign-ups". An email that is on the night more than once says "Same email more than once". Counts are seats, not rows. Copy emails, with the Bcc line; on a night that is off, "Tell them yourself" stands on top with Copy a message.
   **Add a person:** name and 1 to 4 seats, for somebody at the counter. Seated at once, also over the seats, and it says so first ("This makes 17 of 16."). The row says "Added here" and has no email.
4. **Shop items.** Find, and Show (Everything, Singles, Sealed, Other, Sold out, Off the website). Each row has the price, the quantity with - and +, and Mark sold out. "Sold out" is only the tag of an item at 0, and there the action is Back in stock, which leads to the count. Price and count stand in the same place in every row. They save when you leave the field, press Enter, or stop tapping for 0.6 seconds; leaving the page sends whatever waits. Tapping the name opens the full form, which also takes the item off the website and links to its changes in the Log. A search with no match offers "Add it as a single" with the typed name.
5. **Sales.** Running now, Coming, Off the website (when there is one, whatever its dates, its title in grey), Ended. Each is drawn as the sale line on Home, then its dates and number of days, Change and Take off the website. The form says that a sale changes no price.
6. **Inbox.** Longest wait first; past 500 of a kind the 250 oldest and the 250 newest, with a line between them that says how many are left out; and the newest 200 done ones, everything already open: who, email, what they wrote, cards one per line (six, then "Show all"). Beside each card of a want list a link to Shop items says "In Shop items: 2", "Not in Shop items", or "Maybe in Shop items: Sol Ring" when a name with the line's first word in it is there but the rest of the line does not fit; it goes by the name and changes nothing. A "Maybe" says the same once the list is put aside, because it can be another card. One button each: Put aside until a date (want lists and holds; a week ahead to start with), Mark done for the rest. Put aside is a second list, soonest first, with "Date passed"; Done is the third. A passed date counts as waiting again. Filters: All, Want lists, Sell lists, Messages, Sign-ups. Sign-ups are grouped by night, and link to it.
7. **Log.** One sentence per change with the time and person, by day. Find looks for every word; filters: person, area. Read only, last 500. Inbox lines give a number and no name, on purpose, and the page says so.

## Adding ten singles
"Save and add another" keeps what it is, game, set and condition, clears name, price and foil, sets quantity to 1 and puts the cursor in Name. The form goes from what is on the card to what stays: Name, Price and Quantity, Condition with Foil, Game and Set. It asks for the condition; None is an answer. All of it, with both save buttons, is in view at 390x664 and 1366x625, also after "1 added"; the pane scrolls by itself only when messages or long text need more room. Enter saves from any field. A card is: name, Tab, price, Enter. "3 added. Last: ..." stands above the name, on one line: a long name is cut. New rows stay on top of the list until you leave.

## Asking and undoing
One action asks before, or offers Undo after. Never both, except the hours of a date. The second tap of a double tap does nothing once the button it was meant for is gone (`ui.js`).

| Action | What happens |
|---|---|
| Cancel a night, nobody signed up | Done at once, Undo |
| Cancel a night with sign-ups | Asks: names, "Nobody is emailed", Copy emails. Later: Put it back on |
| Take a night off the website, nobody signed up | Done at once, Undo |
| Take a night with sign-ups off | Asks, and suggests cancelling instead |
| Close a date or change its hours | Asks only when somebody signed up for a night that falls outside: nights, Copy emails. Always Undo |
| Confirm usual hours, use them again, put a date back to not confirmed | Done at once, Undo |
| Take a weekly night off, or put it back | Asks both ways: it reaches every date, and putting it back is not an exact way back |
| Weekly seats below the people signed up | Asks, names the dates that keep their seats |
| Price, quantity, sold out, an item or a sale off the website | Done at once, Undo. Older prices: Changes to this item |
| Add a person | Done at once. Way back: Remove, behind the name |
| Move up, remove a sign-up, delete an inbox row | Asks: it cannot be undone. Over the seats, Move up also offers "Remove someone first" |
| Remove this and later sign-ups | Asks: names, Copy emails, cannot be undone. Only who the question lists: who signs up meanwhile stays, and so does anybody added at the counter |
| Mark done, put aside | Done at once, Undo |
| Leave a half-typed form | Asks |
| Save a past date | Warns while typing, asks on save |
| Start the demo over | Asks |

A question opens at the bottom, with the focus on the answer that changes nothing.

## Messages
- They sit where the action was: in the row, or in the open pane under the facts. No toasts. Nothing covers a field, nothing disappears by itself, and the log or the row's state is the lasting record.
- Every message starts with a word: Cancelled, Back on, Added, Off the website, Not saved, Signed out.
- A hidden status line repeats them for screen readers. Failures are `role="alert"`.

| State | Words |
|---|---|
| Loading | "Loading events" in the list's place |
| Empty | A sentence and the add button |
| List failed | "Not loaded. Something went wrong on our side. Try again" |
| No connection | "No connection. Check your internet and try again. Try again" |
| Saving | The button says Saving and ignores a second press |
| Saved | A line in the row or pane that says what changed |
| Field wrong | Red line at the field; focus goes to the first one |
| Refused by the server | "Not saved", the reason, "What you typed is kept.", Try again. A reason about one field shows at that field |
| Signed out | "You were signed out. Reload to sign in." Typed text comes back after Reload: "Your text is back. It is not saved yet." |

Half-typed text is kept in the tab (`sessionStorage`) until it is saved or thrown away. Anything a player or manager typed is put on the page as text, never as HTML.

## Forms
- Labels above, help or error below, one main button that stays in view.
- Event form: fields, then "As the website shows it", drawn with the public row and its words (Hold a seat, Just come in, Register on TopDeck), changing as you type, with one line saying why.
- Notes carry the tag "Shown on the website". Date starts at today.
- Money takes 3, 3.5 or $3.50 and shows $3.50. Anything unclear, such as 3,50, is asked again.
- From 80% of a text limit the help line counts: "84 of 100 characters". The limits themselves are in `rules.js`.

## What the back end cannot do, and where the screen says so
| Fact | Where |
|---|---|
| Nothing emails anybody | Cancel, off the website, hours, move up and remove questions; their results; put aside; top of Inbox |
| Nothing but inbox rows and sign-ups can be deleted | There is no Delete anywhere else |
| Weekly changes skip dates changed by hand; the day cannot change | Top of the weekly form |
| A night outside a date's hours shows as Cancelled, and comes back with other hours | In the night, under its links |
| Putting a weekly night back also puts back dates taken off one by one; cancelled dates stay cancelled | Both weekly questions, with the dates |
| One date of a weekly night cannot move | Top of its form, which has no date field |
| Seats of one date cannot go below the people signed up | Under Seats, and the server's refusal at the field |
| An outside link turns sign-ups off | Under the link, in the preview, and a warning when people signed up here |
| Inbox lists only the newest 200 sign-ups; a night lists everybody | On a night in Inbox whose people are not all there |

## Demo
The yellow bar reads "Demo: changes stay in this browser. Nothing here reaches the store or its website." with Start over. The log names the person "you (demo)". The live build has no bar.

## Left out on purpose
Sign-in page, roles, staff list, photos, bulk paste, a releases screen, charts, duplicating an event, end times (the back end has none), replying from the inbox, repeating closed days, changing a sign-up, prices from a sale, a second Undo for old prices.
