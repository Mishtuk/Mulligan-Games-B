# Order 01: one Home page, your direction

**Goal:** local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only
belong to Mulligan Games.

**To:** three designers, each alone, each with a different visual world (named in your prompt). You are competing; do not look in the other
folders under `design/directions/`. A jury of five will look at your pictures without knowing who made them.

**Make:** a real, working Home page in `design/directions/<letter>/`: `index.html`, `style.css`, `app.js` (plain, no build, no libraries), `fonts/`.

## Subject truths to use
- A mulligan is redrawing your opening hand. An opening hand is **seven** cards. A week is **seven** days.
- The logo is the store's own nod to the 1993 Magic logo: powder blue paint, orange rim, purple outline, hand-cut letters. It is the only place purple lives.
- The store bio: "We are a local card and gaming shop in Warminster. Stop in and stay for a game." Its flyers say "Free Play All Day! Everyday!".
- Their crowd: Commander and cEDH regulars, old-format players (Legacy, Pauper, Premodern), parents with a Pokemon kid, tabletop players.
- Their own flyers are blunt, flat and loud. They are not a luxury brand and not a corporation.

## Content (real, no inventing)
- `src/data/events.json`, `store.json`, `releases.json`, `games.json`; notes in `docs/research/mulligan-games.md`, `instagram.md`, `web-writing.md`.
- Treat today as **Friday, December 25, 2026 is Christmas, so use Saturday, December 26, 2026, 3:30 pm** for "tonight" and "open now". Star Trek and
  Delta Reign are out, One Piece ST-37 and ST-38 came out Dec 18, Riftbound: Legacy is Jan 29, Hololive Volume Vortex is Mar 19.
- No prices for products (unknown). Event fees in the data are public and may show. Phone and email are unknown: leave them out, no placeholder.
- No photo of the shop exists. Do not draw one, do not say one is coming. Design so nobody misses it.

## Pictures you have (large, cut out or full frame)
`public/img/logo/mulligan-games-{240,480,960,1280}.webp` (transparent). In `public/media/releases/`: `star-trek-bundle-{400,800,1400}`,
`delta-reign-box-{400,800,1300}`, `one-piece-st37-{300,600}` (transparent cut-outs); `star-trek-art`, `hololive-art`, `riftbound-art`, `delta-reign-art`
`-{640,1280,1920}` (full frame), all .webp. In `public/media/instagram/`: two of the store's flyers, 960 wide. Link them with
`/public/...` paths. Use nothing else and download no other pictures. Each publisher picture needs a small credit (text is in releases.json).

## Must be on the page
Header with nav (Events, Shop, Sell, Visit) and open or closed now; tonight and the seven-day week with times, formats and fees; new and coming
releases, large; selling your cards for cash or credit; address, hours with today marked, directions; a footer with the not-affiliated line.
One **signature** moment that only this shop could have, that works by touch, keyboard and pointer, and still reads with scripts off.
Dark by default (black or near-black), a designed light theme, one sun/moon button bottom right that saves the choice (`localStorage.theme`).

## Fonts
Any open licence face from Fontsource: `npm pack @fontsource-variable/<name>` (or `@fontsource/<name>`) into `V:/MulliganGamesB/downloads/fonts/<letter>/`, copy
only the woff2 files you use into your `fonts/` folder. Pick for character and for the logo beside it. Not Inter, Space Grotesk, Titan One, Bebas or Orbitron.

## How to work
Screenshot tool: from `V:/MulliganGamesB` run `MSYS_NO_PATHCONV=1 node tools/shot.mjs /design/directions/<letter>/ --out .work/<letter> [--w 390,1440] [--theme light] [--full] [--reduce] [--click "selector"]`.
It prints script errors and sideways scroll. Then open the pictures with Read and judge them like a stranger would. Three rounds at least. Also look at 768 and 1920 once.

## Done when
- [ ] Page works at 390, 768, 1440, 1920, dark and light, no script errors, no sideways scroll, 4.5:1 text, visible focus, reduced motion still.
- [ ] First screen at 390 shows: open or closed, what is on tonight, and something you want to look at.
- [ ] `notes.md`, 50 lines at most: the idea in two sentences; colours with hex for both themes; fonts and sizes; grid; the signature and how it
      behaves; how Events, Shop, a product page, Sell, Visit and the staff admin would follow from it; what is still weak.

## Out of scope
Other pages, Astro, the Worker, changing data, committing, touching files outside your folder, `downloads/` and `.work/`.
