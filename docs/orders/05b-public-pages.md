# Order 05b: every other public page

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of 05a, after 05a's fix round is committed. **Task:** Events, Shop, a product page, singles search, Sell, Visit, Privacy and 404 in `design/site/`, on the same `site.css`.
**Read:** `DESIGN.md`, verdict section 5 (binding: one line per page), order 05a "Built to be moved" (all of it applies here), DECISIONS D19 to D26, PLAN "Site outline", `public/js/rules.js` (field names and
limits), `src/worker.js` (where a form returns to), `src/worker/public.js` (stock and live data), `src/data/product-contents.json`, `docs/research/{product-pages,card-shops,web-writing}.md`.
**May touch:** `design/site/` except `design/site/admin/`, `DESIGN.md` (add, and correct what these pages prove wrong), `tools/art.mjs`, `.work/05b/`.

## Working beside the coder
The coder is copying Home into the real site (order 08) from the same commit you start on.
- Each page's own styles go in `design/site/css/<page>.css` and its behaviour in `design/site/js/<page>.js`. Import Home's modules (`nights`, `cards`, `week`, `art`, `hand`, `theme`); never copy them.
- If a shared file must change (`site.css`, a Home module, `art.svg`), change it, shoot Home again, and list file, change and reason under "Carry over" in your report.
- New drawings go at the very end of `tools/art.mjs`: all shapes share one number sequence, so one added earlier redraws the rest.

## Each page has its own shape
Same type, inks and paper, a different composition. If two pages could swap words and nobody would notice, one of them is not designed. Header, footer and theme button are shared: their markup is identical on every
page, between comments, so the coder lifts it once.

- **Events** `/events/`: this week as seven open cards, suits and games as the filter, week list, the three weeks after it, then championships. Each night: Hold a seat, Just come in, or its outside
  link (D26); Add to calendar.
  At 390 the seven cards become small day cards (day, date, suits) that jump to the list, in two rows if needed for 48px; full art from 768. Seats left, full with waitlist, cancelled, passed, and a
  filter that matches nothing. The first-timer line. Then the seat form, listing only nights that take sign-ups here.
  `/events/?night=<id>#seat` arrives with that night chosen. An id that is unknown, past, cancelled or a walk-in chooses nothing and says so; the id itself is never shown.
- **Shop** `/shop/`: all releases on cut edges by game, what is in stock now, a running sale, the way to singles, and the want list, which is also how a set is held (`/shop/?hold=<id>#hold-<id>`
  arrives with the set filled in, under the same rule).
- **Singles** `/shop/singles/`: one search box and a plain list: name, set, condition, foil, price, how many. Filter by game. Draw it with 0, 6 and 400 cards. No match leads to the want list with the typed
  name carried over.
- **Product** `/shop/<id>/`: draw three. Star Trek (large picture, several boxes to choose from), Nauctis (no picture, long contents), Diva Fever (already out, contents unknown: say nothing about them, never
  "not announced"). What is inside as a counted list, dates, Hold one for me, the store's own stock of that set if any, a linked event if any, the other releases as a small fan.
- **Sell** `/sell/`: how it works, the list builder (up to 40 cards, add and remove rows by thumb and by keyboard), the condition guide, cash or credit. No rates: they are set at the counter.
- **Visit** `/visit/`: address, today's hours raised, the week's hours, directions, newcomers, contact form. Parking, kids, phone and email only once the store confirms them.
- **Privacy**: what each form keeps and why, the spam check, the theme choice saved in the browser. How long is not decided: leave it out and name it in your report. **404**: per the verdict.

## Forms and lists
- Four forms with these fields. Seat: `event_id, name, email, players_note`. Want list: `name, email, game, cards` (50 lines of 100). Sell: `name, email, payout, note` and rows of `item_name[], item_set[],
  item_cond[], item_qty[]`. Contact: `name, email, message` (1000). Lengths come from `rules.js`; nothing extra is asked.
- Every form in eight states: empty, a field wrong, sending, sent, refused or failed with everything typed still there, no connection, spam check blocked, and scripts off. A seat also has "you are on
  the waitlist". Errors sit at the
  field in words, and focus goes to the first one.
- Leave room for the spam check: usually invisible, up to 300 by 65 px when it asks. With scripts off, hide the fields and button and show: "This form
  needs JavaScript to send. Ask at the counter or message us on Instagram." (D25). If the spam check is blocked, show the same help and keep the typed text.
- "Sent" says what happens next without promising when: nobody has said who reads these or how often.
- Every list in five states: loading, loaded, empty, failed to load, very long. Before managers add anything, stock and singles are empty: that page must look finished, not broken.
- No price is "Ask at the counter". A price shows only when the store typed one. Sold out is a word, not only a colour.
- `fixtures.js` grows a `?case=` for each state. Made-up stock names start with "Sample:".

## Done when
- [ ] All eight kinds of page work from their files with `node tools/shot.mjs`: no errors, no sideways scroll at 320, 390, 768, 1280, 1600, both themes, and at 320 and 390 with `?text=200`.
- [ ] One contact sheet of all pages at 390 and one at 1440, dark and light, in `.work/05b/`. A stranger can tell the pages apart from the thumbnails.
- [ ] Every form state and list state above has a picture at 390 and is named in `DESIGN.md` with its class.
- [ ] From any page, this week's events, the shop and directions are one tap away, by thumb and by keyboard. Contrast and 48px targets are measured.
- [ ] The searches for inline style, inline script and `innerHTML` from 05a find nothing, a card name such as `<img src=x onerror=alert(1)>` shows as plain text, and names are never put into a class or link.
- [ ] Report: what changed over three rounds, what is weak, and each line that needs the writer (06) or the owner.

**Out of scope:** managers' screens (05c), final copy (06), Astro, the Worker, data files, online payment or a cart, product prices of our own, committing.
**Do not repeat:** one template with new words; rows of three equal cards; boxes in boxes; a drawn stand-in for a missing photo; a list that promises stock we have not been told about.
