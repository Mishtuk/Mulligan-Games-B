# Mulligan Games website

The website of a card and tabletop game shop: what is on tonight and this week, sign-up for a night, new sets, singles, a want
list, selling cards to the store, and how to visit. Managers sign in at `/admin` and change nights, hours, cards and sales themselves.

**It is not online yet.** A [public preview](https://mishtuk.github.io/Mulligan-Games-B/) shows it as a demo: what you type there stays in your browser. The first version is git tag `v1-first-build`.

| You are | Read |
|---|---|
| the owner, and want it online, or back to how it was | [docs/launch.md](docs/launch.md) |
| at the counter | [docs/managers.md](docs/managers.md) |
| the owner, with five minutes for our questions | [docs/questions.md](docs/questions.md); the first twelve help most |
| about to change the code | this page, then `CONTEXT.md`, `DESIGN.md` and `HANDOFF.md` |

## Run it and check it
Node.js 24 or newer. The checks marked * also need Chrome or Edge (`CHROME=` a path, if it is not found). Build first: tests and checks read `dist/`.

```
npm ci                  # once
npm run build           # the site into dist/
npm run serve           # http://localhost:4321 with a database in memory and "Sample:" rows; /admin is open, on this computer only
npm run dev             # the pages while you change them; forms, lists and /admin have no database here
npm test                # the tests, half a minute
npm run check:all       # * build, tests and every browser check, several minutes; after every change to the code
npm run a11y            # * only the big text, keyboard and forms check
npm run gaps -- /shop/  # * only the holes in the layout, on the pages you name
npm run build:deploy    # the build that goes online; refuses while the address or the spam check's key is missing
npm run build:pages     # the preview into dist-pages/; node tools/serve-pages.mjs shows it
```
`PORT=4352 npm run serve` takes another port. A picture of a page: `node tools/shot.mjs`, see its first lines.

## Add a set
Nights, hours, cards and sales are typed in at `/admin`. New sets are not: they are rows in `src/data/releases.json`, about once a month.
1. Copy a row and change `id` (it becomes the page's address), `game`, `gameId` and `theme` (as in another set of that game), `short`, `name`,
   `headline` ("Game: Set"; the button on Home says the part after the colon, or `tab` if there is one), `line`, `types`, `releaseDate`, `prereleaseDate` (or `null`) and `sourceUrl`, the publisher's page. `certainty` stays "Confirmed": a date nobody confirmed is not shown.
2. No picture? `"image": null, "product": null, "credit": ""`: it gets our own drawing. A picture comes from the publisher only, as WebP in
   `public/media/releases/`, with its real sizes and its credit. Never one from another set, never one that an AI enlarger redrew. Take the publisher's largest file, then
   `node tools/pictures.mjs <file> <name> 640 1280 1920` cuts it and prints the lines for the row.
   A box that is small even there: `tools/enlarge.py` makes it larger without changing it (its first lines say how); then look at every face and letter next to the original.
3. `npm run build`, `npm test`, look at it, then "Next change to the site" in [docs/launch.md](docs/launch.md).

90 days after its release a set is no longer shown as new; its row stays. Home has room for four more than the ten of today; after that a test fails and says to take the oldest out, with its pictures. Never write a price or a stock number there.

## Where things are
| | |
|---|---|
| `src/pages/`, `src/components/`, `src/layouts/` | the pages (Astro, built to plain files) |
| `src/styles/` | `site.css` for all, `shared.css` and `form.css` for several, one file for each page |
| `public/js/` | the scripts in the browser, no framework; `public/js/rules.js` holds the rules for every form and field |
| `src/data/` | sets, the starting list of nights, games, the store's address and hours |
| `src/worker.js`, `src/worker/`, `src/admin/` | the program at Cloudflare: forms, public lists, managers' area |
| `migrations/` | the database. Never change a file that has run: add `0002_...sql` |
| `src/demo/` | makes the preview work without a database; not in the real build |
| `wrangler.jsonc`, `public/_headers` | settings for Cloudflare; what a page may load |
| `test/`, `tools/` | tests; build steps and checks |
| `DECISIONS.md`, `docs/` | every ruling with its reason; research, orders, the words of every page |

Nights come from the database. `src/data/events.json` only fills it once, and stands in the pages until the live list has loaded. A daily job keeps four weeks filled.

## What nobody has tried
- **Safari, Firefox, a real phone, a screen reader, a real mail program.** Everything was tried in Chrome on one computer, with phone widths and touch.
- **Cloudflare itself:** the managers' sign-in, the real database, the spam check, the limits, the daily job. The checks in [docs/launch.md](docs/launch.md) are for that.

## What it does not do
- It sends no email and takes no payment. Nothing rings when a form comes in: somebody has to look at the Inbox.
- "Take one off" in the Inbox does not remember that a card was taken: after a reload the button is there again, with the number as it is then.
  Two managers in the same second count down from one number.
- Form entries stay until somebody deletes them. A deleted one can still be brought back for a while, from the database's history (7 or 30 days) or an old backup.
- It keeps no log of faults, because that would keep visitors' internet addresses.
