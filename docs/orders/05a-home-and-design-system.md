# Order 05a: Home to the verdict, and the design system

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of direction a. **Task:** turn your Home into the finished design in `design/site/`, built so the coder moves files and never redraws, then write `DESIGN.md`.
**Read:** `docs/jury/01-directions-verdict.md`: its ten conditions, five grafts and section 6 are the specification, word for word. This order adds only what it does not say.
Also DECISIONS D19 point 1, D23, D24, D25; owner's words in `CONTEXT.md`; `src/data/*.json`; `public/js/{hours,releases,rel-logic,rules}.js`; `src/worker/public.js` (the live data's shape).
**May touch:** `design/site/` (new, not `design/site/admin/`), `DESIGN.md` (new), `.work/05a/`. Leave `design/directions/` as the jury saw it. `src/data` is read only.

## Built to be moved
- `design/site/index.html`, `site.css` (tokens for both themes first, plain classes, no preprocessor), `js/` (small modules, no library), `fonts/` with each font's licence text.
- Pictures and store modules load from `/public/...`, your files from `/design/site/...`; page links are the final ones (`/events/`, `/shop/<id>/`). The coder removes those two prefixes, nothing more.
- **The site's security header forbids inline styles and scripts.** No `style="..."`, `<style>`, inline script or `onerror`; your cards set `--ground` inline today, so use a class or data attribute. Setting
  a property from a module is fine. Put `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; base-uri 'none'">` in every page, so a slip shows at once.
- **The site is built once and read for weeks, and managers add nights themselves.** So the seven cards are made in the browser from data and today's date (`<template>` plus `textContent`), never written by
  hand. The browser must also draw a night a manager typed an hour ago.
- **Card art: the rule picks among drawn scenes, never an icon on a colour.** Title words choose the suit. Every suit has a full scene, and so has every game in `games.json` and "other"; pairs have at least three
  arrangements; 0, 3, 4 and more events each have theirs. Neighbouring cards never share an ink, so each game has a second ink for when its neighbour has the first. Our own cut shapes, never a publisher's logo.
- `js/theme-init.js` (plain script, first in the head) sets the theme and the `js` class before anything paints, saves under the key `theme`, and gives the browser bar the page's own black or blue. It replaces
  `public/js/theme-init.js` when moved: that one still sets the old purple and uses a key the screenshot tool does not know, so light pictures would come out dark.
- With scripts off nobody knows today's date: the week list is real HTML with the same row markup as its `<template>`, naming weekdays, times and fees, with no date and no "tonight".
- `js/fixtures.js` is the only place with test rows, shaped like `/api/live`. Plain view: Saturday 2026-12-26, 3:30pm, real nights only (no Standard Showdown on Dec 30; holiday hours are unconfirmed and the page
  says so). `?case=` shows busy (7 events), long names, empty night, closed day, cancelled, full with waitlist, no time, sale running, live data failed. `?text=200` doubles the root text size.
- Reuse the store's modules for hours, dates, release status and the rotation rule (`shouldRun`); do not copy their maths.
- No overflow clipping on `html`, `body` or `main`: it hides sideways scroll from the screenshot tool. A section may clip its own decoration.

## Home, beyond the verdict
- Order: hero with the hand, week list, release stage, championships, sell, visit. The named row above the hand puts New and next at the top of the page, as the owner asked.
- **First screen at 390x844:** header, headline, tonight's sentence, newcomer line, hand names, then tonight's whole card. Card art gives up height first. The fan may run off the bottom; the Mulligan bar follows
  it. Only one orange button.
- **Week list:** the hand is the show, the list is quiet: one sheet, type and hairlines, no icons, art or row boxes. Only today is larger. Aim for one screen at 1440.
- **Release stage (D24):** start from `shownReleases`. Take sets with `image` or `product` first, then the nearest date, counting a coming prerelease; ties follow `releases.json`; six at most. Show them in
  `shownReleases` order, opening on the first with full-frame `image` art. For Dec 26: One Piece, Star Trek (opens), Delta Reign, Riftbound, Nauctis (cut-paper card), Volume Vortex.
- One fixed stage height per width, so turning never moves the page. Ink changes by a slow fade.
- **New and next** is built from data: the six stage sets plus the next championship. Fewer sets deal fewer cards.
- One picture slot for full-frame art and one for a cut-out box, any proportion. When a picture is approved later, naming it in `releases.json` is the whole change. Prove it by giving Nauctis one in a case.
- "Nights can change. Check our Instagram before you travel." stands beside the week list until live data loads (D19). A running sale takes one line; no sale leaves no gap.
- Championships are cards from the deck: Jan 3, Feb 7, Mar 7 and May 2 cEDH without a time; Feb 20 and Mar 14 at noon, $15 and $30. They register on TopDeck, so their button says so. No flyers.

## DESIGN.md (300 lines at most, written after Home is finished)
Tokens and measured contrast pairs for both themes; type scale; grid; the cut edges, suits and card art with steps to make a new one; the card in every state (tonight, other day, closed, busy, empty, no
time, cancelled, full, release with and without a picture); week list; release stage; buttons, links, fields, messages (ok, error, waiting, sending); picture slots; motion with times and what
reduced motion does; how each other page should feel (verdict section 5); what never to do. Every part named by its class in `site.css`.

## Done when
- [ ] A table in your report lists the ten conditions and five grafts, each with the picture that proves it, at the widths the verdict names.
- [ ] `node tools/shot.mjs /design/site/` shows no errors and no sideways scroll at 320, 390, 768, 1280, 1440, 1600, 1920 in both themes, and at 320 and 390 with `?text=200`.
- [ ] Every `?case=` has a picture at 390 and 1440. Scripts off and reduced motion each have one; a small script in `.work/05a/` on `tools/cdp.mjs` may switch scripts off.
- [ ] `grep -nE 'style=|<style|onerror|onclick' design/site/*.html` finds nothing, and neither does a search for `innerHTML` in `design/site/js`.
- [ ] Contrast measured, not judged: 4.5:1 for text, 3:1 for controls, each ink with the text on it. Targets measured at 48px. Everything works by keyboard and by touch.
- [ ] You looked at your pictures for three rounds, and your report says what changed each time and what is still weak.

**Out of scope:** other pages (05b), managers' screens (05c), final wording beyond the verdict's (06), new pictures, Astro, changes to data or `public/`, committing.
**Do not repeat:** three screens of boxes on black; a hero cut off in mid-air; a hand that hides tonight; text under 14px; a disputed 2pm for cEDH; a layout that only works for this one week.
## Fix round (boss, 2026-12-21, D26): three changes, then accepted. Pictures in `.work/05a/fix/` at 390 and 1440
1. **Hold a seat only where a night has a seat count or a fee above $0.** Any other night says "Just come in" in the same column, plain words, no link. When that night leads the hero, the orange button reads "Get directions" and
   goes where the address button goes. A four-event card says "Hold a seat for the others" only if such a night is left on it. One test in `nights.js` feeds hero, cards, list, scripts-off lists and DESIGN.md. Show Dec 25, 26, Sep 1.
2. **"Register on TopDeck" only when the link's host is `topdeck.gg` or ends in `.topdeck.gg`;** any other outside link reads "Register online". Managers can type any https address.
3. **Move `.work/05a/art.mjs` to `tools/art.mjs`:** output path as its only argument, nothing else written. `node tools/art.mjs design/site/art.svg` leaves `git diff` empty.
