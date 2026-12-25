# Words for the managers’ screens

File names here are from the old drawings, which order 13 deleted. They are in the git history.

Words for order 06. Read at commit `f774811` on Dec 22, 2026.

- ‹ › marks a value the page fills in. "Words now" is the piece of the old text to search for, not always the whole line.
- "Most letters" was measured in Chrome at 390 px wide with the site's own fonts: what fits in the lines that slot has room for. "Longest" is the longest real text, counted.
- A line that is not here stays as it is.
- The new slots of order 05e have a table of their own near the end, with limits at 320 and 390 px.
- File names after the first are in the same folder.

## Rulings these lines follow

- **Off the website** replaces Hide, Show and Hidden everywhere: buttons, state words, questions, results and the log.
- **Cancelled is not off:** players still see a cancelled night. Its button back is "Bring this night back".
- **Nobody is emailed** stays in every question and result where somebody could think it.
- Questions name the thing and what happens. The answers say the outcome, never Yes or OK.

## Words used on every screen

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Hide, on a night, a weekly night, an item, a sale | `admin/js/night.js, events.js, shop.js, sales.js` | 'Hide' | Take off the website | 41 in 1 line. Longest: 20 | D31. Says where it goes from |
| Show, the same four | `admin/js/night.js, events.js, shop.js, sales.js` | 'Show' / Put it back on the website | Put back on the website | 24 in 1 line at 320, beside Change. Longest: 23 | Same. Without "it", so it fits at 320 and reads like the one above |
| State word of a hidden row | `admin/js/words.js` | 'Hidden' | Off the website | 51 in 1 line. Longest: 15 | One name for one thing. Also the choice in the Show list on Shop items |
| Wear | `admin/js/words.js` | Lightly played | Near mint, Light play, Medium play, Heavy play, Damaged | 42 in 1 line. Longest: 11 | The public pages say Light play. Same card, same words. Also the hidden names in admin/shop/index.html |
| Money typed in a way we cannot read | `admin/js/ui.js` | Money as 3, 3.5 or $3.50 | Type it as 3, 3.5 or $3.50 | 107 in 2 lines. Longest: 26 | Says what to do. Also in shop.js |
| Empty field that must be filled | `public/js/rules.js` | Required | Fill this in | 134 in 2 lines. Longest: 12 | Says what to do |
| Wrong date | `public/js/rules.js` | Date as YYYY-MM-DD | Pick a date | 102 in 2 lines. Longest: 11 | The field is a date picker |
| Wrong time | `public/js/rules.js` | Time as HH:MM, 00:00 to 23:59 | Pick a time | 107 in 2 lines. Longest: 11 | Same |
| Wrong link | `public/js/rules.js` | Link must start with https:// | Start the link with https:// | 115 in 2 lines. Longest: 28 | No "must" |
| Last day before the first | `public/js/rules.js` | Must not be before the start | Pick the first day or later | 111 in 2 lines. Longest: 27 | Same |
| Seats of one night below the people signed up | `src/admin/index.js` |  already signed up | Not below ‹9›, the people signed up | 94 in 2 lines. Longest: 34 | Same words as the help line. Seats, not rows, after 08c: "Not below 9, the seats taken" |

## Today and Events

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Count of a week | `admin/js/events.js` | 'night') | ‹14› events, ‹1› cancelled | 102 in 2 lines. Longest: 22 | As on the public page |
| No coming nights | `admin/js/events.js` | No nights are coming up. | Nothing is coming up. | 87 in 2 lines. Longest: 21 | Same |
| Notes, tag | `admin/events/index.html` | Shown on the website | no change | 27 in 1 line. Longest: 20 | True once order 09 shows them (D32) |
| Notes, help | `admin/events/index.html` | Up to 500 characters. | Players read this under the event on Events, so keep it short. Up to 500 characters. | 102 in 2 lines. Longest: 84 | D32. On the weekly form too |
| Weekly form, top | `admin/js/events.js` | The day cannot change: hide this night and add a new one. | Changes reach every coming date, except dates somebody changed by hand. The day cannot change: take this night off the website and add a new one. | 232 in 5 lines. Longest: 145 | New name for hide |
| The same, from the server | `src/admin/index.js` | The day cannot change. Hide this night and add a new one. | The day cannot change. Take this night off the website and add a new one. | 88 in 2 lines. Longest: 73 | Same |
| Weekly night, take off: question | `admin/js/events.js` | 'Hide ' | Take ‹Pre-Modern Weekly› off the website? | 78 in 3 lines. Longest: 52 | Same |
| ... its text | `admin/js/events.js` |  will leave the website | ‹4 coming dates› leave the website, with ‹4 people› signed up. They are not emailed. | 247 in 6 lines. Longest: 81 | Same facts. Names and Copy emails stay under it |
| ... its second text | `admin/js/events.js` | Showing it again later also shows dates you hid one by one | Putting it back also brings back dates you took off one by one‹ (Jan 6)›. To call off a single night, open that night and cancel it instead. | 280 in 6 lines. Longest: 149 | Same |
| ... its answers | `admin/js/events.js` | 'Hide every ' | Take every ‹Thursday› off / Leave it on | 29 in 1 line. Longest: 24 | Outcome words |
| Weekly night, put back: question | `admin/js/events.js` |  again? | Put ‹Pre-Modern Weekly› back on the website? | 85 in 3 lines. Longest: 55 | Same |
| ... its text | `admin/js/events.js` | All its coming dates go back on the website, also dates hidden one by one. | All its coming dates go back on the website, also dates taken off one by one. | 278 in 6 lines. Longest: 77 | Same. The sentence on cancelled dates stays |
| ... its answers | `admin/js/events.js` | Show every date | Put every date back / Leave it off | 29 in 1 line. Longest: 19 | Same |
| Line under a weekly night that is off | `admin/js/events.js` | Hidden: none of its dates are on the website. | Off the website, with all its dates. | 110 in 2 lines. Longest: 36 | Same |
| Result, off / back | `admin/js/events.js` | Hidden, with its coming dates. | Off the website, with its coming dates. / Back on the website, every coming date. | 119 in 3 lines. Longest: 39 | Same |

## One night, open

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Put back after cancelling, button | `admin/js/night.js` | Put it back on | Bring this night back | 32 in 1 line. Longest: 21 | "Put back on the website" is now the other button. Result "Back on" stays |
| Take off: question | `admin/js/night.js` | 'Hide ' | Take ‹Draft› off the website? | 78 in 3 lines. Longest: 52 | D31 |
| ... its text | `admin/js/night.js` |  A hidden night disappears from the website, so they will not see that it is off. To tell them, cancel it instead. | ‹9 people› signed up. The night disappears, so they will not see that it is off. To show them, cancel it instead. | 281 in 6 lines. Longest: 112 | "Tell" sounded like an email |
| ... its answers | `admin/js/night.js` | Hide this night | Take it off / Leave it on | 35 in 1 line. Longest: 11 | Outcome words |
| Result, off / back | `admin/js/night.js` | It is off the website.  | Off the website: Players do not see it any more. / Back on the website: Players see it again. | 23 in 1 line. Longest: 15 | Bold word first, then the sentence |
| Line under a night that is off | `admin/js/night.js` | Hidden: players do not see this night at all. | Off the website: players do not see this night at all. | 109 in 2 lines. Longest: 54 | Same |
| Move up: text, seats free | `admin/js/night.js` | They get a seat. It cannot be undone, and nobody is emailed. | ‹Cal› gets ‹a seat / 2 seats›. It cannot be undone, and nobody is emailed. | 263 in 6 lines. Longest: 68 | Parties of 2 to 4 now |
| Remove: text | `admin/js/night.js` | Their name and email are deleted for good. It cannot be undone, and they are not emailed. | no change. Added here: Their name is deleted for good. It cannot be undone. | 264 in 6 lines. Longest: 52 | A walk-in has no email |
| Removed, a seat is free | `admin/js/night.js` |  A seat is free: move somebody up from the waitlist below. |  A seat is free: move somebody up from Waiting. | 265 in 6 lines. Longest: 72 | Waiting stands above now, not below |

## Inbox

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Nothing new | `admin/js/inbox.js` | All answered. Nothing is waiting. | Nothing is waiting. | 90 in 2 lines. Longest: 19 | Done is not the same as answered |

## Shop items and Sales

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Under Quantity, a single at 0 | `admin/js/shop.js` | At 0 a single is off the website. | At 0 a single leaves the website by itself. | 101 in 2 lines. Longest: 43 | Not the same as Take off the website |
| Item off / back | `admin/js/shop.js` | Hidden. It is off the website. | Off the website. / Back on the website. | 125 in 3 lines. Longest: 20 | D31 |
| Release page, help | `admin/shop/index.html` | Lists it on that release on the website. | Also lists it on that set’s own page. | 113 in 2 lines. Longest: 37 | Plainer |
| Sales page, right column | `admin/sales/index.html` | It comes and goes by itself. | A running sale shows on the website from its first day to its last. It comes and goes by itself. | 274 in 5 lines. Longest: 96 | "Between" left out the first and last day |
| Sale line, preview | `admin/js/sales.js` | until  | ‹details.› Until ‹Jan 2›. | not measured | As on the public pages |
| Sale off / back | `admin/js/sales.js` | Hidden. It is off the website. | Off the website. / Back on the website, on its own dates. | 128 in 3 lines. Longest: 38 | Same |

## Log

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Taken off / put back | `admin/js/words.js` | 'Hid ' | Took ‹Draft› off the website. / Put ‹Draft› back on the website. | not measured. Longest: 67 | D31 |
| Hours of a date taken back / put back | `words.js` | ‹Thu, Dec 24› has its usual hours again. | ‹Thu, Dec 24› no longer has its own hours. / Set ‹Thu, Dec 24› to ‹closed›. | not measured. Longest: 41 | A holiday goes back to not confirmed, not to its usual hours. Set again, it says what the day is now, as the first time |
| Back after cancelling | `admin/js/words.js` | 'Put ' | Brought ‹Draft on Sat, Dec 26› back after cancelling. | not measured. Longest: 76 | Else two different acts read the same |
| What it keeps | `admin/log/index.html` | It keeps the last 500. Inbox lines give a number and no name, on purpose. | It shows the last 500, from the last 180 days. Inbox lines give a number and no name, on purpose. | 248 in 5 lines. Longest: 97 | src/worker.js deletes lines after 180 days |

## The new slots (order 05e, final)

Limits from `.work/05e/report.md`; some are the designer's estimates. A longer text wraps, nothing is cut off.

### The two questions a busy person must read

| Slot | File | Words now | New words | Most letters at 320 / 390 | Why |
|---|---|---|---|---|---|
| Cancel a night: question | `admin/js/night.js` | Cancel ‹Draft›? | no change | wraps | Good |
| ... its text | `admin/js/night.js` | ‹9 people signed up›. The website will show Cancelled. Nobody is emailed, so write to them yourself. | The website will show Cancelled, with ‹9 people signed up and 2 waiting›. Nobody is emailed, so write to them yourself. | 144 / 176 in 4 lines. Longest: 117 | Two sentences. Names and Copy emails stay under it |
| ... its answers | `admin/js/night.js` | Cancel this night / Keep it | no change | not measured | Good |
| Close or change a date: question | `admin/js/hours.js` | Close ‹Friday, Jan 1›? / Change ‹Friday, Jan 1›? | no change | wraps | Good |
| ... its text | `admin/js/hours.js` | ‹11 people have› signed up. The website will show their night as Cancelled. Nobody is emailed, so write to them yourself. | The website will show ‹these nights› as Cancelled, with ‹11 people› signed up or waiting. Nobody is emailed, so write to them yourself. | 144 / 176 in 4 lines. Longest: 131 | Two sentences. "this night" for one. The number counts the waitlist too |
| ... its answers | `admin/js/hours.js` | Close that day / Save these hours / Go back | no change | 16 / 22 in 1 line. Longest: 16 | Good |

### One night

| Slot | File | Words now | New words | Most letters at 320 / 390 | Why |
|---|---|---|---|---|---|
| Second button, small form heading | `admin/js/night.js` | Add a person | no change | 12 beside the first button at 390; heading 34 / 41 | Good |
| Small form, button and link | `admin/js/night.js` | Add / Never mind | no change | 10 / 16; 21 / 28 | Good |
| Over the seats | `admin/js/night.js` | This makes 17 of 16. | This makes ‹17› of ‹16›. You can still add them. | 68 / 83 in 2 lines. Longest: 44 | Says that it is allowed |
| Row without an email | `admin/js/night.js` | Added here | no change | 34 / 41 | Good |
| Behind a name | `admin/js/night.js` | Email / Remove | no change | 21 / 28 each | Good |
| Under Copy emails | `admin/js/ui.js` | Paste them into Bcc, so players do not see each other’s addresses. | no change | 121 / 148 in 3 lines. Longest: 66 | Good |
| People without an email | `admin/js/night.js` | No email for ‹Ada and Cal›. | no change | free | Good |
| Heading on a night that is off | `admin/js/night.js` | Tell them yourself | no change | 34 / 41. Longest: 18 | Good |
| Link | `admin/js/ui.js` | Copy a message | no change | 16 / 23. Longest: 14 | Good |
| The message | `admin/js/night.js` | ‹Draft on Saturday, Dec 26 at 6pm› is cancelled. Mulligan Games | ‹Draft› on ‹Saturday, Dec 26 at 6pm› is cancelled. Our other nights are on the website. Mulligan Games, Warminster | free. Longest: 110 | Says where to look next. No reason and no refund: the store adds that. Without a time: "on ‹Saturday, Dec 26› is cancelled" |
| Move up, over the seats | `admin/js/night.js` | This makes 29 of 28 seats. They get a seat. It cannot be undone, and nobody is emailed. | This makes ‹30› of ‹28 seats›. ‹Cal› gets ‹2 seats›. It cannot be undone, and nobody is emailed. | 144 / 176 in 4 lines. Longest: 88 | Names the person |
| Move up, third answer | `admin/js/night.js` | Remove someone first | Make room first | 18 / 26 in 1 line. Longest: 15 | It was too long at 320. It leads to the people with a seat; nobody is removed by it |
| Chip, and what it means | `admin/js/night.js` | Outside hours / It is outside the hours of ‹Jan 1›, so players see it as Cancelled. With other hours it comes back by itself. | no change | 10 / 18, else below the date; 162 / 198 in 4 lines | Good |
| Button when outside the hours | `admin/js/night.js` | Change the hours | no change | 24 / 30. Longest: 16 | Good |

### Events and Hours

| Slot | File | Words now | New words | Most letters at 320 / 390 | Why |
|---|---|---|---|---|---|
| Three tabs | `admin/events/index.html` | Coming nights / Weekly nights / Hours | Coming / Weekly / Hours | all three on one line at 320, says the designer | Hours fell to a second line. The headings of the lists stay |
| Hours, link on top and form title | `admin/events/index.html` | Close or change a date | no change | 34 / 42 in 1 line; title 16 / 21 a line, 2 lines | Good |
| Hours, nothing set | `admin/js/hours.js` | Every coming date has its usual hours. | no change | 72 / 89 in 2 lines. Longest: 38 | Good |
| Choice on the form | `admin/events/index.html` | That day: Closed / Open at other times | no change | 28 / 36 together. Longest: 25 | Good |
| Usual hours | `admin/js/hours.js` | ‹Friday, Jan 1›. Usually ‹2pm to midnight›. | no change | 81 / 99 in 2 lines. Longest: 41 | Good |
| Nights that fall out | `admin/js/hours.js` | The website will show these nights as Cancelled. Nobody is emailed. | no change | 108 / 132 in 3 lines. Longest: 67 | Good |
| A date in the past, here and in the inbox | `admin/js/hours.js` | This date is over | Pick today or later | not measured. Longest: 19 | Says what to do |
| Saved date, nights that are off | `admin/js/hours.js` | The website shows as Cancelled: | Cancelled on the website: | 81 / 100 in 2 lines. Longest: 25 | Plainer |
| Saved date, link | `admin/js/hours.js` | Use usual hours | no change | 23 / 31. Longest: 15 | Good |
| Taken back | `admin/js/hours.js` | Usual hours again. Nights on this date go back to normal. | Usual hours again. Nights that were off because of the hours are back. | 108 / 134 in 3 lines. Longest: 70 | A night somebody cancelled by hand stays cancelled |
| Today, first line | `admin/js/today.js` | ‹Closed› today. Usually ‹2pm to midnight›. | no change | 81 / 99 in 2 lines. Longest: 42 | Good |
| Weekly seats, question | `admin/js/events.js` | One date keeps ‹16 seats› / Some dates keep ‹16 seats› | no change | 34 / 41. Longest: 24 | Good, better than my first one |
| ... its text | `admin/js/events.js` | More than ‹10› have signed up there, so this date does not change: / Every other coming date gets ‹10 seats›. | no change | 144 / 176 in 4 lines. Longest: 69 | Good |

### Inbox, Sales, Shop items and Log

| Slot | File | Words now | New words | Most letters at 320 / 390 | Why |
|---|---|---|---|---|---|
| Want list, button | `admin/js/inbox.js` | Put aside until... | no change | 25 / 31. Longest: 18 | Good |
| Date left empty | `admin/js/inbox.js` | Required | Pick a date | not measured. Longest: 11 | As in the first table |
| Second list | `admin/js/inbox.js` | Put aside, ‹2 (1 past the date)› | no change | the count: 12 / 17, else it wraps. Longest: 20 | Good |
| Chip | `admin/js/inbox.js` | Date passed | no change | 10 / 14, else below the date. Longest: 11 | Good |
| After putting aside | `admin/js/inbox.js` | Put aside until ‹Tue, Dec 29›. Nobody is emailed. Copy the email to tell them. | no change | 108 / 134 in 3 lines. Longest: 76 | Good |
| Sale form, first line | `admin/sales/index.html` | This does not change any price. ‹Shop items› | This does not change any price. Prices are under ‹Shop items›. | 81 / 99 in 2 lines. Longest: 60 | Says what the link is for |
| Item form, link | `admin/shop/index.html` | Changes to this item | no change | 34 / 41. Longest: 20 | Good |
| Log, search | `admin/log/index.html` | Find | no change | 34 / 41 | Good |
| Log lines | `admin/js/words.js` | Added sign-up ‹64› by hand. / Set ‹Fri, Jan 1› to closed. / ‹Fri, Jan 1› has its usual hours again. / Put want list ‹2› aside. | no change | free | Good. Off and back: the table "Log" |

## Order 14, new lines (the coder's words, for the writer to read)

| Slot | File | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Beside "Signed in as" | `admin/js/ui.js` | Sign out |  |  | Not in the preview |
| Under a name on a night | `admin/js/night.js` | Same email more than once |  |  | Also when it is there three times |
| Behind a name on a night | `admin/js/night.js` | Remove this and later sign-ups |  |  | Only when somebody signed up later |
| ... its question | `admin/js/night.js` | Remove ‹23 sign-ups› from ‹Pauper Night›? |  |  |  |
| ... its text | `admin/js/night.js` | Their names and emails are deleted for good. It cannot be undone, and nobody is emailed. |  |  | Names and Copy emails stand under it |
| ... its answers | `admin/js/night.js` | Remove for good / Keep them |  |  |  |
| ... its result | `admin/js/night.js` | Removed: ‹23 sign-ups are› deleted.‹ A seat is free: move somebody up from Waiting.› |  |  |  |
| ... in the log | `admin/js/words.js` | Removed ‹23 sign-ups› from ‹Pauper Night› on ‹Fri, Dec 25›. |  |  |  |
| ... its result, somebody else removed them first | `admin/js/night.js` | Removed: They were gone already. |  |  |  |
| Inbox, more than 500 of one kind waiting: between the 250 oldest and the 250 newest | `admin/js/inbox.js` | ‹Messages›: ‹103› more not shown here. Finish some of these, then reload the page. |  |  | The kind stands first, because All mixes three. It said nothing about reloading. Right for 1 as well |

## Jury loop 2 (order 15b)

These lines win over older rows for the same place.

**Take one off (4d).** Beside each line of a want list that is exactly one card on the list, only once the request is put aside.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| The line | `inbox.js` | (new) | The website says ‹1› here. | 90 in 2 lines. Longest: 26 | No "still": after one is taken off, or the page is loaded again, "still says 2" would ask for a second one |
| Its button | `inbox.js` | (new) | Take one off | 28 in 1 line. Longest: 12 | Read aloud: Take one off: ‹Sol Ring›. While it saves: Taking off |
| Afterwards, some left | the same place, with Undo | (new) | Taken off. ‹2› left on the website. | 90 in 2 lines. Longest: 34 | The button is gone, so it cannot happen twice |
| Afterwards, none left | the same place, with Undo | (new) | Taken off. That was the last one, so it left the website. | 90 in 2 lines. Longest: 57 | A single at 0 is not on the website. Any other item: "Taken off. The website says Sold out." |
| After Undo | the same place | (new) | Put back. The website says ‹1› here. | 90 in 2 lines. Longest: 35 | The button is there again |
| Did not save | the same place | (the usual message) | no change |  | Try again, as on every screen |

**Seats, not people (5j).** These numbers count seats: one person can hold three. "Nobody has signed up yet." is right and stays.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| Inbox, sign-ups, under a night | `inbox.js` | ‹9› signed up, ‹2› waiting | ‹9 seats› taken, ‹2› waiting | 60 in 2 lines with the date. Longest: 27 |  |
| A night with no seat limit | `words.js`, `taken` | ‹9› signed up, no seat limit | ‹9 seats› taken, no limit | 34 in 1 line. Longest: 23 | Beside it stands "9 of 16 seats taken" |
| Cancel or take off a night, the count | `night.js`, `signedUp` | ‹9 people› signed up and ‹2› waiting | ‹9 seats› taken and ‹2› waiting | in a sentence. Longest: 30 | "The website will show Cancelled, with 9 seats taken and 2 waiting." |
| Take a weekly night off, text | `events.js` | ‹4 coming dates› leave the website, with ‹4 people› signed up. They are not emailed. | ‹4 coming dates› leave the website, with ‹4 seats› taken or waiting. Nobody is emailed. | 247 in 6 lines. Longest: 84 | The number counts the waitlist too |
| A date that keeps its seats | `events.js` | More than ‹10› have signed up there, so ‹this date does› not change: | More than ‹10 seats› are taken there, so ‹this date does› not change: | 144 in 4 lines. Longest: 67 |  |
| Weekly night, coming dates | `events.js` | Signed up on coming dates: ‹9 on Dec 25 with 2 waiting›. | Seats taken on coming dates: ‹9 on Dec 25 with 2 waiting›. | wraps |  |
| Night with its own link | `events.js` | ‹9 people have› already signed up here. They stay on this list, not on the other site. | ‹9 seats are› taken or waiting here. They stay on this list, not on the other site. | wraps. Longest: 82 | The number counts the waitlist too. 1 seat is |
| Hours, a night on that date | `hours.js` | ‹Draft›, ‹11› signed up | ‹Draft›, ‹11 seats› | wraps | The sentence above it says taken or waiting |
| Hours, the question | `hours.js` | ... as Cancelled, with ‹11 people› signed up or waiting. Nobody is emailed, so write to them yourself. | ... as Cancelled, with ‹11 seats› taken or waiting. Nobody is emailed, so write to them yourself. | 176 in 4 lines. Longest: 125 |  |

## Last list (15c)

These lines win over every older row for the same place.

| Slot | Place | Words now | New words | Most letters at 390 | Why |
|---|---|---|---|---|---|
| 7. A line without exactly one match, once put aside | `inbox.js`, beside the line, where "The website says ‹1› here." stands otherwise | (new) | The website may still list this. ‹Find it in Shop items› | 60. This: 54 | "This", not "this card": people also ask for boxes. "May": nobody has counted. The second sentence is the link |
| The link, read aloud | the same | (new) | Find it in Shop items: ‹Sol Ring› | no limit | The name that goes into the search |
| List of items did not load | the same | (new) | (no line, no link) |  | We know nothing then |

## Hours of a date (jury round 18, R8; the coder's words, for the writer to read)

These lines win over every older row for the same place.

| Slot | Place | Words now | New words | Why |
|---|---|---|---|---|
| Three choices, in the form and in each row | `events/index.astro`, `hours.js` | Closed / Open at other times | Usual hours ‹2pm to 10pm› / Other hours / Closed | Usual hours are not "other times" |
| The form's button | `words.js`, `dayForm` | Save | Save, until something is chosen. Then Close / Change / Confirm ‹Thursday, Dec 24›, or Use usual hours | It says what it does |
| Nothing chosen / a normal date with Usual hours | the same | (new) | Choose one / ‹Feb 20› has its usual hours already | |
| A date that was confirmed as usual | `hours.js` | Open ‹2pm to 10pm›. Usually ‹2pm to 10pm›. | Open ‹2pm to 10pm›, confirmed. | Once is enough |
| The link that takes the hours of a holiday back | `hours.js` | Use usual hours | Put back to not confirmed | That is what it does there. On any other date it is still Use usual hours |
| Today, dates to confirm | `today.js` | (new) | ‹7› dates need hours / ‹1› date needs hours | A link to the first |
| A night on such a date, link | `night.js` | Close or change a date | Set the hours | It leads to the row with the three choices |
| Somebody else has answered the date meanwhile, in the row | `hours.js` | Not saved. Check the marked fields. | Not saved: somebody else has just changed this date. | Nothing was marked. The row above it already shows their hours |
| The same, in the form | `hours.js` | Already listed, maybe hidden. Change that one. | Not saved. Somebody else has just changed this date. Now it is ‹closed›. Save again to change it. | It says what is there and what to do. Without hours: Now it has no hours of its own. |
| Big button on a phone, by tab | `events.js` | Add an event | Add an event / Add a weekly night / Change a date | |

## Shop items, Inbox and Sales (jury round 18, R9; the coder's words, for the writer to read)

These lines win over every older row for the same place.

| Slot | Place | Words now | New words | Why |
|---|---|---|---|---|
| Action in the row of an item | `shop.js` | Sold out | Mark sold out, at 0: Back in stock | "Sold out" is what an item is, not what the button does. Read aloud with the name behind it |
| A single without a condition | `shop.js`, at the field | (new) | Choose one, or None | None is the way out |
| Beside each card of a want list | `inbox.js` | (new) | In Shop items: ‹2› / Not in Shop items | Said before anything is promised. A link to the search there, read aloud with the name behind it |
| A name we have with the first word of the line in it, and words beside it that do not fit | `inbox.js` | (new) | Maybe in Shop items: ‹Sol Ring› | "Not in" would be untrue, and a number would promise the wrong version. The same for ‹Sheoldred, cheapest› and for another Jace: a person looks. ‹Luffy op05› is ‹Monkey.D.Luffy›. A count, a game, a set or a condition in front, and the, a and an, are not that first word |
| Last card added | `shop.js` | Last: ‹Sol Ring›, ‹$2.00›, quantity ‹4›. | Last: ‹4 ×› ‹Sol Ring›, ‹$2.00›. Without a price: ‹Sol Ring›, no price. | One line. A long name is cut with "…", never the number or the price. "Empty: ask at the counter" stands right below |
| A single at 0, or anything off the website, without a price | `shop.js` | The website says: ask at the counter | (no line) | It is not on the website, and Sealed at 0 says Sold out there |
| The same, once it is put aside | `inbox.js` | The website may still list this. ‹Find it in Shop items› | no change where the line fits. Else as before: Not in Shop items, or Maybe in Shop items: ‹Sol Ring› | It would send people to an empty search, or have them count down another card |
| Heading of the sales that are off | `sales.js` | (in Running now, with a tag) | Off the website | It does not run |
| Form of such a sale | `sales.js`, last line | Running now: the website shows it as soon as you save. | Off the website: nobody sees it until you put it back. | It said something untrue |
| A start outside the usual hours, in the form for an event and a weekly night | `hours.js`, right under the time | (new) | The shop opens at ‹2pm› on ‹Saturdays›. Is ‹7am› right? / The shop closes at ‹10pm› on ‹Wednesdays›. Is ‹11pm› right? | Asked, not refused: a noon championship is real |
| The same on a day off | `hours.js` | (new) | ‹Mondays› are closed. The website will say open from ‹11pm› for ‹this night›. On a date that is not confirmed: ‹Mondays› are closed. Is ‹11pm› right? | The website opens a closed day for its night |
| A card put aside of which none is left | `inbox.js` | The website may still list this. ‹Find it in Shop items› | Sold out on the website. ‹In Shop items: 0› / a single: No longer on the website. ‹In Shop items: 0› | There is nothing left to do. A single of which none is left is not in the public list (T4) |
| Heading of a sale that another one hides, and its line | `sales.js` | Home shows one sale at a time: the one that ends first. | Waiting / Not on the website until ‹Jan 18›. The website shows one sale at a time: the one that ends first. / The website will not show it, because another sale is there until ‹Jan 17›. | It is so on every page, not only on Home |
| A sale that hides others, in the form, right under the dates | `sales.js` | (new) | While this sale runs, the website does not show ‹Sleeves week›. | |
| A sale that another one interrupts, in its line and in the form | `sales.js` | (new) | The website shows ‹Sleeves week› (‹Dec 25 to 27›) instead. | |
| A sale put back | `sales.js` | Back on the website, on its own dates. | Put back, on its own dates. | It may have to wait |

## Lines that go

- `night.js`: "‹N› older sign-ups not in this list. It holds the newest 200." After order 08c the list holds everybody.

## Lines that state a fact, and where it comes from

| Fact on the screen | Source |
|---|---|
| Nobody is emailed; this page emails nobody | `src/worker.js` and `src/admin/index.js`: neither sends mail |
| The log shows the last 500, from 180 days | `src/worker.js` deletes older lines; 500 is the screen's own text |
| Inbox lines give a number and no name | `admin/js/words.js` |
| Up to 500 seats; up to 100 letters in a title | `public/js/rules.js` |
| Players read notes under the event on Events | `DECISIONS.md` D32, built in order 09 |
| Demo: changes stay in this browser | `admin/js/ui.js` |

## Waiting for the owner

| Sentence | It could say | The question |
|---|---|---|
| Ready message for a cancelled night | One more line on money or a new date | When a night is cancelled, what do you tell people who planned to come? |
| Put aside until ‹date› | A date filled in for you | How long do you keep something aside? |
| Nothing is waiting. | A line on how fast to answer | Who looks at the inbox, and how often? |
| Near mint to Damaged | Your own words | Are these the five grades you use at the counter? |
