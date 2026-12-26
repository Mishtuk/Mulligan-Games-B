# Mulligan Games design

Cut paper on a dark table. Every night, set and championship is a printed card from one deck, and the visitor holds the hand.
The finished examples are the pages in `src/pages/`. Tokens and shared parts are in `src/styles/site.css`, parts that several inner pages use are in `src/styles/shared.css` (fields and messages in `form.css`, which the managers' pages load too), and what belongs to one page is in `src/styles/<page>.css`. Scripts named `js/...` here are in `public/js/`. If this file and a page disagree, the page wins and this file gets fixed.

## Four ideas to keep

1. **Hand and mulligan.** Seven days are seven cards. The lime Mulligan button deals another hand.
2. **Own drawings.** Flat shapes with straight, slightly wrong cuts. No publisher's logo or symbol, ever.
3. **Paper for facts.** Times, prices, hours and forms sit on bone paper in dark ink, in rows that line up.
4. **Black is the ground.** Colour comes from cards and from at most three full-width ink areas a page. Shop is the one exception: five shelves, one ink a game.

## Tokens

Set on `:root`, changed by `[data-theme="light"]`. The theme key in localStorage is `theme`; `js/theme-init.js` sets it before paint, with `meta theme-color`.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--table` | #0c0b0a | #cde3ee | page ground |
| `--lamp` | #2b2823 | #eef7fb | soft pool of light behind the hand, ground of the foot |
| `--text` | #f4eee0 | #14110d | text on the table |
| `--dim` | #bdb5a5 | #3c4a52 | second line on the table |
| `--rule` | #3a362f | #9dbccb | hairline on the table |
| `--stock` | #050504 | same | card border. Black in light too: it goes with the black words and stands off every ink |
| `--main` / `--main-text` | #f58b4c / #16130f | same | the one main button |
| `--second` | #7cc3ea | #16130f | current page, current hand, current filter |
| `--good` | #8bc53f | #2f7d1f | open dot only |

Same in both themes: `--ink` #16130f, `--bone` #f4eee0, `--paper` #f4eee0, `--paper-dim` #5a5142, `--paper-rule` #cfc5ae, `--paper-link` #8a3305. Error text on paper is #a8240f.

### Measured contrast

| Pair | Dark | Light |
|---|---|---|
| text on table / on lamp | 17.0 / 12.7 | 14.2 / 17.3 |
| dim on table / on lamp | 9.7 / 7.2 | 6.9 / 8.4 |
| text on main button | 7.7 | 7.7 |
| main button on table | 8.1 | 1.8, so it gets a 1.5px ink line |
| Mulligan button on table | 9.5 | 1.6, so it throws a black shadow |
| open dot on table | 9.5 | 3.9 |

On paper: text 16.0, dim 6.8, link and counted numbers 7.1, card foot 7.2, error 6.2. On a white field: text 18.5, error edge 7.2.

### Inks

Put `.ink-orange .ink-blue .ink-lime .ink-yellow .ink-red .ink-jade .ink-night` on a card, a stage slide or a message. Each sets a ground `--g`, its shade `--d`, its light `--l` and two partners `--a --b` for the drawing.

| Ink | `--g` | Ink text on g | on l | on d |
|---|---|---|---|---|
| orange | #f58b4c | 7.7 | 9.8 | 5.7 |
| blue | #7cc3ea | 9.6 | 12.2 | 6.8 |
| lime | #8bc53f | 9.0 | 11.4 | 6.2 |
| yellow | #f5c33b | 11.2 | 13.6 | 8.4 |
| red | #ea5138 | 5.1 | 6.9 | 3.7 |
| jade | #2fa37c | 5.9 | 8.0 | 4.4 |
| night | #1f2a33 | bone text 12.6 | | |

Text goes on `--g` or `--l`, never on `--d`. That is why the date on a card has a plain corner of `--g` cut behind it.

Game inks: Magic blue, Pokemon yellow, One Piece red, Riftbound lime, Hololive orange, everything else jade. That is the ground: the shelf on Shop, the stage, the set's own page, and the card of a single. **A set's card never has the ink it stands on,** or it looks like an empty frame: Magic orange, Pokemon red, One Piece yellow, Riftbound blue, Hololive lime, any other game lime, and Star Trek night, Nauctis jade. Both lists stand in `js/art.js` (`INK`, `releaseInk`), for the scripts and the build; a product's box must stand out from the card too.

## Type

| Role | Font | Size (phone to wide) |
|---|---|---|
| `h1` | Protest Strike | 2.2rem to 9rem, by width |
| `h2` | Protest Strike | 2.5rem to 6.25rem |
| stage name, date | Protest Strike | 2.4rem to 7rem |
| tonight's sentence `.say-now` | Protest Strike | 1.5rem to 3rem |
| times, prices, buttons, nav | Protest Strike | 1.25rem to 1.4rem, today 1.6rem to 2.8rem |
| body | Familjen Grotesk 400 | 1.125rem, line 1.5 |
| names, links | Familjen Grotesk 600 to 700 | 1rem to 1.8rem |
| smallest text anywhere | Familjen Grotesk | .875rem (14px) |

Protest Strike has one weight. Never bold it, stretch it, track it out or set it in capitals. Line height .94 for headings. Lines of body text stop at 28rem to 34rem.

## Layout

- Everything sits in `.page`, a size container. Breakpoints are `@container page` in rem, so doubled text gets the phone layout: 19rem and under (very large text), 22rem, 40rem, 60rem (wide).
- **Large screens:** the root size is the browser's own up to 1920 wide, then grows evenly to 125% at 2560 and stops (`html`, `site.css`). All that is in rem grows with it, and the breakpoints too: 1920 is a page of 119rem, 2560 one of 127rem. What follows a name (price, time, count) stands right behind it, never at the far edge; a list has a widest measure instead. No empty field in a list is wider than 600 pixels.
- One side margin, `--gut`: 1rem to 5rem. Text starts on it in every section.
- Wide sections are two uneven columns (5 to 7, 5 to 8, 6 to 7). Never three equal boxes in a row.
- Never put overflow clipping on `html`, `body` or `main`. Clip the part itself with `overflow-x: clip`.
- Page order carries itself: the hand tucks behind the paper, the paper lies on the stage, and the stage is cut onto the table.

- Home's first screen from 60rem is one column on one left edge: the slogan in two lines, tonight, the orange button after the last word under it (2rem), or under it when that line needs two, "Never played?", the three words, Mulligan. All its gaps follow the window's height, so Mulligan is whole from 1366 x 625 up (`tools/a11y-check.mjs`, 3e).

## Cut edges

- Every edge is a `clip-path: polygon()` with one high point off centre and 2 to 3cqi of drop. No two neighbours share the same high point.
- A sheet overlaps the part above by the height of its cut (`margin-top: -2.4cqi`). It gets a flat shade strip above it, not a blur.
- Buttons, tabs and tags use the same cut at small size: about 6% off square, never rounded.
- Only cards have round corners.

## Suits and card art

`art.svg` holds four kinds of symbol. `js/art.js` picks and places them.

| Prefix | Box | What |
|---|---|---|
| `i-` | 120 | small suit, one colour |
| `o-` | 200 | one object, clear at 90px, and large on a busy day |
| `g-` | 340 | ground behind a product picture; one is left, `g-rays` |
| `s-` | 340 | full scene for a card with one suit |
| `w-` | 362 by 497 | wear that lies over a card back: `w-nm w-lp w-mp w-hp w-dmg`; `--tear` is the colour behind a torn corner. The card under it has a black edge, or cream wear cannot be seen on cream paper; a worn edge is `--q`, so the card keeps its shape. Each step is plainly more than the one before |

Two more: `i-cal` (Add to calendar) and `o-longbox` (440 by 330, the tipped box on Sell). A set gets a drawing of its own when its game's stands beside it or does not fit (no witch's hat on Star Trek), named in `SCENE` in `js/releases.js`: `s-planet`, `s-decks`, `s-isle`, `s-ship-b`, `s-mic-b`, or one large `o-` object on rays. That file is the one place for the scene of a set (its ink is in `js/art.js`), for the scripts and for the build.

Each drawing is one file in `design/art/`, named by its id. `node tools/art.mjs` joins them into `public/img/art.svg`; `test/week.test.mjs` fails when that was forgotten, and on a drawing without a user.

Titles pick the suit for Magic nights: crown Commander and cEDH, pack Draft and FNM, banner Standard, coin Pauper, glass Premodern, book Academy, head Legacy, hat any other Magic night. Games pick the rest: beast Pokemon, ship One Piece, rift Riftbound, mic Hololive, die tabletop, d20 D&D, fan other.

A card shows one full scene, that of the first suit in `suitsOf`: a championship or cEDH, then a night with a fee, then the others, plain Commander last. So the crown is large only on a night that has nothing else. No suit is the empty table (`s-open`). A championship puts the crown on the cup (`s-crown-champ`, `s-coin-champ`). The second crown or pack night of a week takes the second drawing (`-b`). The small signs under the date still name every suit, six at most. The crown comes first, on Home too, because Visit tells people to look for it (`signsOf` in `js/art.js`), so it is never the one left out. With a filter on, a day on Events shows the sign of the kind chosen alone, larger on a phone, or the press seems to do nothing. On a phone four signs shrink into one row, five and six stand in two, and the first card's drawing stands whole beside them. With very large text (19rem and under) a card is low and as wide as the page: its signs stand beside the date, and under 16rem the first card has no drawing.

The paper never cuts the scene: `fit()` in `js/cards.js` measures the free height and sets `--art`, the scale from the top right corner. Cards in the fan show it at full size. It also keeps clear of a date on one line. It measures the set you hold up too. When the scene would be under .7, the day you hold up shows one large `o-` object instead (the lamp when nothing is on), whole and lying on the paper. Events keeps the scene however small, so two draft nights never show the same pack. `.art` overflows and the card's face cuts it, so a small scene's ground runs on to the edge. Each scene ends in a flat strip of its floor colour from y 338 to 500 (the man on `s-head` runs on down there himself, and the coins stand on a table whose edge is at y 380, painted only on the tall card beside Tonight, which sets `--edge`), over its foot, where every shape is cut a little differently: the card is taller than the scene.

### Make or change a drawing

A new suit needs `i-name`, `o-name` and `s-name`. The owner likes the cut paper and dislikes odd proportions (D45), so proportions come first:

- Cut the largest silhouette first and look at it all black. If it takes a second word to say what it is, change the outline, not the details.
- **Heads** are their own closed shape, a little wider than high, widest at the cheeks. An animal's ears stand on the two outer corners of the skull. Lying down, the head is about 40% of the whole length. A person's shoulders are 1.7 to 2 heads wide.
- **Eyes** are level, near the middle of the head, one eye apart. A closed eye is one shallow v with its point down; two bars sloping to the nose look angry. No whiskers.
- **Hands** are one fist: a six-sided block, three cuts for the fingers, one wedge for the thumb, and a sleeve that runs out of the picture.
- **Everything is carried** by something: ground, water, hand, box. Only stars, sparks, bubbles and thrown cards float.
- Two things overlap by at least 12 units or stay 15 apart. No tip ends on another edge.
- Nothing thinner than 6 units in `o-`, 7 in `s-` and `i-`. Leave out what you cannot name.
- Grounds run from x -700 to 344, because a busy day scales the scene towards the top right, on Events to half its size. Only grounds: a small thing at the foot stays behind as a crumb over the paper, and a star half behind a box as one over the box.

1. Write `design/art/<id>.svg` with straight cuts, 5 to 9 points a shape, nothing on a perfect grid. Run `node tools/art.mjs`.
2. Fill only with variables: `--k` black, `--n` lifted black, `--p` paper, `--q` paper in shade, `--g --d --l` ground, `--a --b` partners. Then it works in every ink. Two things keep one colour in every ink: skin (`#f58b4c`) and the sea (`#7cc3ea`); do not give those suits that colour as an ink. A shadow on ground that is already `--d` is `--k` with `fill-opacity=".35"`. Black lies on black only at Visit: there the crown's band, the pack's body and the book's cover take `--cover` and `--fold` (`visit.css`). Both are unset everywhere else, and then they are `--k` and `--n`.
3. Light comes from the top left. Give each big shape one shaded side, not a gradient.
4. Keep the top left 110 by 130 of a scene free: the date sits there. The bottom 90 may be covered by paper.
5. Fill the frame. The subject is at least 60% of the width and runs behind the paper, never floats in the middle.
6. Add the word to `TITLES` or the game to `GAMES`, and two inks to `INKS`, in `js/art.js`.
7. Look at it at 90px in the fan and at 360px raised, in two inks.

## Cards

`.card` is 34em by 47.5em and everything in it is in em. Set `--cw` for its width. Parts: `.face`, `.art`, `.idx` (date and `.pips`), `.txt` (paper), `.lead`, `.ev` rows, `.foot`. `js/cards.js` builds them from the `card-t` template with `textContent`.

| State | Class | Looks like |
|---|---|---|
| tonight | `.night.up` | raised, paper up, title "Tonight" |
| other day | `.night` | in the fan; date and suits show |
| busy | `.n3`, `.n4` | the drawing gets smaller and leaves at four, with day and date on one line. Four nights at most, then "+3 more tonight" to the day in the list. One link |
| empty | `.n0` | lamp over a free table, "Free play" |
| not known yet | `.off` | face down, built into the page (`Backs.astro`), the day above its number on a paper tag; read aloud "Monday, Dec 28, not turned over yet" |
| closed | `.shut` | in the fan it is face down with a paper `.tag`: day, number, "Closed" under each other, narrow enough that no neighbour covers the number ("Closed" stands upright where the strip is narrower than the word: up to 24.5rem and from 60 to 70rem); raised it is the sleeping cat on night ink |
| no time | `.untimed` | comes last, "Time to be announced" |
| cancelled | `.st-off` | name struck through, the word "Cancelled" stays |
| full | `.st-full` | "Full" and "Join the waitlist" |
| already on, or over | `.st-on`, `.st-past` | "On now" for a free table in its first four hours, else "Started at 7pm"; no link. A free table stays in full ink until closing, any other night for four hours, then it is grey |
| set with a box | `.boxcard.rays`, `.wide` or `.tall` by the box | the box in front of our drawing when it is wide, else of rays. See "The set's card" |
| set without a box | `.nopic` | the scene of its game; with `.rays` one large object |
| way to play | `.way` | in the fan the name runs down the side on a plain strip; raised only its sign, because the paper says the name |
| championship | `.champ` | crown on cup, all dates on one card |

`.night`, `.boxcard`, `.nopic`, `.champ` and the stage kinds are set by the scripts; those without a rule in the CSS are there as names to style from.

**Words on a day card are 16px or more, in full ink.** The size is `max(em, 1rem)`, so a small card gets relatively larger words, not a larger card. Only the narrow full cards on Events (under 86rem) go down to 14px. With a filter on, a night of another kind is in `--paper-dim`. Today's card on Home does not repeat the hours: they stand in the header and in tonight's line. "+2 more" stays, and when a night it leaves out begins before both that are named, it says from when: "+2 more from 2pm", until all it leaves out have begun. A night without an hour or cancelled does not count for that.

**A back is paint, a face has its ink.** `.back` is CSS alone (D45): paper frame, seven orange rays on black. The paper middle belongs to the blue logo (it is the ground of the `img`): a back that hides its logo shows rays only, never an empty shape. It is the one card without a black edge, so the pile and the closed days stand off the table; its focus ring is black between two light lines, the other way round than elsewhere. `.face` has `--g` as its own ground, so a card is a card while `art.svg` is on its way or does not come. Where it lies on paper it needs a dark line round its frame (`--rim`, on Singles). The drawing `#back` is the same card without the logo, so rays alone, for the wear, where it has a black edge in place of the paper frame. The loose cards on Home and Sell are faces only: the page there has the orange of the rays, and a back looks see-through on it. No two that lie on each other share an ink, and no drawing comes twice in a pile. The crown lies there smaller than the others, so its cushion is whole.

**A tag is never the colour of what it lies on.** A date on a back is yellow, with a straight left edge along the frame; on the pile it is lime, like the slab that deals it. "Closed" is never green: green says "Open now".

The date never moves, whatever the night holds. On Events the signs stand beside it, not under it: there the ground of a small scene runs. Only a championship with one date has its sign under it, from 48rem: its card is as tall as the one with several dates, so the drawing has its full size. Names take two lines at most on a card and full length in the list. Neighbouring cards never share an ink.

### The set's card

One object wherever a set stands: a card in an ink its ground does not have, with date and game mark, a hard paper shadow (`--cast`, right and down), and in front of it the box or on it our drawing. `js/releases.js` decides what is on it (`releaseKind`, `releaseArt`), `js/art.js` its ink (`releaseInk`), `site.css` how it looks.

| Where | Made by | The box |
|---|---|---|
| Shop's shelf, the set's own page | `SetCard.astro` and `set-card.css`, built, no paper | stands on the card's lower edge and steps out of the frame to the right and below |
| the stage on Home | `releaseCard` without its paper, and `set-card.css` | the same |
| beside Home's hand from 88rem (`.newest`): the newest set that is out and has a box. "Out now", its name, the whole card is the link. As wide as the room there and never as tall as the card in the hand, so it stays off the fan in a low window; gone while New and next is dealt, where the same card is the first | `releaseCard`, its paper cut to two lines | stands on the paper, a little larger than in the hand |
| hand, Other sets | `releaseCard`, with paper and words | stands on the paper, inside the frame |

- **The same picture at both ends of a trip.** Shop, stage and own page show the same card with the same drawing and the same box. No card has a photo for a face: key art stands only in the stage's window. The own page names it in its credit.
- **What is behind the box** follows the shape of its picture (`shape`): only a wide one (over 1.5) leaves our drawing in sight, so the planet stands over Star Trek's bundle. A nearly square box would hide it, and a tall one (under .8) would stand before half of it: both have rays, and ST-37 is the only box on its card. Where the photo is left out (Shop's form, another box chosen) our drawing comes back: `art` in `setsData`.
- **Rays** in `--d` and `--l`; `--g` is for the corner under the date. Behind a tall box on a card without paper they start lower and reach the card's lower left corner. A plain corner of `--g` lies under date and mark, and neither the box nor a ray comes into it.
- **A tall box in Other sets stands on the highest point of the paper,** a little smaller, or the paper cuts its foot.
- **The left edge of the card stays whole,** so the box never makes it another shape. Star Trek's box is as wide as the card allows: its shuttle looks past the left edge, low down.
- **A box is only drawn wider than in its publisher's file when `tools/enlarge.py` made the larger one** (D53): Delta Reign up to 1002px, ST-37 664, Star Trek 1020. Star Trek still stops at 510px (`max-width` in `product.css` and `shop.css`). The card on Star Trek's own page stops growing at 544px for it, or the box is lost on a card that grows on alone. A new picture: measure the box in the file, not the file.
- **No soft shadow, no blur, no floor.** A picture with ragged edges gets a `clip-path` by its `data-set`.
- A scene without paper fills the whole card, and under its lower quarter the card is black, or a line of ink shows where a black ground meets the frame. It starts lower than under a paper, and the floor closes it.
- It has to be the same thing at 90, 200 and 480px. Look at all three before you change a number.

### Cards come up

A card you point at, or reach with Tab, rises, straightens, grows 6% and lies on top (`site.css`, Pop-up). One rule does it everywhere: `--pop: 1` on the card, or on whatever holds it (a shelf, a link, the slab beside the pile), moves `.turn`; the outer card stays and keeps the pointer, so nothing shakes at an edge. A card that lies crooked says so with `--lean`, never with `rotate`. `--rise` is how far it comes up, `--over` its layer meanwhile. In a hand a card keeps its layer and its lean, or it would hide the dates of the next ones, and it rises only as far as the last words of the card above it: over a neighbour's edge, never over text. So it is wherever cards overlap, also in the hand on Singles, under Other sets and, from 44rem, in the seven on Events: `--over: auto`, and the card comes up behind its right neighbour, by keyboard too: the neighbour hides the right end of the ring, but the top, the left side and most of the foot stand free. Only in Home's hand does Tab lay it on top. The link on such a card (`.jump`) goes up with it, so every part of it you see takes a press. On Home the row of names keeps 1.5rem below it where there is a pointer, for the card that comes up there. A thumb that slides along the fan gets the same without a rise, because on a phone there is no room above it: its card stays and the others go down 3.5em. Loose cards (`.loose`) only grow. Only where there is a real pointer; under reduced motion it gets a line round it and stays.

**Nothing lies on words.** The pile on Events lies over the end of the slab, only where nothing is written, and from 60rem at least 16 pixels clear of the row of cards: it is a little smaller than they are. `--u` is one measure for all three. On a phone the words of the seat form stay 16 pixels clear of the card in the corner. In the fan a closed card has no logo, because its neighbour would cut it. `tools/covered.mjs` (part of `npm run a11y`, 1k) asks along every line of text what is painted over it: Home, Events, Shop and a set's page from 390 to 2560, the first two also from 320 to 3440, Home's other hands, Home's three hands with a real pointer, or on phones and tablets a thumb, on each card of the fan, the same pointer and the Tab key on Other sets and on the seven cards of Events, where all of the raised card must take a press, Home on the six other weekdays, another week, and the slab with larger text.

### Held hand

`.table` sets the fan: `--cw` card width, `--seat` size of held cards, `--step` degrees between them, `--shift` and `--dip`. No day's number may lie under its neighbour, at 390, 768, 1024 and 1440: that is why `--seat` is .77 from 60rem and `--step` 2.6 from 40rem. Ways to play lies flatter under 60rem, so "Commander" stands clear of the slab. Measure the corners before you change one. `.hands-row` names the three hands as buttons, the current one with `aria-pressed`. `.mull` keeps its name and says what it deals next. Drag a thumb along the fan or use the arrow keys to look; tap or Enter to raise.

Until the live week is in, the fan of seven backs is placed by CSS alone (`.hand .off`), where `fan()` puts the cards later. A back cannot be picked up. The Mulligan works meanwhile.

At very large text the hand becomes a plain column of cards, and one back stands in its place until the week is in.

## Week list

`.week-sheet .paper` holds `ol.week`. Each `.day` has `h3` and `.rows`; each `.row` has `.time`, `.what` (`.name`, `.plain`), `.fee` and `.seat` or `.word`. Columns are a subgrid, so times and prices line up down the whole day. On Events the rows are 63.5rem at most. From 115rem they are a table: time, name, price, button, calendar, and last what to know about the night, so nothing stands between a name and its price; a night without a price has its word there. The day's card stands once more beside them, without its words, taller than the row, so its foot lies behind the line below. It never gets wider than the room beside "Wednesday": from five nights on it lies there whole, clear of the line. A day with nothing booked has its card too, and its sentence large. Two closed days share one line, each word right behind its day; one without a partner says there when the doors open again, or has the notes beside it at the end of the list.

One test decides the last column everywhere, `takesSeats` in `js/nights.js`: a seat count or a fee above $0. Such a night says "Hold a seat" (`.seat`), or "Join the waitlist" when full. A night with its own link says "Register on TopDeck" for topdeck.gg and "Register online" for any other host. Every other night says "Just come in" (`.word`), plain text and no link. A free table that is on leads the hero ("Commander Open Play is on now"), with any other free table that is on and the next start in the small line. When nothing is on or left to join, the line says until when the store is open and the small one names what has begun, with its time, never what was cancelled. A name over 34 letters goes last in that line ("On now: ..."), as a time does, because only the end is ever cut. Free means no fee, no sign-up and no lesson (`freeTable`). When a walk-in leads the hero the orange button is "Get directions". On any other night Home has it as a quiet link after tonight's second line.

- On Events today is first and is the only large day (`.today`). On Home it is a line like the other days (`.day-line`, "Today"), because the card in the hand has it in full, and New and next stands higher for it. On a usual closed day it has none, like them.
- Closed days take one line. Two cancelled nights or more are one sentence there, on the card and in tonight's line: "All 3 nights are cancelled." ("Both nights are cancelled." for two). One night keeps its name.
- No price in the data means no price on the page. The note under the list says to ask.
- `.sale` is one line above the list and leaves no gap when there is none. On Shop it stands beside the heading from 60rem, where it moves nothing when it comes.
- While the live week is on its way (4 seconds at most) the list keeps its height, unseen, and `#getting` says "Getting this week’s nights." Everything under it stays in sight. Tonight's line never waits. After that the live list shows, or the page's own list with `.check` ("Nights can change"). The holiday line is a second `.check` with `data-from` and `data-until`, beside "This week". It goes when every open day left in those dates has hours of its own.
- **A date with its own hours** wins over the usual ones: header, hero, cards, list and table. Closed looks like any closed day; its title is "Closed" or "Closed today", because "Mondays we rest" is a habit. Other hours stand where the hours stand, and a night outside them says "Cancelled". In `.hours` such a row has its date in `small`; dates after the seven go in `.other-days` under it on Visit. `?case=days`.
- Each kind of night has one plain line, `KINDS` in `js/nights.js`, shown at its first night of the week on Events and on Ways to play. Home has none. A kind without a sure line has none. The store's own note stands above it, unchanged.
- The calendar button is an icon at the right edge of every row. Its words are only read aloud.
- In the three later weeks a date the store closed itself says "Closed" beside the date.
- **A seat you just took** counts at once on card, list, form and Home. The tab keeps night, number and time for two minutes (`held` in sessionStorage), never a name or an email. The lower of that and the live number shows. A waitlist place changes nothing.
- With scripts off the same list names weekdays only: no date, no "tonight".

## Release stage

`.stage` takes the ink of the open set. `.tabs` switch, `.pause` stops, `.set` slides share one grid cell so the height never changes. The pale floor runs on down behind the cut edge of the next section, or its end shows as a straight line.

| Kind | Class | Data in `releases.json` |
|---|---|---|
| box in front of key art | `.both` | `image` and `product` |
| box on ink | `.box` | `product` |
| our card in front of key art | `.view` | `image` |
| our card on ink | `.card-only` | neither |

Naming an approved picture in the data is the whole change. Six sets at most: pictures first, then the nearest date. The rest go in `.later`, a dated list that leads to Shop. Every set has **Ask us to hold one**. The set's own card stands in front of the window, and it is what travels to the set's page. That link is for the pointer: hidden from screen readers and off the Tab key, because "More" goes to the same page.

`.window` is a cut in the sheet, never a card. The game's rays are always in it and the key art lies over them, so it is not empty while the picture is on its way. The crop is set by `data-set` in `home.css` where a face would be cut or stand behind the card, and so is the card's own place: Legacy's cat looks past it, Volume Vortex shows three whole faces above its lettering and a smaller card under a chin: Lamy's from 60rem, Noel's below that, with the words beside it. A picture stands before `.floor`, bare rays behind it. No picture is drawn larger than the publisher's file at 2560; our own 960px copies are, up to twice, until those files come (D52). One that is far too small stays out: Delta Reign has its box on rays. The names in `.tabs` are the sets, never the games. Who chooses one stops the turning, and the button says Play. The pointer stops it anywhere on the stage but on that button, or Play would do nothing.

## Buttons and links

| Part | Class | Rule |
|---|---|---|
| main button | `.btn` | orange, one in view at a time |
| button on an ink ground | `.btn.dark` | black slab, bone text |
| Mulligan | `.mull` | lime with a hard black shadow, in both themes. Its small line starts with "See", never "Deals": beside a sale that reads as a discount |
| sending | `.btn[aria-disabled="true"]` | grey paper slab, the word "Sending" |
| quiet link | `.all`, `.more`, `.seat` | bold, underlined |

Hover grows the slab a little, press shrinks it. Every target is 48px high; in lists and on cards the whole row is the target.

**Focus** is one ring in two lines, everywhere: 3px of `--bone` between two lines of `--ink`, 2px off the part, so one of them shows on any ground. One rule in `site.css` (`:root :focus-visible`) does it and outranks the pages; do not write another. A card you pick up has the ring round the card (`.pick`). What a script puts the focus on (`tabindex="-1"`) has none. The one exception is the day in "Never played?": it stands inside a sentence, and one word space is narrower than the ring. It fills its box with `--text` and turns the letters to `--table`, with a line of 1px that also shows in forced colors.

Theme button `.theme`: bottom right. Facts leave its corner free (`padding-right: calc(60px - var(--gut))`): a set's date, the sale line and `.check` beside "This week", and Sell's three steps. It goes away while scrolling down, back on scroll up, on keyboard focus and at the page end. It is never at rest on a control, a price, a time, a count, a date or the sale line: it tests its whole square, not five points of it, and goes away when one is under it. Running text may lie under it. It reads its resting place from its own `bottom`. It looks when the page has loaded; a script that writes a line later calls `checkTheme()`.

## Forms and messages

Always on `.paper`, one column on a phone. From 60rem the short fields stand in pairs on one outer width (Events, Sell, the postcard on Visit), and on Shop from 94rem the list stands beside game, name and email, so the form is as low as the heading next to it; `.field` around each label and input. Label above, help under it in `small`. White input, 2px ink border, square corners, 3.25rem high.

- Wrong answer: `.field.bad`, `aria-invalid`, and `small` says how to fix it.
- `.msg.ink-lime` ok, `.msg.ink-red` error, `.msg.ink-yellow` waiting. Each starts with a bold line, so colour is never the only sign.
- Use `role="status"` for ok and waiting, `role="alert"` for errors.
- An error keeps everything the visitor typed.

`js/forms.js` runs all four forms. The form's id is its rule in `rules.js`: `signup`, `request`, `buylist`, `contact`. The words for a mistake are on the field: `data-empty` when nothing is typed, `data-bad` when it is wrong. Mistakes show on send, focus goes to the first one, and a mistake goes away while you type. Once sent, "Instagram" in the last line is a copy of the foot's link, in a tab of its own, because leaving the page empties the box.

| State | Class | Looks like | `?case=` |
|---|---|---|---|
| empty | `.form` | labels, help, one orange button that says what it does | |
| field wrong | `.field.bad` | red edge, bold help that says how to fix it | |
| sending | `.btn[aria-disabled="true"]` | grey paper slab, "Sending" | `sending` |
| sent | `.sent.msg.ink-lime` | takes the place of the form: that we have it, what it is not yet (held, sold, paid, read), "Heard nothing?" with what to do, a way to send another | |
| on the waitlist (seat) | `.sent.msg.ink-yellow` | "You are on the waitlist", with the number of seats | `waitlist`, `full`, `two` |
| refused or failed | `.said.msg.ink-red` | above the button, takes focus, the form stays filled in | `refused`, `slow` |
| no connection | `.said.msg.ink-red` | "No connection" | `offline` |
| spam check wants a tap | `.robot` | 300 by 65, above the button | `robot` |
| spam check blocked | `.shut-out.msg.ink-yellow` | takes the place of the button, the typed text stays | `blocked` |
| scripts off | `.no-js.msg.ink-yellow` | takes the place of all fields and the button | |

`.field.pick-one` is a select with its own arrow. `.field.tick` is a row of answers of which one is ticked: cash or credit, and `.people`, how many seats, 1 to 4. `.field.ruled` is a list, one card or set on a line: white with the black edge of every field, the writing lines inside it (the message on Visit has the same rule, in `shared.css`); it grows to 70% of the screen, then scrolls. On Shop from 94rem it is as tall as the fields beside it and scrolls there; "Which one?" stands over it.

More seats than are left: the line under `.people` says how many there are and the button says "Join the waitlist", before anything is sent (`two`). A full night only changes the button. `.sent` has room for one link between its lines and "Hold another seat". `.hp` is the trap field for robots.

## Lists the store fills in

Stock, singles and the stock on a set's page. A name is plain text, a price is there only when the store typed one, and "Sold out" is a word. Rows come from `js/items.js`.

| State | Class | Looks like | `?case=` |
|---|---|---|---|
| loading | `.bones` | cut strips of paper and "Getting the list." Nothing moves. On Singles the sentence is in the page as built | `loading` |
| loaded | `.lot` (Shop, a set), `table.singles` | hairline rows: name, price or "Ask at the counter", how many. On Singles each row starts with a small card | `stock` |
| empty | `.none` | a heading and one sentence. On Singles the yellow field changes (`#look.bare`): no game buttons, and its button puts the typed name on the want list | |
| failed | `.none` | "The list did not load", Try again | `failed` |
| very long | `.singles` | 50 rows, then "Show 50 more"; focus goes to the first new row | `many` |
| no match | `.none` | the typed name, "Put it on my want list", "Show every card" | |

On the page of a set that is out, loading, empty and failed all read "You pay at the counter. Ask there what is on the shelf." Before that there is no shelf to ask about: "You pay at the counter, once it is out.", and the last words go by themselves on the day (`data-soon`). So nothing has to appear or go away.

Nights have the states of the card table above. On Events a filter that matches nothing shows `#no-night`: "No Pokemon this week." with the next date if there is one. `?case=busy|long|empty|closed|cancelled|full|two|notime|sale|nolive|days`.

## Picture slots

| Slot | Shape | Notes |
|---|---|---|
| `.window` | wide, cut on all sides, right edge off the page | key art, the publisher's largest file; at least 1600px wide, or it is soft |
| `.stand > img` | free, on the floor | transparent box picture; `--ar` is its width over height |
| `.photo .pic` | top of a card | same key art, focus left of centre |
| `.boxcard .pic` | inside a card | same box picture |

Credit line in `.credit` under every publisher picture. Real shop photos follow the `.window` cut. No generated people, no stretched small pictures, no AI enlarger on its own (D52): cut them with `tools/pictures.mjs`; too small and no larger file to be had, `tools/enlarge.py` first (D53). Look at the faces and the small print beside the publisher's file.

## Motion

| What | Time | With reduced motion |
|---|---|---|
| card rises or sits down | .75s spring | instant |
| paper slides up on a card | .45s | instant |
| one of the three words above the hand: gather, deal | about .8s; the line under the word moves at once | new hand at once |
| Mulligan: gather, one riffle, deal | about 1.8s | new hand at once |
| a press during a deal: another hand, or a card of the new one | ends it; the last choice is dealt, without a riffle | |
| **a part of the page becomes another**: a filter, a list, a form that is sent, an answer from the store, a pane or a question of the managers, the next page | the look before comes off like a sheet, .32s | instant |
| **the theme** | the look before fades, .32s | instant |
| a line, a message or a fold-out comes or goes | makes its own room, .2s and .24s | instant |
| Home and Events: backs turn when the week is in | .5s and .55s spring, once; the date stays on the back until it has turned | instant |
| stage deals: the old set is swept off to the left, the next one slides in and its card lands | .36s and .45s, the card .6s spring; the old words are gone (.1s) before the new ones come (after .36s) | instant, by hand only |
| stage turns by itself | every 8s while seen | never, and no Pause button |
| button hover | .18s | none |
| quiet link or small button (`site.css`, Quiet links; `.tick` and `.cal` in `shared.css`, the wear guide's line in `sell.css`): line, thicker line, tint or ring on hover and focus, 2px down on a press. A line under a word is always there, clear as glass, and takes its colour | .15s | line and colour only |
| card comes up | .28s, `--spring` | a line round it |
| Events: a filter turns the other days face down | .55s spring | instant |
| Seat form: the picked night turns over; the night before is its other side | .5s spring | instant |
| Singles: the first card turns up, later ones are drawn | .6s, .5s spring | instant |
| 404: the card turns | .38s twice; its link comes after it, .2s | instant |
| a card travels to the next page | .38s, once | plain change of page |

Anything that moves by itself has a visible Pause and stops on hover and focus. Nothing flashes. Things move because a hand moved them, so there are no entrance fades on scroll.

**One sheet.** Nothing on the site is suddenly there or suddenly gone. When a part of the page becomes another, the look before is a sheet of paper with one cut edge that comes off downwards in .32s, and the new one lies under it from the first frame.

- `swap(f)` in `js/theme.js`, around whatever a press changes: `swap(() => { ... })`. `news(f)` for what the store answers: it lets a sheet that is still coming off finish (.4s at most), and writes at once while somebody scrolls. Both give back a promise: the change is in the page.
- Only the old look is a picture, and it lets every press, hover and wheel through. The page is live, so nobody waits for a motion. Two changes in one frame are one sheet, and what a change sets off by itself belongs to it.
- Never two texts through each other: a cut edge, no cross-fade. The one exception is the theme, where it is the same words in other colours.
- What has a motion of its own keeps it: cards that are dealt, picked, turned or drawn, the stage, a card that travels. A card that turns under a sheet waits `--hold`, .1s.
- At once stays: typing and what follows from it, the first paint, focus rings, a radio or a tick, numbers counted up and down, "Sending" on a button.
- An older browser changes at once, as with reduced motion.

**One card travels.** Tap a card that leads to a set or to the seat form, and that card goes along; Back brings it home the same way. The next page lies under the sheet, and the card moves over everything.

- It goes straight from its old place and size to the new one, tips 5 degrees to the left and grows 6% on the way (`tip`, highest at 40%), and lands in .38s: quick off the hand, soft at the end (`cubic-bezier(.4,.1,.15,1)`). Its own tilt at both ends turns with it. On the last half of the way its new face is laid over the old one, from the top down (`lay`).
- It is never stretched. Both ends are cards of 34 by 47.5, so as a rule nothing is cropped. An end of another shape crops it from the bottom up and lets go as it lands (type `cut`).
- The new page's picture is on the way: the old card makes the trip and stands in for it until it is there (type `late`). It is never black or empty.
- A link to a place on a page (`#seat`): the first picture waits until that place is read (`rel="expect"`), so the page never shows its top first.
- One name, `card`, given by `js/travel.js` and nothing else. The markup says only `data-card` on a card that leads somewhere, and `data-card="own"` on the one card a page is about.
- On a phone `#seat` leaves room above it (`scroll-margin-top`), so the card that came along is in sight.

## Inner pages

Every page loads `js/shell.js` first: the open line, the hours table, the holiday line, the current page in the menu (`aria-current`, underlined) and the theme button. Header, footer and theme button are the same bytes on every page. The foot (`.foot-bar`) is a cut sheet that lies over the end of the page: logo, address with Get directions and the open line of the header at left, our four pages in the headline letter, the links out and the legal line at right, on a phone one under the other. The large words get the menu's line under the mouse. Under 60rem they stand two and two, or one under the other when there is no room. No page has a row of links of its own above it, and the last section of a page has a straight lower edge, because the foot cuts it. Home is the measure of weight (`test/budget.test.mjs`): what one page needs goes in that page's own file, not in one Home loads.

| Page | One big thing | Ground | Parts, in `src/styles/<page>.css` |
|---|---|---|---|
| Events | seven open cards in a row | table, paper, red steps | `.deal` cards, `.suits` filter, the week list with `.cal`, `.week-after` three weeks in small print, `.climb .stairs` championships on steps, `.your-night` the card that turns when you pick a night |
| Shop | boxes standing on five shelves | one ink a game | `.shelf`, `.good` with `.on-edge`, each set's card whole on the edge, `.picks` a word for each shelf under the search field (the look of the row on Singles), `.boxed` and `.wide` with more room for a box, `.counter` stock, `.pad` the want list |
| Singles | your own hand, beside one slot to type in | yellow, then paper | `.build` holds it all: `.look`, `.picks` games, `.found`, `table.singles`, `.mine` the hand. See "Build a hand" |
| A set | the set's card, whole and upright, on a ledge | the game's ink, then paper | `.one`, `.title` (`.mid`, `.long` by length), `.thing`, `.ledge`, `.boxed` with a box, `.alone` without others on the ledge, `.kin` the game's other sets without a box, `.boxes` and `.count` what is inside, `.small-fan` other sets. See "A set's ledge" |
| Sell | a long box tipped out | orange, then paper | `.dump`, `.spill .loose`, `.longbox`, `.slip` the list, `.payout`, `.sign`, `.guide` five worn cards: open beside the form from 60rem, down to its button, one closed line under it on a phone. Cards with cream in them hang from the paper (`bottom` in cqi): nothing cream meets the cut |
| Visit | the number 445 | table, paper, blue | `.place`, `.today-card`, `.hours`, `.other-days`, `.new`, `.postcard` with `.stamp` |
| Privacy | one narrow sheet | table | `.kept` with the cat on its edge |
| Not found | one card face down | table | `.lost`, `.deal`, `.mull` |
| Managers' screens | rows | | same type, inks and suits. No fan, tilt or shuffle |

- **Events on a phone:** the seven cards shrink to their corners (day, date, suits) and jump to the day in the list. Full cards from 40rem, four and three to a row; all seven in one row from 75rem.
- **A link to one night** is `/events/?night=<id>#seat`, to a set `/shop/?hold=<id>#hold-<id>` (with `&box=<product>` for one box). An id that is unknown, over, cancelled or a walk-in chooses nothing and says so. The id is never shown. The name of a set comes from the page's data, never from the drawn card. The page opens at the form with the focus on its heading (`h2#seat`, `#want-h`) and keeps it in place until the visitor does something. A weekly night that is over keeps the place of its message until the live list is in. `.your-night` has `overflow-anchor: none`, so its new card does not move the form. On Shop `js/asks.js` hides the shelves until the form is there. `js/hold.js`, right above the form, writes "Ask us to hold" with the name in a smaller second line and puts the set in `.held`: a copy of its card on the shelf, without `data-card`, small beside the heading. A photo shows one box (`photo` in `setsData`); with another box chosen the card stands there as drawn (`.unboxed`).
- **The form for a set** (`.short`) asks only what the page does not know: which one, name, email. The list and the game are filled in and out of sight until "Add something else" is pressed, or from the start when the list holds more than our line. What is sent stays the same.
- **"Ask us to hold one" on Shop is a step:** Back returns to the shelf, gives the focus to the link that was pressed and takes our line out of the list again, unless the visitor changed it by hand. The form is then as it was for the request before: question with its answer, card, game. Forward asks again, but not for a line the visitor changed, and ends at the form. `history.state` holds the number of the step (`n`), `steps` in `js/shop.js` what each one asked for. What was sent leaves the list with the next press. Read again, a page with `?hold=` opens at the form (`scrollRestoration` in `js/hold.js`).
- **A set** says nothing about contents we do not know. A count is a big number and its thing small under it; a line without a number is a note. A count of all the cards there are says "in the whole set", so nobody reads it as one pack; the publisher's rarity codes stay out (`LINE_REWRITE` in `src/lib/product.js`). What is not announced yet is a quiet line of its own under the counts, never a column beside them. "Open one to see what is in it." stands there only over two products or more. One bracket at the end of a line goes small; a line with brackets anywhere else stays whole. Eight counts stand four and four from 60rem.
- **Shop on a laptop:** a ledge has room for a two-line name and a two-line date. A longer name in the data needs a look at 1024 and 1280. No shelf has a hole. Magic lies across the page (`.across`, for one or two sets): its word is as large as the sets and stands level with them at the top, so it is in the first view; the hat (`.hat`) stands on the edge under it. With three sets it is a shelf like the others. A game with one set shows it larger, so the rows under it go one and three, twice.
- **Shop on a phone:** the edge runs between the date and "Ask us to hold one", never through either. A wide box has its name left and the link right, in one row.
- **Names taken by `site.css`:** `.line .big .back .set .date .words .week .first .when`. A page that needs one of these words picks another.
- **Events filter** by suit. `.suits` has two rows, so one more game never moves the cards. Beside the slab nine to twelve buttons get smaller with the window; the thirteenth would be reached sideways. On a phone what does not fit is reached sideways; the button pressed or in focus comes wholly into sight. A link can ask for a whole game with `?game=magic`; that game then gets its own button. It can also ask for one kind of night by its suit: the foot of a card in Ways to play leads to `?game=crown`. A day card then names that kind first, among its two nights (`twoOf` in `js/calendar.js`), and shows its sign alone.
- **A day card, "Hold a seat" and the day of the lesson on Events are a step too:** Back returns to the place and gives the focus to the link that was pressed. The week and the filter stay as they are. A link from another page straight to a day or to the form is no step of its own, so one Back returns to that page.
- **Back to this week** (`#this-week`) stands by the deck from the second week on: under the slab, or under the pile from 44rem to 75rem. On a phone it stands beside the heading, because the deck ends where the first view does; from 22rem down there is no room for that and it is under the slab. From 75rem the row beside the heading is as high as the slab, the link and its focus ring need (`min-height` of `.draw`). One press deals this week and gives the focus to the slab, because the link is gone then.
- **The day of the lesson** in "Never played?" is a link to that day on Events (`teach` in `js/cards.js`). On Events itself it deals that week and takes the filter off, so nothing hides the day.
- **The card you hold up leans towards the mouse.** Leaning away, the spot under the mouse lies behind the card's own box and its links take no click.

One page has one big thing. If a page does not need a card, do not deal one.

### Build a hand (Singles)

On Home the shop deals you a hand; on Singles you build your own. Nothing here is a picture of a real card: a card is its game's ink and suit, the price, the name and the wear.

| Part | Class | What |
|---|---|---|
| row | `tr.ink-*` from `#single-t` | a small card `.mini` with the suit, name, one line `.from` (set, wear, foil), price, how many. `.take` is the button; a click anywhere in the row counts |
| taken | `.picked` | the row turns into a slab of its ink and the small card leaves an empty slot. `aria-pressed` says it too |
| foil | `.is-foil` | a paper star on the small card |
| taken last, under 60rem | `.open` | the row lies open like the card itself, facts in `td.opened`. A name over 24 letters gets `.long` on `.take` |
| hand | `.mine` with `ol.fan` | from 60rem it stands right of the search and stays while the list goes by. The last `li` is the whole card, those before it are tucked: suit and price down the side |
| card | `#picked-t` | `.suit .price .pips .name .foil .txt`, and `#facts-t` in `.txt` |
| strip, under 60rem | the same `.mine` | yellow, at the foot, the small cards look over its edge, with `.count` and `.ask` |
| a line by the button | `.note` | full hand. Else `hidden` |

- **Nothing picked:** the static card `li.start` lies face down. `.first-pick`, `.up-to` and `.how-to` show only when there is a list. There is no strip. Keep the `li.start` node: it comes back when the hand is empty.
- **The search field belongs to the visitor:** `?q=` goes in only while it is empty. What was typed before the script was here stays, and is searched for when the list comes.
- **None listed, or the list failed:** `#mine` is `hidden`, and the search takes the full width again.
- **A name fits its card:** try `f1` to `f8` on `.name` until its text, in a `span`, stops overflowing, after the fonts have loaded, and again when the page crosses 60rem (the strip has no names to measure). A point before a capital may break ("Monkey. D.Luffy"). "Jace, Vryn's Prodigy // Jace, Telepath Unbound" lands on `f6`.
- **The ask is a link** to Shop's form: one `want` for each card, and their `game` (`other` for two games). `askHref` in `js/items.js` writes it. The hand is stored nowhere.
- **By keyboard:** Tab from a picked row comes to "Your hand" (`.to-hand`, seen only with the focus, over the price), which leads to the ask. "Put it back" takes the focus back to the card's row. `#said` tells a screen reader each pick.
- **Motion:** the first card turns up (`.turned`), later ones are drawn (`.drawn`). Both only on a pick, never on load. Do not call them `first` or `new`: `site.css` has a `.first`.
- `.price.words` and `.cost.words` are for "Ask at the counter", `.cost.words` also for "Sold out" on a box. A single that is sold out is not in the list the server sends.
- The theme button stands above the strip, and goes down to its usual place where the foot begins (`at-foot`, set by `js/singles.js`), because the strip ends there. The row that opens scrolls clear of it.

### A set's ledge

The set's card stands there whole, never cut by the ledge, with or without a box. The game's other sets without a box stand smaller on the same ledge (`.kin`, from `#kin-t`: the card without `.txt` and `.back`), soonest first, each with `.from` ("Next from Magic", or "Also from" for the others), `.name` and `.out`. A sibling is half as wide as the page's own set (`--half`). From 60rem the empty list has their height already, for a name of two lines (`min-height`), so nothing jumps when the script brings them. On a phone they have a shelf of their own under it; one alone has its words beside it. The `li` carries `data-set`, because the crop of one picture hangs on it.

- The card is in the page as built, so it is there without scripts.
- Date and "Ask us to hold one" are in the first view. On a phone they come right under the name, then the card, then the words: `.ledge` spans all these rows as a subgrid and the card stands in one of them. From 60rem the words begin right under the title and the button stands on their left edge; in a window lower than 42rem the title and the room around it shrink, so the button stays in the first view.
- A box and a sibling share the ledge when the title is short (Star Trek with Nauctis): words, the smaller card, the box. That fills the field between the words and the box.
- `.alone`: a box and a long name, no other set of its game without a box, or the others are no longer on the shelves. The card grows. The next set and the night stand in a second column, so nothing under the button jumps when they come.
- `.next` shows only on `.alone`: otherwise the next set stands there with its date.
- `.next` and `.linked` are one line each and stay `hidden` without a set or a night to name. `.linked` comes last, because its night arrives late: nothing under it may jump. `.date` keeps the height of today's words from the start.
- "Other sets" are the six nearest to today, in the order of their dates. Sets on the ledge are left out.
- A word in a publisher's picture is whole or out of the crop, never cut through.

## Words

The final words, slot by slot: `docs/copy/pages.md` (public) and `docs/copy/admin.md` (managers). A line that is not there needs the writer.

**Voice:** the person behind the counter who likes cards. Warm, dry, short. One joke is enough, and never where somebody looks for a fact.

**Rules**
- Sentence case. 20 words at most in a sentence. No exclamation marks.
- Headings and labels do not start with "The". Slogans and full sentences may.
- Never: please, sorry, oops, easy, simply, invalid, or words of an online checkout.
- Say only what the store has said or what the website does by itself. The website sends no email, so no line says we write, answer, look or check. Under an email field stands that the store can reach you there and that no automatic receipt comes, the same sentence on all four forms.
- A fact nobody has confirmed says so: "Ask at the counter", "Check first", "Start time to be announced".
- A mistake says what to do ("Type your name."). A refusal says that nothing typed is lost. A result says what happens next.
- A price stands there only when the store typed it.
- Event names, notes and sales stay as the store typed them.

**Dates and times:** 6pm, noon, midnight, 6:30pm. Sat, Dec 26 in a list; Saturday, Dec 26 in a sentence. From 5pm on it is tonight, before that today.

| We say | For | Not |
|---|---|---|
| event | one row in the list: "14 events" | night, in a count |
| night | in running text and on the managers' screens | |
| Commander | the format; one line says EDH is the same game | EDH, in our own words |
| cEDH | Commander, played to win; only for the championships | |
| Just come in | an event with no seats to count and no fee | free entry |
| Hold a seat; Your seat is held | an event with a seat count or a fee. The website does this at once | book, reserve, ticket |
| Join the waitlist | a full event. The store moves people up by hand | queue |
| Register on TopDeck, Register online | an event with a link elsewhere | |
| Check first | an event on a date with unconfirmed hours | |
| Nothing is booked. Come in anyway. | an open day with no event | free play, until the owner says so |
| We rest; Closed today | a usual closed day; one date the store closed | |
| Ask us to hold one; Not held yet | a set or a box. A person has to say yes | hold one for me, reserve, preorder |
| Out Jan 29; Out now | the release date | in store, in stock |
| at the counter | where people pay, ask and sell | at checkout, in store |
| want list | cards somebody is after | wishlist |
| my list | cards somebody wants to sell | buylist |
| Ask at the counter what we pay | how the store pays, until the owner says so | cash or credit, best prices |
| starter deck | ST-37, ST-38 | pack |
| Near mint, Light play, Medium play, Heavy play, Damaged | wear, on every screen | lightly played |
| Take off the website; Put back on the website | managers: players do not see it | hide, show, delete |
| Cancel; Bring this night back | managers: players see it with the word Cancelled | take off |
| Remove, Delete for good | managers: it is gone and cannot come back | |
| Put aside until | managers: a held thing on the shelf | reserved |
| Nobody is emailed | managers: in every question and result where somebody could think it | |

## Never

- Boxes inside boxes, or a screen of equal dark boxes.
- Purple grounds, gradient text, glass, glow, foil, emoji, capitals with wide tracking.
- A publisher's logo as decoration, or a card back that looks like a real game's.
- A picture cut off in mid-air, or a floating box shadow.
- A hand that hides tonight.
- Text under 14px, text on `--d`, or colour as the only sign.
- Inline styles, inline scripts or `innerHTML`. Data goes in with `textContent`; names never go into a class or a link.
- A made-up time, price or seat count.
