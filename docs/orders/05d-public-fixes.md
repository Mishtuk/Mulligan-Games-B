# Order 05d: public pages, what must be right before the coder builds

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of 05b. **Task:** seven fixes in `design/site/`, from two early jurors, the boss's check and the design advisor. 05b is accepted; nothing else changes.
**Read:** DECISIONS D30, D31, order 08c (the new fields), `.work/jury/early-u/` (pictures). **May touch:** `design/site/` except `admin/`, `DESIGN.md` (the lines these change), `tools/art.mjs` (at the end), `.work/05d/`.

**Words here are placeholders:** the writer (06) owns every final word. List each new slot in your report, with the most letters that fit.

1. **Holding a set names the wrong thing.** `/shop/?hold=mtg-nauctis` writes "Hold one: Magic, Feb 5" and "Hold Feb 5 for me": `name(r)` finds the date on the drawn card first. Seven of ten sets do this. Take the name from the page's data.
2. **The hold heading lands 88px above the screen,** because the picture has no height yet when the page scrolls. Keep room for it first.
3. **Seat form: "How many seats?"**, field `people`: four buttons in one row, 1 to 4, right after the night, 1 to start with, so a parent and a child take one form. Too many: "2 seats left. Choose 2, or join the waitlist for all 3.", before
   sending, and the button says Join the waitlist. The sent panel gives the number and has room for one link (it will lead to Write to us).
4. **Sell: one box, one card per line,** as on the want list (field `cards`), in the want list's box, with the example "4 Brainstorm, light play". Twelve cards took twelve boxes of 348px on a phone. At 1440 the wear guide stays
   beside the box; on a phone it is one closed line under it, "How worn is it?". It starts: "Add the wear if you know it. We check every card with you anyway." Nothing asks for a condition.
   Cash or credit, note, name and email stay. The row builder and its script go.
5. **Star Trek, Collector Booster:** the contents break inside brackets ("35%) or traditional foil double-sided token (65%"). Never split inside brackets. Check every line of `product-contents.json` and list the ones you changed.
6. **A date with its own hours** (08c, point 4). A closed one looks like Monday does now; different hours stand where the hours stand, and nights outside them say Cancelled. On Visit, such dates
   after the seven in the table get a short list under it: "Thu, Jan 7: noon to 5pm". `?case=days`: Dec 27 noon to 5pm, Dec 30 closed, Jan 7 noon to 5pm (the test clock is Dec 26). On Events the holiday line stands beside "This week", as on Home.
7. **Singles while none are listed.** Hide the game buttons. The yellow box gets a button, "Put it on my want list", which carries the typed name there. Below: "No singles are listed yet. Tell us the card you want." Once there are singles, it
   is the search as drawn.

## Done when
- [ ] Holding each of the ten sets fills in its real name, shown as a printed list. The heading is inside the screen at 390 and 1440.
- [ ] A picture at 390 and 1440, both themes, for: the seat form with 3 seats and 2 left, its sent panel, Sell, the Collector Booster, Singles with none listed, and `?case=days` on Home, Events and Visit.
- [ ] A list of 50 lines works by thumb and by keyboard, and every state of the seat and sell forms from 05b still holds.
- [ ] No errors, no sideways scroll at 320 to 1600, nor at 320 and 390 with `?text=200`. The inline and `innerHTML` searches still find nothing.

**Out of scope:** new words beyond these (06 has them), Diva Fever (accepted as it is), layout changes nobody asked for, committing. **Do not repeat:** a check made only with the set that has a picture.
