# Words for the managers’ screens

Words for order 06. Read at commit `f774811` on Dec 22, 2026.

- ‹ › marks a value the page fills in. "Words now" is the piece of the old text to search for, not always the whole line.
- "Most letters" was measured in Chrome at 390 px wide with the site's own fonts: what fits in the lines that slot has room for. "Longest" is the longest real text, counted.
- A line that is not here stays as it is.
- `(05e)` means the part comes with order 05e.
- File names after the first are in the same folder.

## Rulings these lines follow

- **Off the website** replaces Hide, Show and Hidden everywhere: buttons, state words, questions, results and the log.
- **Cancelled is not off:** players still see a cancelled night. Its button back is "Bring this night back".
- **Nobody is emailed** stays in every question and result where somebody could think it.
- Questions name the thing and what happens. The answers say the outcome, never Yes or OK.

## Words used on every screen

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Hide, on a night, a weekly night, an item, a sale | `design/site/admin/js/night.js, events.js, shop.js, sales.js` | 'Hide' | Take off the website | 41 in 1 line. Longest: 20 | D31. Says where it goes from |
| Show, the same four | `design/site/admin/js/night.js, events.js, shop.js, sales.js` | 'Show' | Put it back on the website | 45 in 1 line. Longest: 26 | Same |
| State word of a hidden row | `design/site/admin/js/words.js` | 'Hidden' | Off the website | 51 in 1 line. Longest: 15 | One name for one thing. Also the choice in the Show list on Shop items |
| Wear | `design/site/admin/js/words.js` | Lightly played | Near mint, Light play, Medium play, Heavy play, Damaged | 42 in 1 line. Longest: 11 | The public pages say Light play. Same card, same words. Also the hidden names in admin/shop/index.html |
| Money typed in a way we cannot read | `design/site/admin/js/ui.js` | Money as 3, 3.5 or $3.50 | Type it as 3, 3.5 or $3.50 | 107 in 2 lines. Longest: 26 | Says what to do. Also in shop.js |
| Empty field that must be filled | `public/js/rules.js` | Required | Fill this in | 134 in 2 lines. Longest: 12 | Says what to do |
| Wrong date | `public/js/rules.js` | Date as YYYY-MM-DD | Pick a date | 102 in 2 lines. Longest: 11 | The field is a date picker |
| Wrong time | `public/js/rules.js` | Time as HH:MM, 00:00 to 23:59 | Pick a time | 107 in 2 lines. Longest: 11 | Same |
| Wrong link | `public/js/rules.js` | Link must start with https:// | Start the link with https:// | 115 in 2 lines. Longest: 28 | No "must" |
| Last day before the first | `public/js/rules.js` | Must not be before the start | Pick the first day or later | 111 in 2 lines. Longest: 27 | Same |
| Seats of one night below the people signed up | `src/admin/index.js` |  already signed up | Not below ‹9›, the people signed up | 94 in 2 lines. Longest: 34 | Same words as the help line. Seats, not rows, after 08c: "Not below 9, the seats taken" |

## Today and Events

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Count of a week | `design/site/admin/js/events.js` | 'night') | ‹14› events, ‹1› cancelled | 102 in 2 lines. Longest: 22 | As on the public page |
| No coming nights | `design/site/admin/js/events.js` | No nights are coming up. | Nothing is coming up. | 87 in 2 lines. Longest: 21 | Same |
| Notes, tag | `design/site/admin/events/index.html` | Shown on the website | Shown on the website (only once it is) / Only managers see this | 27 in 1 line. Longest: 22 | No public page shows notes today. Until the coder adds them, the tag is false |
| Weekly form, top | `design/site/admin/js/events.js` | The day cannot change: hide this night and add a new one. | Changes reach every coming date, except dates somebody changed by hand. The day cannot change: take this night off the website and add a new one. | 232 in 5 lines. Longest: 145 | New name for hide |
| The same, from the server | `src/admin/index.js` | The day cannot change. Hide this night and add a new one. | The day cannot change. Take this night off the website and add a new one. | 88 in 2 lines. Longest: 73 | Same |
| Weekly night, take off: question | `design/site/admin/js/events.js` | 'Hide ' | Take ‹Pre-Modern Weekly› off the website? | 78 in 3 lines. Longest: 52 | Same |
| ... its text | `design/site/admin/js/events.js` |  will leave the website | ‹4 coming dates› leave the website, with ‹4 people› signed up. They are not emailed. | 247 in 6 lines. Longest: 81 | Same facts. Names and Copy emails stay under it |
| ... its second text | `design/site/admin/js/events.js` | Showing it again later also shows dates you hid one by one | Putting it back also brings back dates you took off one by one‹ (Jan 6)›. To call off a single night, open that night and cancel it instead. | 280 in 6 lines. Longest: 149 | Same |
| ... its answers | `design/site/admin/js/events.js` | 'Hide every ' | Take every ‹Thursday› off / Leave it on | 29 in 1 line. Longest: 24 | Outcome words |
| Weekly night, put back: question | `design/site/admin/js/events.js` |  again? | Put ‹Pre-Modern Weekly› back on the website? | 85 in 3 lines. Longest: 55 | Same |
| ... its text | `design/site/admin/js/events.js` | All its coming dates go back on the website, also dates hidden one by one. | All its coming dates go back on the website, also dates taken off one by one. | 278 in 6 lines. Longest: 77 | Same. The sentence on cancelled dates stays |
| ... its answers | `design/site/admin/js/events.js` | Show every date | Put every date back / Leave it off | 29 in 1 line. Longest: 19 | Same |
| Line under a weekly night that is off | `design/site/admin/js/events.js` | Hidden: none of its dates are on the website. | Off the website, with all its dates. | 110 in 2 lines. Longest: 36 | Same |
| Result, off / back | `design/site/admin/js/events.js` | Hidden, with its coming dates. | Off the website, with its coming dates. / Back on the website, every coming date. | 119 in 3 lines. Longest: 39 | Same |
| Fewer seats than people: question | `design/site/admin/js/events.js` | Fewer seats than people? | Save ‹12 seats› for the other dates? | 83 in 3 lines. Longest: 34 | 08c skips the full dates, so the old question asked about something that no longer happens |
| ... its text | `design/site/admin/js/events.js` |  is less than the people already signed up. Nobody is removed or emailed. | ‹Jan 6 and Jan 13› have more people than that, so they keep the seats they have. Nobody is removed or emailed. | 258 in 6 lines. Longest: 116 | Same. The lists of names and Copy emails can go: nobody loses a seat |

## One night, open

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Cancel: question, text | `design/site/admin/js/night.js` |  The website will show Cancelled. Nobody is emailed, so write to them yourself. | ‹9 people› signed up‹, for 12 seats›. The website will show Cancelled. Nobody is emailed, so write to them yourself. | 274 in 6 lines. Longest: 113 | Protected line, kept. Seats are named only when they differ from people |
| Ready message (Copy a message) | `(05e)` | (new) | ‹Draft› on ‹Saturday, Dec 26 at 6pm› is cancelled. The rest of the week is on our website. Mulligan Games, Warminster | not measured | No reason and no refund: the store adds that. Without a time: "on Saturday, Dec 26 is cancelled" |
| Put back after cancelling, button | `design/site/admin/js/night.js` | Put it back on | Bring this night back | 32 in 1 line. Longest: 21 | "Put it back on the website" is now the other button. Result "Back on" stays |
| Take off: question | `design/site/admin/js/night.js` | 'Hide ' | Take ‹Draft› off the website? | 78 in 3 lines. Longest: 52 | D31 |
| ... its text | `design/site/admin/js/night.js` |  A hidden night disappears from the website, so they will not see that it is off. To tell them, cancel it instead. | ‹9 people› signed up. The night disappears, so they will not see that it is off. To show them, cancel it instead. | 281 in 6 lines. Longest: 112 | "Tell" sounded like an email |
| ... its answers | `design/site/admin/js/night.js` | Hide this night | Take it off / Leave it on | 35 in 1 line. Longest: 11 | Outcome words |
| Result, off / back | `design/site/admin/js/night.js` | It is off the website.  | Off the website: Players do not see it any more. / Back on the website: Players see it again. | 23 in 1 line. Longest: 15 | Bold word first, then the sentence |
| Line under a night that is off | `design/site/admin/js/night.js` | Hidden: players do not see this night at all. | Off the website: players do not see this night at all. | 109 in 2 lines. Longest: 54 | Same |
| Move up: text, seats free | `design/site/admin/js/night.js` | They get a seat. It cannot be undone, and nobody is emailed. | ‹Cal› gets ‹a seat / 2 seats›. It cannot be undone, and nobody is emailed. | 263 in 6 lines. Longest: 68 | Parties of 2 to 4 now |
| Move up: text, no seats free | `design/site/admin/js/night.js` |  are taken, so this makes  | All ‹28 seats› are taken, so this makes ‹30›. It cannot be undone, and nobody is emailed. | 270 in 6 lines. Longest: 85 | With the third answer: Remove someone first (05e) |
| Remove: text | `design/site/admin/js/night.js` | Their name and email are deleted for good. It cannot be undone, and they are not emailed. | no change. Added here: Their name is deleted for good. It cannot be undone. | 264 in 6 lines. Longest: 52 | A walk-in has no email |
| Removed, a seat is free | `design/site/admin/js/night.js` |  A seat is free: move somebody up from the waitlist below. |  A seat is free: move somebody up from Waiting. | 265 in 6 lines. Longest: 72 | Waiting stands above now, not below |

## Inbox

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Nothing new | `design/site/admin/js/inbox.js` | All answered. Nothing is waiting. | Nothing is waiting. | 90 in 2 lines. Longest: 19 | Done is not the same as answered |

## Shop items and Sales

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Under Quantity, a single at 0 | `design/site/admin/js/shop.js` | At 0 a single is off the website. | At 0 a single leaves the website by itself. | 101 in 2 lines. Longest: 43 | Not the same as Take off the website |
| Item off / back | `design/site/admin/js/shop.js` | Hidden. It is off the website. | Off the website. / Back on the website. | 125 in 3 lines. Longest: 20 | D31 |
| Release page, help | `design/site/admin/shop/index.html` | Lists it on that release on the website. | Also lists it on that set’s own page. | 113 in 2 lines. Longest: 37 | Plainer |
| Sales page, right column | `design/site/admin/sales/index.html` | It comes and goes by itself. | A running sale shows on the website from its first day to its last. It comes and goes by itself. | 274 in 5 lines. Longest: 96 | "Between" left out the first and last day |
| Sale line, preview | `design/site/admin/js/sales.js` | until  | ‹details.› Until ‹Jan 2›. | not measured | As on the public pages |
| Sale off / back | `design/site/admin/js/sales.js` | Hidden. It is off the website. | Off the website. / Back on the website, on its own dates. | 128 in 3 lines. Longest: 38 | Same |

## Log

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Taken off / put back | `design/site/admin/js/words.js` | 'Hid ' | Took ‹Draft› off the website. / Put ‹Draft› back on the website. | not measured. Longest: 67 | D31 |
| Back after cancelling | `design/site/admin/js/words.js` | 'Put ' | Brought ‹Draft on Sat, Dec 26› back after cancelling. | not measured. Longest: 76 | Else two different acts read the same |
| What it keeps | `design/site/admin/log/index.html` | It keeps the last 500. Inbox lines give a number and no name, on purpose. | It shows the last 500, from the last 180 days. Inbox lines give a number and no name, on purpose. | 248 in 5 lines. Longest: 97 | src/worker.js deletes lines after 180 days |

## New parts (05e), drafts until your list of slots arrives

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Add a person: button / heading | `(05e)` | (new) | Add a person | 38 in 1 line. Longest: 12 | For somebody at the counter or on the phone |
| Fields | `(05e)` | (new) | Name / How many seats | not measured. Longest: 14 | Same words as the public form |
| More than the seats | `(05e)` | (new) | This makes ‹17› of ‹16›. You can still add them. | 100 in 2 lines. Longest: 44 | Says that it is allowed |
| Button, result | `(05e)` | (new) | Add them / ‹Ada› has ‹a seat›. | 119 in 3 lines. Longest: 23 | No email exists, so none is mentioned |
| Where the email stands | `(05e)` | (new) | Added here | 87 in 2 lines. Longest: 10 | 05e |
| Hours tab, first line | `(05e)` | (new) | For one date: closed, or other hours than usual. | 252 in 5 lines. Longest: 48 | What the form is for |
| Fields and button | `(05e)` | (new) | Date / Closed / Open from / to / Save | not measured. Longest: 9 | Plain |
| Before saving, nights fall outside | `(05e)` | (new) | ‹2 nights› on ‹Dec 31› fall outside these hours. The website will show them as Cancelled. Nobody is emailed, so open each night to copy the emails. | 261 in 6 lines. Longest: 143 | Order 05e.3 |
| ... its answers | `(05e)` | (new) | Save these hours / Go back | 27 in 1 line. Longest: 16 | Outcome words |
| Take the date back: link, result | `(05e)` | (new) | Use usual hours / Nights on this date go back to normal. | 116 in 3 lines. Longest: 38 | 05e |
| Today, own hours | `(05e)` | (new) | Today only: ‹noon to 5pm›. / Closed today. | not measured. Longest: 28 | Beside the date |
| Bcc line | `(05e)` | (new) | Paste them into Bcc, so players do not see each other’s addresses. | 267 in 6 lines. Longest: 66 | 05e |
| Put aside: button, field | `(05e)` | (new) | Put aside until | 35 in 1 line. Longest: 15 | 05e |
| Put aside: result | `(05e)` | (new) | Put aside until ‹Jan 2›. Nobody is emailed. Copy the email to tell them. | 132 in 3 lines. Longest: 71 | 05e |
| Put aside: date has passed | `(05e)` | (new) | This date has passed. Put it back on the shelf, or pick a new date. | 108 in 2 lines. Longest: 67 | What to do |
| Sales form | `(05e)` | (new) | This does not change any price. Prices are under Shop items. | 99 in 2 lines. Longest: 60 | 05e |
| Log, find / item, link | `(05e)` | (new) | Find / Changes to this item | 41 in 1 line. Longest: 20 | 05e |

## Lines that go

- `night.js`: "‹N› older sign-ups not in this list. It holds the newest 200." After order 08c the list holds everybody.

## Lines that state a fact, and where it comes from

| Fact on the screen | Source |
|---|---|
| Nobody is emailed; this page emails nobody | `src/worker.js` and `src/admin/index.js`: neither sends mail |
| The log shows the last 500, from 180 days | `src/worker.js` deletes older lines; 500 is the screen's own text |
| Inbox lines give a number and no name | `design/site/admin/js/words.js` |
| Up to 500 seats; up to 100 letters in a title | `public/js/rules.js` |
| Demo: changes stay in this browser | `design/site/admin/js/ui.js` |

## For the coder

- **Notes:** the field says "Shown on the website", but no public page prints it (searched `design/site/js`, `public/js` and `src/pages`). Either show notes on the public list or use the second tag. A manager who types "bring a deck" there believes players can read it.

## Waiting for the owner

| Sentence | It could say | The question |
|---|---|---|
| Ready message for a cancelled night | One more line on money or a new date | When a night is cancelled, what do you tell people who planned to come? |
| Put aside until ‹date› | A date filled in for you | How long do you keep something aside? |
| Nothing is waiting. | A line on how fast to answer | Who looks at the inbox, and how often? |
| Near mint to Damaged | Your own words | Are these the five grades you use at the counter? |
