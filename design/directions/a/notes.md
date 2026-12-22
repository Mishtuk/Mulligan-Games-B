# Direction A: the opening hand

A mulligan is redrawing your opening hand of seven, so the week is a hand of seven cards you hold, pick from and reshuffle.
Everything else (cut-paper suits, cut edges, loud flat inks, big boxes on a dark table) comes from that deck and the store's own flyers.

**Colours.** Dark: table #0c0b0a, lamp light #2b2823 / #3a352c, text #f4eee0, dim #bdb5a5, rule #3a362f, card stock #050504 (black border).
Light: table #cde3ee (the logo's powder blue, thinned), lamp #eef7fb, text #14110d, dim #3c4a52, rule #9dbccb, stock #fff (white border).
Inks, both themes: blue #7cc3ea, orange #f58b4c, lime #8bc53f, yellow #f5c33b, red #e6472f, black #16130f, paper #f4eee0.
Primary button: orange with black text in dark, black with paper text in light. Purple only inside the logo.

**Type.** Protest Strike (display, dates, buttons), Familjen Grotesk 400 to 700 (reading). H1 42 to 144px, product heads 44 to 160px, dates
80 to 224px, address 54 to 240px, body 18px, credits 14px. On a card 1em is 1/34 of its width, so type scales with the card.

**Grid.** Side gutter 4.4vw (16 to 80px). Hero 5:8, products on 12 columns, one layout per product, stacked under 900px.

**The card.** 63:88. Index top left, because in a fan that corner is all you see: day, date, one suit per event. Seven suits: crown Commander,
pack Draft, banner Standard, coin Pauper, hourglass Premodern, die Tabletop, book Academy. Hand-cut paper edge above the text.
Closed days are face down with a paper tag. Back: rays and the store logo.

**The hand.** Today is raised. Click, tap, Enter, or left/right arrows pick a card; a thumb slid along the fan lifts each card and letting go picks
it. Mulligan gathers, riffles twice and deals the next hand: This week, New and next, Ways to play, then round again (about 2.3 s).
Reduced motion: instant swap. Scripts off: all 21 cards face up in plain lists. The raised card tilts to a mouse.

**From here.**
- Events: the week as seven open cards in a row, suits as the filter, one row per event below; big dates keep the flyer layout.
- Shop: one product per screen as here, then smaller cut-outs on the table by game. Singles: plain search list, no cards.
- Product: box huge on the lamp pool, name, what is inside as a counted list, date, Hold one for me.
- Sell: the orange slab as the header, list builder on paper below. Visit: address giant, hours, directions, contact form.
- Admin: same type, inks and suits, flat rows, no fan, no tilt.

**For the coder.** Dates, "open now", "On now" and "Tonight" are fixed to Sat Dec 26 2026, 3:30pm; wire them to hours.js and the store clock.
Links to /events/, /shop/..., /sell/ and /privacy/ are the planned paths and do not exist yet. The script tag's onerror needs moving for the CSP.
Releases do not auto-rotate here (the order did not ask); the New and next hand is the visitor's rotation.

**Still weak.** The Star Trek and One Piece pictures are soft when very large, and their small print is garbled in the source files.
Card text is about 14 to 17px on a phone. New Year's Eve and Day hours are unconfirmed, and the cards say so. Hololive's art repeats the date.
