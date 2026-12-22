# Order 06: words for every page and message

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** writer; the design advisor reads the decks for fit. **Task:** two lists of words: `docs/copy/pages.md` (public) and `docs/copy/admin.md` (managers). Per line: slot, file, words now, new words, most letters that fit, why. Only lines
that change, plus every line that states a fact, with its source.
**Read:** `CONTEXT.md`, `DESIGN.md` "Words", DECISIONS D22, D25, D26, D28 to D31, `docs/research/{web-writing,mulligan-games,instagram}.md`, the pages in `design/site/` at commit f774811, orders 05d and 05e (parts being added now).
**May touch:** `docs/copy/`, and the "Words" part of `DESIGN.md` only after 05d is done, because its designer edits that file. No page and no code: the coder puts the words in with orders 09 to 13.
**You own every final word;** the words in 05d and 05e are placeholders. Do the existing lines now, and the new slots after both designers' reports, which list them with the most letters that fit.

## Rulings to write from
- **Promise only what the website does by itself.** It keeps what was sent and shows it to the managers. It emails nobody, and the owner has not said who answers or how fast. So these go: "We answer here", "We write to you here", "We write
  back", "We write to you at ... if we have it", "If a seat opens we write to you", "We use it if the night changes", "We tell you at the counter whether it is on the shelf". Say why the email is asked for and what to do now ("The store has
  your list. Want to know today? Ask at the counter."). Give each a second version for the day the owner says they do answer.
- **Holding:** the button everywhere is "Ask us to hold one". After sending: "Not held yet", then what happens at the counter.
- **Seat sent:** the seat is held and how many; no email follows; how to cancel (a link to Write to us). **Waitlist:** a place in line; the managers move people up by hand; look here again or ask.
- **Refused seat:** keep the one text for every cause; it must not tell a stranger whether an address is on the list.
- "There is a Commander table every day we are open" and "Magic Academy teaches Magic on Sundays at 4" are true by today's calendar and false the day a night is cancelled. Home fills the second one from live nights. The first becomes a line
  that stays true, such as where to find the crown on this week's nights.
- EDH and Commander are the same game: our own words say Commander, one line says so, and event names stay as the store types them.
- "14 nights" in one week is "14 events". Decide when Home says "Tonight" and when "Today" (an event at noon is not tonight).
- Hours not confirmed: one sentence for Home, Events and Visit, and a short form for a row of the hours table, which now repeats "Holiday hours: check our Instagram" five times. "Check first" is the word at a night.
- Preview only: "Demo: this stays in your browser. The store does not get it." by each button and in each sent panel.

## Lines to go through
- Every heading, first line, button, help, mistake, sent, refused, too many tries, no connection, spam check blocked, scripts off, empty, failed and loading text on the ten public pages; page titles (60) and descriptions (155).
- Privacy whole: one sentence per form on what is kept and why, the number of seats, the spam check, the network address, the theme. Say nothing about how long; mark it for the owner.
- Managers: every question before an action, every result, help lines, the new parts in 05e, and the ready message for a cancelled night.

## Done when
- [ ] Both lists are complete: a search for each phrase named above finds a new line for it. No line needs a made-up fact; each fact names its source file.
- [ ] Every line fits its slot at 390, counted; the longest variants are marked. No "The" headings, no exclamation marks, no price nobody typed, no words of an online checkout, a starter deck is never a pack.
- [ ] A last section "Waiting for the owner": each sentence that could be better with one answer, and the question.

**Out of scope:** layout, event names, publishers' text, new sections, committing. **Do not repeat:** a joke where a fact is wanted; a promise about time or email.

## Second pass (first pass accepted, D32)
Fixes 1 to 5 go in at once, before 09 starts; 6 after both designers' reports, with the new slots and DESIGN.md "Words".
1. **How the store pays** (D32.2): a new line for each place that says cash or credit: Home (description, heading, text), Sell (description, first lines, step three, the question on the form and its help, "What credit buys", the sent line), the
   404 card. "Rates are set at the counter" becomes "Ask at the counter what we pay." The old words become second versions.
2. **Free play** (D32.2): new lines for the hero and the line under it (it stands right under "Stop in and stay for a game", so do not repeat that), the card note and its hidden name, the row in the week list, and the same row with scripts off
   ("Free play" in `src/pages/index.astro`). The old words become second versions.
3. **Waitlist and hold, second line** (D32.5): asking at the counter before you come is the trip itself. Name Instagram too.
4. **Delta Reign summary** (D32.6): "with", not "built around".
5. **Notes tag** in `admin.md` (D32.3): "Shown on the website", no second choice, and a help line: players read it under the event on Events, so keep it short. Take it off "For the coder".
6. The new slots.
