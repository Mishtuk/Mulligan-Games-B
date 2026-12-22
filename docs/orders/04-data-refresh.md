# Order 04: data refresh

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** coder. **Task:** bring the data files up to 2026-12-21, point them at the large pictures, and make an event without a start time work everywhere.
**Read:** `docs/research/refresh-2026-12-21.md` (every fact and source link comes from here), DECISIONS D18 and D23, `docs/research/releases.md`.
**May touch:** `src/data/{events,store,releases,product-contents,instagram}.json`, `src/lib/events.js`, `src/lib/product.js`, `public/js/hours.js`, `src/worker.js` (the one condition
below), `docs/research/releases.md`, README (only the "Releases data upkeep" part and the Discord and Instagram lines of the owner checklist), and the tests `releases`, `events`,
`hours`, `product`, `slice-a`, `worker`. Nothing else: no pages, styles, media files or design folders. The network is not needed.

## Events
- Delete all three rows in `oneoffs`. Weekly nights do not change.
- Add four "Monthly cEDH Championship" rows: 2027-01-03, 02-07, 03-07 with their own TopDeck links, and 05-02 with the circuit page as link. `time`, `fee` and `cap` are null. The store's flyer
  says Sunday 2pm is cEDH and Wizards lists Commander Open Play then, so no text we write gives cEDH a start time.
- Add "Not-So-Pauper Championship" 2027-02-20 (12:00, $15) and "Old-Heads Legacy Championship" 2027-03-14 (12:00, $30), link https://topdeck.gg/mulligangames. Their `certainty` reads
  "Confirmed (date on TopDeck; time and fee from the store's own post Df7WioalHyN)".
- Ids look like `once-2027-01-03-monthly-cedh`: small letters, digits and hyphens, never changed later.
- **No start time:** `fmtTime(null)` gives "time to be announced" and every reader follows from it. Such an event sorts after the timed ones that day, counts as still to come until the day
  ends, and its calendar file is an all-day entry that says the time is not announced. No page text may hold "null", "NaN" or a guessed time.
- **Sign-up elsewhere:** an event with a `signup_url` takes no sign-ups here. Today `/api/signup` would accept them, and a player could think they are registered on TopDeck. Add the
  condition to `OPEN` in `src/worker.js`.

## Store and Instagram
- `store.json`: `links.discord` is https://discord.gg/7vuwJVebTR, "discord" leaves `placeholders`, address certainty is "Confirmed (Wizards shows 455)". Phone and email stay null.
- `instagram.json`: championships date "Feb 20 and Mar 14"; series date "Jan 3 · Feb 7 · Mar 7 · May 2" and its "confirm with the store" note goes. The picture descriptions stay.

## Releases
- Keep the five rows. Add `mtg-nauctis`, `hololive-bouncer-bound`, `hololive-diva-fever`, `one-piece-eb06`, `one-piece-op19`, with dates, prerelease dates and sources from the refresh and
  the same fields as the other rows. Leave out Darkhold Destiny, PEB-01, The Reckoning and Flowing Fists.
- **Pictures:** `image` is the full-frame art (`star-trek-art`, `delta-reign-art`, `riftbound-art`, `hololive-art`), `product` the cut-out box (`star-trek-bundle`, `delta-reign-box`,
  `one-piece-st37`). In both, `webp` lists every size as [url, real width], `width` and `height` are those of the largest file, and `jpg` goes (every current browser reads WebP).
- A set without its own picture has `image: null` and `product: null`, never another set's art: `hololive-art` belongs to Volume Vortex only. `credit` is "" when there is no picture.
- `product-contents.json`: Nauctis boxes from the refresh paragraph; the others only what the refresh marks Confirmed. Add no prices. Diva Fever is already out and its counts are
  unverified: leave its contents empty and never print "not announced yet" for it.
- `src/lib/product.js`: a release without a `COPY` entry gets a plain title, description, h1 and summary made from its name, game and date (title 60 characters at most, description
  155), so a new row can never break the build. Do not write sales copy; the writer does that in order 06. Reword the ST-37/38 line that says the decks "land Dec 18", now past.
- `docs/research/releases.md`: a row for each new set, and one for each large picture: same publisher source as the small one, enlarged with Real-ESRGAN (D18). The Riftbound
  art is the publisher's roadmap picture, not Legacy box art; keep that note.

## Done when
- [ ] `node tools/seed-d1.mjs 2026-12-22 | grep once-` prints exactly six rows: four with NULL time and fee, two at 12:00 with 1500 and 3000 cents, each with its link.
- [ ] Tests cover a null time in today's list, the next event, the sign-up label and the calendar file, next to a timed event the same day.
- [ ] A sign-up posted for a TopDeck event is refused and stores nothing; one for a weekly night still works.
- [ ] A test reads `releases.json` and proves each picture file exists, its stated size is the file's real size, each picture has a credit and source, and a row with no picture is allowed.
- [ ] A test proves each release has a title, description, h1 and summary within the limits, including one made-up row without `COPY`.
- [ ] `grep -riE "darkhold|flowing.fists|PEB-01|reckoning|2026-11-2[18]|7vuwJVebTR" src/data` finds only the Discord link.
- [ ] Full `npm test`: the failing names are the same 34 as at commit 03db4b8, or fewer; list any that went. Name every test you changed and why.

**Out of scope:** how a set without a picture looks (05), words (06), new pictures (07), pages (08 to 11), deleting the old small pictures (08).
**Do not repeat:** a data row naming a file that is not there; a guessed time, count or price; a test that starts failing when the calendar moves on (pass a fixed date).
