# Decisions

Format: number, date, who, question, ruling, why. Newest last. Rulings win over personal taste. A rule nobody
used in two rounds gets deleted.

- **D1** (2026-11-19, owner): What carries over from the old concept site? **Ruling:** only the official logo
  (`public/img/logo/`). Everything else is new. **Why:** owner did not like the old site; wants it to read as a card shop.
- **D2** (2026-11-19, boss): Template repo? **Ruling:** read-only reference; patterns copied into this repo, never
  edited there; the kit's "send to refinement log" step is replaced by `HANDOFF.md` "Built without a pattern".
  **Why:** owner said make no edits to the template repo.
- **D3** (2026-11-19, boss): Phone, email, fees, rates? **Ruling:** marked placeholders in `src/data/*.json` until
  the owner confirms. Address 445 York Road and the hours are public store facts and are shown with a "confirm" flag
  in data. **Why:** hard rule 5 and "no guessing the client's facts".
- **D4** (2026-11-19, boss after designer + advisor): Which direction? **Ruling:** direction A "Pairings Wall" skin
  (3px ink borders, hard purple shadows from the logo outline, sky tint, orange fills) with two borrowed moves: C's
  binder-week page as the Home IDEA (5:7 pockets, ring holes, a pocket above the fold at 390) and B's toploader as the
  Shop page featured single. Pairings sheet becomes the Events page table. Advisor conditions in
  `docs/review/directions.md` bind DESIGN.md (4-6px radius, display face with more game-shop character than Space
  Grotesk tested beside the logo, one hazard stripe per page max, Home and Events from one events data file).
  **Why:** strongest card objects for a phone, carries the logo, cheapest to build, nothing like the rejected old look.
- **D5** (2026-11-19, boss): Stack? **Ruling:** Astro static build to `dist/`, Cloudflare Workers static assets with one
  Worker (`src/worker.js`) for `/api/*` forms and D1; tests with `node --test`; no deploy without the owner.
  **Why:** kit default (quick-site "Astro for more than one page"); five pages share a layout.
- **D6** (2026-11-19, boss, loop 3): Toploader featured single on Shop with no real card? **Ruling:** removed until the
  owner sends a real card photo; per-game "Ask in store" pockets replaced by one "On the shelf" panel; product pockets
  render only from products.json rows. **Why:** empty placeholders read as a template, not a shop (D4 marked it optional).
  DESIGN.md to be brought in line at loop 10.
- **D7** (2026-11-20, boss, loop 52): Page-weight budget after the owner-requested New releases and Instagram
  sections? **Ruling:** raise to 143,000 raw / 22,700 gzip (about 5% above Home at 21,651 gzip). **Why:** an owner
  feature, measured cost (~3.3k gzip), no slack left to trim. Future raises need a new entry here.
- **D8** (2026-11-20, boss, loop 57): Cut the client's own bio line to fit the budget? **Ruling:** no. Restored
  "Stop in and stay for a game." and set the gzip budget to 23,000. **Why:** the client's real words outrank 77 bytes;
  budgets must never remove client copy. Trim code, not the store's voice.

- **D9** (2026-11-20, boss, loop 69): The D8 +300 is no longer needed. **Ruling:** gzip budget back to the D7 line, 22,700 (Home 22,3xx). **Why:** loops 61-68 cut Home; the store's words stayed.
- **D10** (2026-11-20, boss after advisor): GitHub Pages preview approach? **Ruling:** (a) `npm run build:pages` =
  Astro build with PAGES=1 into dist-pages/, then one post-build pass rewriting only internal root paths (HTML, CSS,
  JS, XML, JSON-sourced media) to /Mulligan-Games-B/; source stays clean. (b) The normal build stays byte-identical
  (hash compare). (c) No-JS forms on Pages: method=get to a static preview-form page; JS-on: capture-phase intercept
  shows "Forms don't send in this preview", never a fake success. (d) SITE_URL on Pages =
  https://mishtuk.github.io/Mulligan-Games-B; noindex meta on every page (the real protection); _headers dropped from
  dist-pages. (e) Publish from a gh-pages branch, pushed by the boss; author rules as CONTEXT.md. **Why:** owner asked to
  see it on Pages; lowest-risk route per the advisor; never present the concept as the store's real site.
- **D11** (2026-11-20, boss after the team meeting; mediator + advisor input in docs/meeting/): (A) Instagram strip
  gets CSS-drawn thumbnails, no post words cut; a budget raise is allowed by a new entry, never a copy cut. (B) New
  releases above the want-list form on Home. (C) Amends D10(c): on the Pages build form fields lose their name
  attributes so nothing typed reaches a URL; the normal build is unchanged. **Why:** owner-requested sections must
  look as good as the ads; privacy (hard rule 5); owner wants the releases advertised high on Home.

- **D12** (2026-11-20, boss pre-ruling, applied in T2): Home gzip budget raised from 22,700 to 23,200 (measured 23,104 after the Instagram CSS art and header pill; measured +2% exceeds the +500 cap, so the cap applies). No copy cut. test/budget.test.mjs updated.- **D13** (2026-11-20, boss after advisor, docs/admin/architecture.md): Admin and self-sufficiency architecture?
  **Ruling:** accepted as written: Cloudflare Access + origin JWT check, admin at /admin/ and /admin/api/*, owners from
  a secret and staff in D1, numbered migrations, audit log with before/after, live regions filled by the Worker with
  escaped values and a static fallback, singles search at /shop/singles/, Pages demo mode in localStorage, build order
  S0-S10 with advisor review on S1, S2, S4, S5, S6 and S8. **ASSUMED until the owner answers:** singles are typed in the
  admin (no POS sync); prices show when staff enter one, else "Ask at the counter"; inbox rows kept 180 days.
  **Order (owner, 2026-11-20):** presentable first (dark mode, release panels, product detail, polish), then admin.

- **D14** (2026-11-20, coder, owner feature "dark mode default + sun/moon button"): Home gzip budget raised from 23,200 to 24,200. **Measured:** Home 24,135 gzip after the dark token set, the logo sign plate, the sky-surface ink rules, the toggle button with two inline SVGs and its 20 lines in site.js (+1,031 over D12's 23,104); raw stays under 143,000. **Ruling:** owner-requested feature, no copy cut, budget +1,000 (about 4%). Future raises need a new entry. **Why:** D12/D8: the cost is code, measured, and nothing else can go.
- **D15** (2026-11-20, coder, V2 of docs/meeting/handoff-visual.md; owner features "top release tabs", "New releases cycles through the other ads", "Instagram images"): Home budget raised from 24,200 to 29,305 gzip and from 143,000 to 166,320 raw. **Measured:** Home 28,730 gzip / 163,057 raw (D14: 24,135 gzip), a rise of 4,595 gzip: the top tab panel (5 panels), the 5-slide rotation (replaces the single Star Trek banner) beside the 5-card grid, the two Instagram flyers with srcset, rel-tabs.js plus rel-logic.js, and the panel/rotation CSS. Budget = measured +2%. **Ruling:** pre-approved owner feature (boss ruling c in the handoff), no copy cut, no section cut. Future raises need a new entry. Other pages did not change. **Why:** D12/D8: the cost is code and image markup, measured; the three release surfaces were all owner-requested. Trim ideas if ever needed: shorter srcset strings, one credit line per release.

- **D16** (2026-11-20, coder, V3 of docs/meeting/handoff-visual.md; mediator's V2 fix "tab strip clips at 390"): Home gzip budget raised from 29,305 to 29,919. **Measured:** Home 29,332 gzip / 163,740 raw (raw stays under the D15 166,320), +602 gzip over D15's 28,730: the tab-strip edge cue (about 12 lines of CSS and 3 of JS in rel-tabs.js) and the longer /shop/<id>/ links. Budget = measured +2%. **Product pages (new, same budget):** Star Trek 19,757 gzip / 122,995 raw, Riftbound 19,060 / 119,579, Shop 22,966 / 130,262, all far under the D15 numbers. **Ruling:** owner-requested work, no copy cut, no section cut. Future raises need a new entry.

## Decision rules
- Check here before asking. A recorded decision answers the question.
- Hard rules in `CONTEXT.md` are never traded away.
- If a reviewer's rule conflicts with a decision here, the decision wins; report the conflict to the boss.
- A decision that costs money, publishes, or contacts the client is the owner's, not the team's.

## Rebuild rulings (2026-12-21)

- **D17** (2026-12-21, owner + main session): Keep or restart? **Ruling:** restart the whole look on branch `rebuild`; the first build stays at tag `v1-first-build`. Look rulings D4, D6-D9, D11, D12, D14-D16 and any later look or budget ruling above are void. D1, D2, D3, D5, D10 (preview build) and D13 (admin architecture) stand. **Why:** owner is not set on the look and asked for a major overhaul, from scratch if better.
- **D18** (2026-12-21, main session): Small publisher pictures? **Ruling:** the ones already in the repo are enlarged with Real-ESRGAN (owner-approved method, no invented content); tiny legal text on boxes is not legible at large size, so replace with publisher originals once the owner OKs the downloads. **Why:** products must be shown large.
- **D19** (2026-12-21, boss; amends D13): Is `docs/admin/architecture.md` the right size for one shop, a handful of staff and a few hundred singles? **Ruling:** the core stands, the rest
  is cut. Where this entry and `architecture.md` or `docs/admin/design.md` differ, this entry wins.
  **Kept:** Cloudflare Access with the token checked again in the Worker, prepared statements, escaped output, a log row in the same batch as every change, cross-site request
  checks, a hostile-input test per route, demo mode, weekly nights and dated nights as separate tables, a daily job.
  **Cut, and why:**
  1. *Worker-written page regions, the `h()` writer, parity tests, page cache.* Every region would be drawn twice (Astro and Worker) and kept equal by tests. Instead pages load `/api/live`
     and `/api/stock` and fill in with `textContent`. This also lets the preview show a manager's change on the public page.
     **Settled with the technical advisor, binding on the Home and Events orders:** the built HTML itself carries, beside the nights: "Nights can change. Check our Instagram before you
     travel." (linked; phone once confirmed). Script removes it only after `/api/live` succeeds; give up after 4 seconds. Live data replaces dated nights in its 28 days, so hidden
     nights disappear and cancelled ones say Cancelled. No HTML rewriting in the Worker: it would put Home behind the Worker and D1 and only help visitors whose scripts fail.
  2. *Staff table, owner and staff roles, Staff screen, settings.* Two lists of the same people drift apart. The Access list is the only one; everyone on it is a manager; the log names who did what.
  3. *Sign-in table, form counts, hashed network addresses, `LOG_SALT`.* Access logs sign-ins, the Inbox shows what forms brought in, Workers logs show errors. Less personal data held.
  4. *Edit counters and "changed by someone else" errors.* Only changed fields are sent, last write wins, the log holds before and after.
  5. *Server search, wildcard escaping, search and admin rate limits, paging.* A few hundred singles go to the browser in one small list and are searched there. Revisit past about 2,000.
  6. *Releases in the database, image list, Releases screen.* A new set needs a picture, a credit and checked box contents, which is our job. Managers add the product as a sealed item.
     Cost: new release pages still need us and a rebuild. Revisit after the public site is accepted.
  7. *Verbatim first migration plus ALTERs, UTC start times, number ids by list order.* No database exists yet, so one clean file. Store-clock date and time, and ids made from the night
     itself, so an edited list can never sign someone up for the wrong night.
  8. *Password sign-in screen (design.md), bulk paste, item photos, item card number and language, sale links, separate hide and cancel routes.* Nobody asked, or one field does it.
  **Against the research refresh:** the cEDH dates have no published time and sign up on TopDeck, so an event's time may be empty and an event may carry an https sign-up link.
  Wed Dec 30 has no Standard Showdown, which confirms single dates must be cancellable.
  **Technical advisor's points on order 02:** all taken: store-clock dates, one local-mode guard, weekly changes that spare one-night changes, one-transaction writes, a seed without samples,
  no automatic deletion of form rows until the owner picks a period (advice: 12 months; replaces D13's 180 days), backup steps in the README.
- **D20** (2026-12-21, boss): Order 02, the managers' back end? **Ruling:** accepted, with the coder's five differences: signing keys are always fetched when none are held (else a manager's first
  page fails); a weekly night's date cannot be moved, because its id holds the date; one night's seats cannot go below those signed up, a weekly change does not check; DELETE needs a JSON
  content type; the want list takes D&D. **Why:** each is safer or simpler than the order. Checked by the boss with separate forged tokens, cross-site writes and hostile text on a running server.
- **D21** (2026-12-21, boss, on the technical advisor's advice): How does the preview's demo work? **Ruling:** it runs the Worker's own admin, live and stock code in the browser on sql.js (real SQLite),
  not a hand-written stand-in. **Why:** a second back end would drift from the real one. **Cost:** one development-only package and about 660 KB of wasm before compression, on preview pages
  that load live data; the real site gets neither. The coder proves one add and reload in a browser before building the rest.
- **D22** (2026-12-21, boss): Order 03, the preview's demo? **Ruling:** accepted, with the coder's four differences. Checked by the boss: 88 tests pass, one is reported as not checked (no `dist/` yet), the full
  suite fails on the same 34 old page tests, and in headless Chrome an added item, a cancelled night and a second tab's sale all survived a page change, a form left nothing in the address and a broken save
  gave the starting data; the tests run with every network call except the wasm file failing. **Known limits, accepted for a demo:** two tabs writing in the same instant can lose one change; about 330 KB of compressed wasm.
- **D23** (2026-12-21, boss): What goes in the data refresh (order 04)? **Ruling:** Nauctis, Bouncer Bound, Diva Fever, EB-06 and OP-19 join the five sets we have; Darkhold Destiny, PEB-01, The Reckoning and
  Flowing Fists wait until nearer or confirmed. cEDH dates carry no start time, because the store's flyer and Wizards disagree about Sundays at 2pm. The two championships show noon and $15 / $30, the store's own
  post. An event registered on TopDeck takes no sign-ups on our site. **Why:** two lists for one event would lose players; found while writing the order.
- **D24** (2026-12-21, judge; reading by the boss): Which direction wins? **Ruling:** a, the opening hand (4.07; c 3.85, b 3.80). The ten conditions and five grafts in `docs/jury/01-directions-verdict.md` are binding.
  **How condition 2 is read (design advisor's rule):** from `shownReleases`, sets with `image` or `product` first, then the nearest date counting a coming prerelease, ties by `releases.json`; six at most, shown in
  `shownReleases` order, opening on the first with full-frame art. **Why:** nearest dates alone put four sets without a picture on the stage and drop Star Trek and Delta Reign; the owner wants products shown large, and
  each picture approved later moves its set up by itself. Checked by the boss on five dates from Dec 21 to Feb 12.
- **D25** (2026-12-21, boss): Must forms send with scripts off? **Ruling:** no. On the real site the Worker refuses a form without the spam check's token, and that check needs scripts. With scripts off the page shows nights and hours
  as built, and each form hides its fields and says to ask at the counter or on Instagram; the same help shows if the check is blocked. This replaces "forms work with and without scripts" in PLAN's technical gate. **Why:** a form that looks ready and always fails is worse.
- **D26** (2026-12-21, boss): Order 05a, Home and DESIGN.md? **Ruling:** meets the ten conditions and five grafts; accepted once the three small changes under "Fix round" in the order are in. Checked by the boss in Chrome: seven
  widths in both themes, 200% text, seven other dates, scripts off, one script blocked, short phones, turning and Pause, tap areas, the theme button after scrolling up. Contrast is the designer's measurement.
  1. *Sunday 2pm* stays Commander Open Play. Wizards lists it and the store's own Sunday flyer says "Free Play All Day", so it holds whichever way the owner answers. cEDH gets no time and that flyer stays hidden.
  2. *Which nights say Hold a seat?* Those with a seat count or a fee above $0. Any other night says "Just come in". This is how verdict condition 1 is read. **Why:** a held seat at an open table is a promise the store never
     made. Managers change it by typing a seat number; the back end stays as it is. The owner is asked which nights should take sign-ups.
  3. *Known weak spots* (empty half of the 1440 hero with scripts off, Mulligan bar below the fold on phones under 700px tall, loose space under the address button) go to the jury loops (15). None breaks a condition: on a short
     phone the three hand names stand on the first screen and deal the same hands.
  4. *New links:* `/events/?night=<id>#seat` is drawn in 05b and wired in 09; `?hold=` is drawn in 05b and wired in 10. The id only picks from known entries and is never shown.
  5. *Card art source:* `tools/art.mjs`, kept in git. It reproduces `art.svg` byte for byte (checked).
  6. *Three orders at once:* 05b, 05c and 08 run side by side. `design/site/` is the designers' workshop; 08 copies from it, and 09 to 11 carry over later changes to shared files. It is deleted after 13.
  7. *Order 08 no longer waits for the words (06):* Home's words come from the verdict; the writer corrects them in place later.
- **D27** (2026-12-21, boss, on the technical advisor's advice): Order 08 in one pass? **Ruling:** two parts: Home and its eight faults, then clearing out the first build. The coder copies from the named commit, never from the folder the
  designers are changing. **May a page reload itself?** Home only, when it is looked at again on a new day or after an hour, and only while online. A page with a form never does, so nothing half-typed is lost. **Changed from the advice:**
  the header follows live data only on pages that load it anyway; otherwise Privacy or Sell would fetch it, with about 330 KB of demo code in the preview, for one line.
- **D28** (2026-12-22, boss): Order 08 part 1, shell and Home? **Ruling:** accepted, with six fixes that go out together with the clearing out as order 08b. Checked by the boss: all 82 failing tests read, a night cancelled through the
  back end and seen by a new visitor, nine dates and times, low windows, headings and pictures on the drawn page, `a11y-check` run again.
  1. *Are the 82 failures only old pages?* Yes: 48 stop at a file that no longer exists and 34 look for first-build content. But many stop before they reach Home's questions, so the boss asked those of the drawn page. That found
     headings jumping from h1 to h3 and script-made pictures without a size.
  2. *After closing time* the hero still said "On now. Come in and join." and offered tables "until 10pm" at 11:30pm. The design has the same fault. From closing time the day is over.
  3. *Closed day:* the next day the doors open takes the large place in the week list. The design's empty column would show two days of every seven.
  4. *Holiday line:* shown when any listed day is inside its dates, above the list; on those dates no page says "Open now". **Why:** nobody has confirmed the hours, and a wasted drive on Christmas Day is the worst thing this site can cause.
  5. *Changes to `a11y-check`:* right. Cards in the fan overlap by design and each is checked when raised, the list has every name in full, and the old menu is gone. Contrast now covers Home's whole main part, and 08b adds header and
     footer. Leaving out pages not built yet ends with order 11.
  6. *"No fee listed? Ask at the counter"* stays. The old rule was against a sticker on every night.
  7. *Green dot on a closed day with an event:* four hours from the start, the same time an event counts as "on now". Fine until a manager can set an end.
- **D29** (2026-12-22, boss, on the technical advisor's advice): Orders 08b to 11. **Ruling:** his points are in, one changed: "a day whose only event is cancelled counts as closed" holds for Monday and Tuesday only, because on other days
  the shop is open for free play. On holiday dates no page prints usual hours. 11 follows 10. **Do forms work in the preview?** Yes, through the demo database in the visitor's own browser, so the store can see a sign-up reach the
  managers' side. This replaces the preview's "forms don't send" rule. Nothing typed leaves the browser, and the banner, the form and the "sent" panel each say it is a demo, so nobody thinks they hold a real seat.
- **D30** (2026-12-22, boss): Order 08b? **Ruling:** accepted. The boss compared each deleted test with what stands now: every `.ics` test (escaping, folding, hostile title) is still there and 09 moves them; the logic tests for holds, sell rows
  and form helpers moved to `helpers.test.mjs`. Three rules worth keeping went with the old pages and come back in 10. `pickStage` never had a test; 09 adds it.
  1. *Nights on a date whose hours are not confirmed:* the word is "Check first", never "Hold a seat", "Just come in" or "Started earlier" (built in 09). **Why:** a held seat is a promise, and nobody has said the doors open.
  2. *Should a coming set beat one already out when neither has a picture?* No, D24 stays. Counted day by day to April: Nauctis takes the sixth place by itself from Dec 25. The other rule would push out sets in their first two weeks: on Feb 5
     Hololive's Bouncer Bound, a week old, would lose to a One Piece set a month away. A picture for Nauctis (07) settles it for good.
- **D31** (2026-12-22, boss): Orders 05b and 05c, and the faults two early jurors found? **Ruling:** both accepted. Checked by the boss in Chrome: 17 pages at four widths and with doubled text (136 views, no error, no sideways scroll), all four
  forms in four failure states, hostile text, links with known and unknown ids. That check found the wrong names on holds (05d) and lost days at a clock change (08c). What must be right first goes out as 08c, 05d and 05e.
  1. *Yes, now, from the store manager:* the lost quantity; add a walk-in; closed or different hours on a date; holds put aside until a date; waiting list on top; Remove behind the name; Bcc and a ready message; "Take off the website"; a sale
     says it changes no price; Find in the Log, and from an item to its changes. **No:** a second Undo in the Log. The line shows the old price and leads to the item.
  2. *Yes, now, from usability:* how many seats (1 to 4); the hold heading; the broken contents line; "Open now" and the holiday line true on every page (09); no link or button that leads nowhere without scripts (09); what the page says after a
     hold or a seat, "14 events", Commander (06). **Owner first:** age, cost and length of Learn to Play. A manager can already type them as a note on that night.
  3. *Sell is one box, one card per line,* not a row per card (replaces the "buylist builder" in PLAN.md). **Why:** twelve cards took twelve forms on a phone, every card is looked at on the counter anyway, and it removes a table, a script and a
     size limit. The wear guide stays as help.
  4. *A typed day wins* over weekly hours and over the holiday dates in `store.json`. Nights on a closed date show as cancelled without being changed, so opening the date brings them back. So every page reads live data for its open line, which
     replaces that part of D27: the 330 KB is demo code and exists only in the preview.
  5. *Singles and Diva Fever* need no decoration. While no singles are listed, the box on Singles leads to the want list instead of an empty search (design advisor, 05d); Diva Fever needs a picture (07). An empty page that says so is better than decoration.
  6. *"Every day we are open"* goes. It is true today, but the store never promised it, and one cancelled night makes it false (06).
  7. *Pages that never finish loading:* seen in the test browser with several tabs at once, while our server and the disk were idle. Cause not proven. `cdp.mjs` now fails loudly instead of waiting a minute (09).
- **D32** (2026-12-22, boss): Order 06, first pass, and the writer's five questions? **Ruling:** accepted, with six fixes for the second pass. The boss read both decks against the store facts, the code and the space measured for each line.
  1. *Today or Tonight:* yes. A heading for the whole day is Today before 5pm and Tonight from 5pm, by the store's clock; one event goes by its own start. One function in `nights.js`, tested a minute before and at 5pm (09).
  2. *Cash or store credit:* the store has said it nowhere we can find; our research only lists credit as a question to ask. That the shop buys cards is in the owner's brief. **Until the owner answers** no page says how it pays: "Sell us your cards",
     "Ask at the counter what we pay." It stands today on Home (description, heading, text), Sell (description, first lines, step three, "What credit buys", the sent line) and the 404 card. The choice on the sell form stays, as what the seller would
     rather have, with a line that the store has not promised either.
     *Free play:* the store wrote it once, on a flyer for one Sunday. **Until the owner answers:** "Open today" or "Open tonight", and "Nothing is booked. Come in anyway." That is true whenever the doors are open. "Free play" becomes the second version.
  3. *Event notes are shown* on Events, under the name of the event, in full, also when it is cancelled; not on Home or the cards (09). **Why:** the field already tells managers players can read it, and "bring your own sleeves" or the cost of Learn
     to Play has no other place. The label "Shown on the website" is then true.
  4. *"Out Jan 29"* replaces "In store Jan 29": yes. We know the publisher's date, not the shelf.
  5. *Waitlist* without "look here again": yes. But "Ask at the counter before you come" and "Ask there before you make a trip" cannot be done: asking there is the trip, and no phone or email is published. Both name Instagram too, as the blocked form does.
  6. *Delta Reign* is "with", not "built around", Pokemon ex and Trainer cards; the publisher does not say the second.
- **D33** (2026-12-22, boss): Order 08c? **Ruling:** accepted (6629b2b). Checked by the boss on a running server: two pairs for three seats, one seated and one waiting; 15 nights with 30 parties at once, none oversold, no sign-up lost; walk-ins over the
  seats, twice on one night, refused on a cancelled, hidden, past or shut night, no name in the log, no number used twice; Dec 25 closed and Dec 24 noon to 5pm on Home, to the minute at 5pm, and back when hidden. Four things that go wrong around unconfirmed
  dates are small and go into 09, because it opens the same files:
  1. *A day with typed hours says them in the week list,* not only on the large day. **Why:** three cancelled nights and no hours read as a closed shop.
  2. *A championship without an outside link* follows the same rule as any night: "Check first" on an unconfirmed date.
  3. *Who teaches* skips unconfirmed dates: today it would name Sunday, Dec 27 at 4pm while the list says "Check first" for that very lesson. "Of the next 7 days" does not count them either.
  4. *After closing or on a closed day* the header says so ("Closed for tonight", "Closed today") when the next day is unconfirmed; "Holiday hours: check first" is only for an unconfirmed today.
- **D34** (2026-12-22, boss): Order 05d? **Ruling:** accepted (b59d5d8). The boss drove the pages in Chrome: links to known, unknown and hostile sets and boxes, all four seat numbers against two seats left, 0, 50 and 51 lines and 101 letters on Sell, the name carried
  from Singles, and every page with doubled text at three widths. Nothing for the designer to redo; what is left is code and goes into 09 and 10.
  1. *"14 events" counts what is on.* Cancelled ones stay in the list and leave the count. "Nothing booked yet" is only for a week with no line at all, or it would stand under a list of cancelled nights.
  2. *A browser that cannot grow the list box* scrolls inside it at seven lines: fine, nothing is lost. But without that feature the boxes can be pulled wider than the page, so they resize up and down only.
- **D35** (2026-12-22, boss): Order 05e, and the managers' screens on the real back end? **Ruling:** accepted (92cb7f1). The boss drove the pages in Chrome at 390: minus, then leaving within 60 ms, keeps 1; three taps on plus and a typed price arrive too; a double tap adds one walk-in; a hostile name stays text; 31 of 28 seats is said
  before and after; tonight is cancelled in three taps; a date with 31 people asks, closes, comes back and has Undo; a past date is refused; the inbox number falls when something is put aside; an item opens its own lines in the Log; no sideways scroll at 320, 390, 768 and 1440. The designer's own runs cover light, doubled text and contrast.
  1. *A person's row is one button* with Email and Remove behind it: yes. Remove is rare and must not sit beside Move up.
  2. *Put aside* counts as waiting only once its date has passed; `me()` follows the screen (12).
  3. *"One change did not save"*: yes, but only for a price or a quantity, the only things sent while a page is leaving. A note in this tab with the item, the field, the old and the new value. The next managers' page reads the item first: already new, forget; still old and under ten minutes, send again; anything else, do not send and say
     "One change may not have saved ... Check it." No player data in it. **Why:** the technical advisor showed that sending blindly could put 1 over a colleague's 0 when only the answer was lost. The preview's demo probably cannot finish a save while its page closes, so the owner would meet the lost change there first. **Rejected:** a general list of unsent changes.
  4. *Dates nobody confirmed:* the drawn screens say "Open 2pm to midnight" and "Hold a seat" on Dec 26 while the website says "Check first". The screens must say what the website says, with the way to type that date's hours. **Why:** otherwise no manager learns why players cannot sign up over Christmas.
  5. *12 and 13 are one order (12).* The six screens share their scripts and styles and are drawn already; two orders would open the same files twice.
  6. *A second coder does 12 beside 09, 10 and 11: yes, in a git worktree of their own* (`V:/MulliganGamesB-managers`, branch `managers`), so `dist/`, tests and servers never meet. They may start as soon as the advisor has read the order. The coordinator merges `rebuild` into `managers` when 09 is accepted and committed; only then do they touch `build-pages.mjs` and the sale line.
     `nights.js`, `hours.js`, `api.js`, `src/demo/`, `package.json` and `site.css` stay with the first coder; `rules.js` and `src/admin/` go to the second. 12 is merged back when accepted, between two of the first coder's orders, never into a half-done one, and after each merge build, tests and the six pages are checked again (`site.css` is shared).
     **Rejected:** both in one folder: each build deletes the other's `dist/`.
- **D36** (2026-12-22, boss): Order 09? **Ruling:** accepted (db44d9c). The boss tried to break it on a running server and in the preview build: Enter pressed three times sends once; two seats taken in one go, a party of two with one seat left waits, a second try with the same email, five seats and another site's form are refused;
  hostile and unknown nights and games in the address pick nothing and run nothing; 90 W's as a title and 500 letters without a space as a note fit at 320, 390, 768 and 1440; a cancelled night and a closed date say so a minute later, leave the form and refuse a sign-up; 4:59pm and 5pm, after closing, an unconfirmed and a closed day read right;
  in the preview a sign-up lands in the managers' demo, with no request elsewhere and nothing typed in an address. Four small points go first in 10; none is serious.
  1. *Page weight:* pages with a form get their own limit, Events as measured (175,604 raw, 48,768 gzipped) plus 5%. **Why:** the extra is the field rules, the form code and the calendar maker, all used, and 49 KB zipped is light. Home's limit stays, so no page grows unseen.
  2. *A closed today on a phone* shows the sleeping cat, not a stretched card back. **Why:** the shop is closed two days of seven, and it is the first card people see. The same fault shows on any day when a filter turns the first card over.
  3. *Two Instagram lines* become one; each reason leaves by itself, so D19 ("Nights can change" until live data loads) still holds.
  4. *An old refusal* left standing beside a newly picked night reads as an answer about that night, so it goes when the form changes.

- **D37** (2026-12-22, boss): Order 10? **Ruling:** accepted (e878a96), with one small fix at the end of 11. The boss built it in a separate copy (226 of 226 tests) and drove it in Chrome and in the preview build. The four fixes from 09 are in: one Instagram line on Home and Events with live data, without it and with scripts off; the sleeping cat with "Closed" at 320 and 390;
  the second weight limit; an old refusal goes. No page promises stock: no "In store", "Hold one for me" or "we write to you" on Shop, Singles, the ten sets, Home or Events; only rows the store typed in say "3 here" or "Sold out". A card is found without its accent, is gone at 0 and when hidden; hostile names and addresses stay text and pick nothing; a hold and a want list arrive in the inbox; failed and empty lists say so.
  1. *Fix, end of 11:* on phones up to 360 wide the tag on a turned-over closed day cuts its last figure ("Mon 28" at 320 and 360). The tag is as wide as its words, like the first card's. Picture at 320 and 360.
  2. *`tools/a11y-check.mjs` outside the list:* fine. The two skips are narrow: a drawing that is hidden from screen readers and has its name and date beside it, and the small fan, which leans by design as the hand does; contrast and sideways scroll still count there. The scripts-off hold test went because no hold button shows without scripts (D25). New hold, picture and refusal checks make it stricter.
  3. *Home is 101 bytes under its limit:* the limit stays. What goes onto Home replaces something.
  4. *Picture files more than twice their slot* (Riftbound, Volume Vortex, ST-37 on small cards): smaller files come with 07. No publisher file is needed for that, so they do not wait for the owner's yes.
  5. *No product data for search engines:* right. It would need a price or a review, and we have neither.
  6. *Larger Delta Reign and ST-37, pictures limited in height, a neighbour filling an empty shelf:* accepted; the owner asked for large products, and date and button stay on the first screen.
- **D38** (2026-12-22, boss): How do the security check and the jury loops run? **Ruling:** orders 14 and 15. Findings of 14 stay in `.work/14/` until they are fixed, because the repo is public. In 15 every loop has new jurors who know nothing of earlier loops, one server each, and one sheet for the whole site with the managers' area in it; the judge gives at most five fixes, each marked words, look or build, the first one or two to lift the most ordinary page, small faults in one batch line, and three things no fix may change (design advisor: ten faults a loop would only polish);
  they are made one after the other in one folder, the designer now in the site's own styles and markup. What only the owner can give is listed apart; if only that stands between the site and the mark, the loops stop. **Rejected:** the same jurors again (they would score their own advice), a second worktree for the designer (merging costs more than waiting).
- **D39** (2026-12-22, boss): Orders 11 and 12? **Ruling:** both accepted (2009dc9, cf55a73); five small faults go into order 13. The boss built the merged site in a separate copy (244 of 244 tests) and drove it in Chrome: 50 lines on Sell arrive in the inbox, line 51 is refused in words, Enter pressed three times sends once; hours right on a Wednesday, a Tuesday and Dec 26;
  the 404 hand dealt 15 times and every page it offers opens; tonight cancelled in three taps and closed for sign-ups; five plus, sold out, plus, then leaving at once keeps 1; half-typed text survives being signed out; hostile text stays text everywhere; no sideways scroll at 320 and 390, also with text at 200%. The coders' own scripts were run again on the merged copy and hold.
  1. *Found:* the word "null" under Copy email on every night where everybody gave an email (in the coder's own picture too); text without a space makes Today and Shop items 745 wide at 320; the Sold out tag squeezes a name at 200% text; a price of 0 is $0.00 to managers and "Ask at the counter" to visitors; the sample night says Full with 2 of 28 seats taken.
  2. *`gaps.mjs` loosened by the coder:* stays at 160px (measured: 153), 260px on Singles, four side-by-side layouts left out, colour edges count. It only guards against new holes; whether the space is good is for the jury. **No tool is loosened again without a ruling before it.**
  3. *"Cloudflare counts visits for the store"* stays on Privacy. It is true of the host, as its own documents say, and hiding it because our code does not do it would be less honest.
  4. *Two false alarms in `check-site`:* contrast is sampled at the corners of the words, not of the box (a slanted tab does not fill its box); the ring is judged at the first Tab stop on a control (the second one in a date field is the browser's calendar button). **Rejected:** leaving out the tab or the date fields by name. In return `check-all` now opens the six managers' pages and one night with sign-ups, in both themes, and no page may show "null".
  5. *Home's weight limit may rise in the loops* (changes D37.3), for a fix the judge asks for on Home. First, what no longer earns its place goes out. If that is not enough, the limit goes to what was measured, at most 36,138 bytes zipped and 144,851 unzipped over all loops together (41,500 and 160,000 until D41.10 took 5,362 and 15,149 out; first measured 38,915 and 150,633), with the loop and the reason written here. **Why:** the limit is there to stop slow growth, not improvement. Other pages keep theirs.
  6. *Small differences* (cards lean 3 degrees at most, the Sell text is narrower, spacing): fine.
  7. *14 starts beside 13.* It attacks a copy; 13 touches no Worker, login, database or header file. Fixes from 14 wait until 13 is in, and 14 looks once at what 13 changed.
  8. *An open modal dialog in `check-site`* (asked by the second coder, agreed by the coordinator and the boss): while a dialog is open as `:modal`, Tab and contrast are judged only inside it, and in return it is scrolled to its end so that all of it is measured (before, the first 844 of 1480 pixels). No name, class or page is exempt.
     **Why:** at 390 an open night covers the whole window and the browser makes everything behind it inert, so the 46 "never reached" controls were a false alarm. What lies behind is still checked in full as `/admin/events/`. A planted fault low in the dialog must fail the check. Picture: `.work/13/shots/modal-390.png` (not in git).
- **D40** (2026-12-22, boss): The security check? **Ruling:** checked twice, the second time without seeing the first report. No high findings, six medium; all fixed with a test, and so are the low ones, except one that only the first deploy can show, one in a build tool, and how long things are kept (the owner). Three rulings change something people see. *A second sign-up with the same email is stored* (changes D36), because refusing it, or pretending, told strangers who is coming and could block a real person; managers see "Same email more than once". *Managers can remove a sign-up and all later ones on a night* behind one question; not across nights. *Lists are kept 60 seconds in the Worker*, and the visitor's browser only for what is left of them. **Rejected:** the same friendly answer for a repeat that stores nothing (the seat count still tells); SQL commands for staff.
- **D41** (2026-12-22, boss): Jury loop 1 (4.05 against 4.5, six scores under 4), which fixes? **Ruling:** all five; none breaks a hard rule or an owner's order. Order 15a.
  1. *Singles, a card that turns over:* yes. D31.5 stands: it is a job (ask for this card), not decoration. No picture of the real card, no stock promise; "Not held yet" stays (D37).
  2. *Thin set pages:* yes, and this fills D31.5 for Diva Fever with content instead of a picture. "What comes next" is worked out in the browser from our release list and today's date, never built in, so it cannot go stale; when nothing is left it is not there. The nights link and the line "Play it here" become one line that names a real night.
  3. *First frame:* cards wait face down for the live week, 4 seconds at most (D19). Tonight's line on Home does not wait, because it is the first thing people come for. The seat count is lowered in the tab only after "held", never after the waitlist, and holds no name or email.
  4. *Nights' drawings:* one full scene a card, chosen by what is rarest that day; no new drawings. The arrangements for several suits go, which also makes room on Home (D39.5).
  5. *Small faults:* yes. 5(g) takes the prerelease date off Shop's shelf only. The stage high on Home, its sets, its turning and its Pause stay as the owner ordered. 5(i) counts running text; a row without a price still says "Ask at the counter" (D13).
  6. *Two lanes side by side* (changes D38 for this loop): yes, because the fixes split by page and no file is in both lanes; the writer goes first for both. **Why:** the reason against it was the cost of merging.
  7. *Bolder than the judge* (design advisor): **Singles yes, set pages no.** On Singles you build your own hand of up to seven cards and ask for them together, because three singles are three forms today; no scenes, deal or Mulligan button, so it is not a copy of Home. On set pages the game's sets stand on the ledge like boxes on a shelf, never fanned: those pages already end in a fan, and Riftbound would be a hand of one.
     *How a hand is sent:* one request, one line a card. The form already takes 50 lines of 100 letters, and "Something else" stands for several games; the game's name is in each line, and a long set name is shortened before the card's. No change to the Worker or the rules.
  8. *Will it reach 4.5?* Probably not in one loop: 18 points are missing. Juror 4's 3 for words needs the owner's answer about children, and pictures may stop near 4 without photos of the room. If only that is left, the loops stop (order 15).
  9. *Events while the week loads* (technical advisor, coordinator, boss): only the week list waits, with its heading, one line of text and its height in place; everything below stays. **Rejected:** hiding all below the cards for up to 4 seconds. It measures best (0.0009), but on a slow phone somebody who scrolls sees an empty page and thinks it is broken.
  10. *Room on Home* (measured by the technical advisor): the arrangements for several suits go (342 bytes zipped) and pay for the card backs and the link (67). No limit rises. *Comments and spaces out of the built scripts* (6,687 bytes): yes, as a small step of its own after both lanes are in and before the next jury. The source in the repo stays readable, names stay, every check runs on the stripped files, and the build stops if the tool (Rolldown, which Astro brings; its export is marked experimental) changes. Home's limit and the ceiling in D39.5 go down by what it frees, so it is speed for visitors and not room to fill. **Not taken:** the built "New sets" list (people without scripts would lose it) and moving form styles (165 bytes, not needed).
  11. *Lane B* (boss, driven on a copy): good, with seven points before the commit. *Busy day on the big card:* one object, cut on purpose, instead of a small whole scene (coordinator and boss; changes D41.4 for that card only). *Failure:* when the live list did not come, both pages stopped at "Getting this week’s nights."; the page's own list must stand there. *Filter:* sideways with nine kinds on a phone, two rows from 40rem up. *Seven cards in a row* only from 75rem, so no date is covered. *A closed day* says "All 3 nights are cancelled." *Unused drawings* leave the file. One drawing in two inks for two Premodern nights is fine.
  12. *Lane A's four questions:* one line in `theme-init.js` so the form comes first on a slow phone, yes. One table for inks and scenes, yes. The public list keeps leaving out singles at 0, and the code and words for sold-out singles go, because nobody can reach them. `a11y-check` leaves out `.stands[aria-hidden=true]` like the two same cards before it: the picture is cropped on purpose and its name and date stand beside it.
  13. *Both lanes merged* (432b75b): accepted, driven by the boss in Chrome at 390 and 1440. Three cards of two games asked for by keyboard and by tap, an eighth refused, one put back, nothing found, the answer and the managers' Inbox; ten set pages on five dates; all of lane B's points; the three Keeps and Home's stage with its Pause. "Both nights are cancelled." for exactly two is right, and the sun may touch the corner card on Home at 1440.
     *Two small changes before the next jury*, in the step of D41.10. On Home the plain line for a kind of night stands only under the large day, as in loop 1; Events keeps them all. **Why:** they pushed New and next 300 pixels down on a phone (2,408 to 2,706), and the owner wants new sets high on Home. And "prerelease from Jan 29" stays from that day until the set is out; now it goes on the very day it starts.
