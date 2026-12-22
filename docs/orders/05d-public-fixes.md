# Order 05d: public pages, what must be right before the coder builds

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of 05b. **Task:** six fixes in `design/site/`, from two early jurors and the boss's check. 05b is accepted; nothing else changes.
**Read:** DECISIONS D30, D31, order 08c (the new fields), `.work/jury/early-u/` (pictures). **May touch:** `design/site/` except `admin/`, `DESIGN.md` (the lines these change), `tools/art.mjs` (at the end), `.work/05d/`.

1. **Holding a set names the wrong thing.** `/shop/?hold=mtg-nauctis` writes "Hold one: Magic, Feb 5" and "Hold Feb 5 for me": `name(r)` finds the date on the drawn card first. Seven of ten sets do this. Take the name from the page's data.
2. **The hold heading lands 88px above the screen,** because the picture has no height yet when the page scrolls. Keep room for it first.
3. **Seat form: "How many seats?"**, 1 to 4, field `people`, 1 to start with, so a parent and a child take one form. When the party does not fit, say so before sending and let the button say Join the waitlist. The sent panel gives the
   number and has room for one link (it will lead to Write to us).
4. **Sell: one box, one card per line,** as on the want list (field `cards`), with an example line. Twelve cards took twelve boxes of 348px on a phone. The wear guide stands above or beside the box as help; nothing asks for a condition.
   Cash or credit, note, name and email stay. The row builder and its script go.
5. **Star Trek, Collector Booster:** the contents break inside brackets ("35%) or traditional foil double-sided token (65%"). Never split inside brackets. Check every line of `product-contents.json` and list the ones you changed.
6. **A date with its own hours** (08c, point 4). A closed one looks like Monday does now; different hours stand where the hours stand. On Visit, such dates in the coming four weeks get a short list under the table: "Thu, Dec 24: noon to
   5pm". `?case=days`: Dec 24 noon to 5pm, Dec 25 closed. On Events the holiday line stands beside "This week", as on Home.

## Done when
- [ ] Holding each of the ten sets fills in its real name, shown as a printed list. The heading is inside the screen at 390 and 1440.
- [ ] A picture at 390 and 1440, both themes, for: the seat form with 3 seats and 2 left, its sent panel, Sell, the Collector Booster, and `?case=days` on Home, Events and Visit.
- [ ] A list of 50 lines works by thumb and by keyboard, and every state of the seat and sell forms from 05b still holds.
- [ ] No errors, no sideways scroll at 320 to 1600, nor at 320 and 390 with `?text=200`. The inline and `innerHTML` searches still find nothing.

**Out of scope:** new words beyond these (06 has them), Singles and Diva Fever (accepted as they are), layout changes nobody asked for, committing. **Do not repeat:** a check made only with the set that has a picture.
