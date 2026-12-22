# Order 05e: managers' screens, what must be right before the coder builds

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of 05c. **Task:** eleven small changes in `design/site/admin/`, from the store-manager juror. 05c is accepted; nothing else changes.
**Read:** DECISIONS D31, order 08c (the new fields and routes), `.work/jury/early-m/` (pictures, `try.mjs`). **May touch:** `design/site/admin/`, `docs/admin/design.md`, `.work/05e/`.

**Words here are placeholders:** the writer (06) owns every final word. List each new slot in your report, with the most letters that fit.

1. **A lost change.** Tap minus, leave within half a second, and the change is gone. Whatever waits is sent when the page is left.
2. **Add a person,** on an open night: name, and how many seats (1). It says when this makes more than the seats ("This makes 17 of 16"). Such a row says "Added here" where the email stands, and Copy emails leaves it out. Sign-ups show
   their number of seats, and counts are seats, not rows.
3. **Closed or different hours on a date,** on Events: a third tab, Hours, with one small form: date, Closed or Open from and to, Save. Taking a date back is "Use usual hours", says "Nights on this date go back to normal", and has Undo.
   Before saving it names the nights that fall outside the new hours with how many signed up, says the website will show them as Cancelled and nobody is emailed, and links to each night for Copy emails. Today says so when today has its own hours.
4. **A full night:** Waiting stands above Signed up. When Move up goes over the seats, the question offers "Remove someone first".
   Fewer seats on a weekly night skip the dates with more people signed up (08c): the question now says those dates keep their seats.
5. **A night's buttons.** First row: Cancel this night, Add a person. Second row, links: Change, Take off the website. **Remove** sits behind the person's name, not on every row beside Move up.
6. **Cancelling:** beside Copy emails, "Paste them into Bcc, so players do not see each other's addresses", and "Copy a message": "Draft on Saturday, Dec 26 at 6pm is cancelled. Mulligan Games".
7. **Holds in the inbox:** "Put aside until..." with a date, a week ahead to start with. It is the only button on a want list or hold (they are stored as one kind); the rest are links. After saving: "Nobody is emailed. Copy the email to
   tell them." It then moves to a list "Put aside", soonest first, and says when the date has passed. Mark done stays the end of it.
8. **Hide** on a night, a weekly night, an item and a sale is called "Take off the website", and Show is "Put it back on the website".
9. **Sales form:** "This does not change any price", with a link to Shop items. Sale line: details, a full stop if there is none, then "Until Jan 2." It reads "one., until" today.
10. **Log:** a Find box over the lines on the page. An item's form has "Changes to this item", which opens the Log with its name in that box. This is also the way back to an old price; there is no second Undo.
11. **Sell lists** are plain lines now (08c, point 6), shown like a want list.

## Done when
- [ ] `try.mjs` run again (a copy, in your folder): the quantity is kept.
- [ ] A picture at 390 and 1280 for each of the eleven, dark; 2, 3, 4 and 7 in light too. Loading, refused and no connection for the two new forms.
- [ ] From Today on a phone, the taps to: cancel tonight (still three), add a walk-in tonight, close Dec 25.
- [ ] Hostile text as a walk-in's name stays plain text. 48px targets, 16px text, no sideways scroll at 320 to 1920 or with `?text=200`, on the changed screens.

**Out of scope:** repeating closed days, a price change from a sale, sending email, editing a sign-up, wiring (12, 13), committing.
**Protect:** adding singles with set and condition kept; "Nobody is emailed" with the names before cancelling; a saved price that shows the old one with Undo.
