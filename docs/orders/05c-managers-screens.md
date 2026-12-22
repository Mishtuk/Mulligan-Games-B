# Order 05c: the managers' screens

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** designer of direction c, beside 05b. **Task:** Today, Events, Shop items, Sales, Inbox and Log as working HTML in `design/site/admin/`, for busy people with a phone at a counter.
**Read:** `DESIGN.md`, verdict section 5 (managers' area), order 05a "Built to be moved", DECISIONS D19 to D22 and D26, `docs/admin/design.md` (its "Look", sign-in, roles, photos, bulk paste and Sealed screen are void),
`src/admin/index.js` (what each action really does), `public/js/rules.js` (fields, limits, error words), `public/js/api.js`, `src/demo/sample-rows.js`.
**May touch:** `design/site/admin/` (pages, `admin.css`, `js/`, own fixtures), `docs/admin/design.md` (rewrite it to describe exactly what you drew, 150 lines at most), `.work/05c/`.
`site.css` and `DESIGN.md` belong to the other designer: use them, and list anything you need changed in your report. Import `art.js`, `nights.js` and `theme.js` from
`design/site/js/`. Nothing of the glass case comes along: no glass, light tube, reflection or its typeface.

## Character
The site's type, inks and suits on flat rows. No fan, tilt, shuffle, rotation or large pictures. Quick, calm and forgiving. Phone first; at 1280 a real two-column layout, not a stretched phone.

## Screens
- **Today:** tonight's nights with seats taken and waiting, new inbox counts (want lists and holds, sell lists, messages), three big actions (add a single, add an event, add a sale), the last five changes.
- **Events:** coming nights by week, and the weekly nights they come from. Chips in words: open, full, waiting, cancelled, hidden. Who signed up, move up from the waitlist, remove.
- **Shop items:** find, add, change price and quantity in the row, sold out, hide. "Save and add another" keeps game, set and condition, clears the rest and returns to the name.
- **Sales:** title, details, start, end; coming, running, ended; shown as the public page will show it.
- **Inbox:** sign-ups, want lists and holds, sell lists with their cards, messages. Mark done and undo it; delete for good behind a question.
- **Log:** when, who, what changed from what to what, in sentences; filter by person and area. The last 500, read only. Inbox rows hold a number and no name, on purpose.

## What the back end really does (the screen must say it)
- Nothing emails players or the store. Cancelling a night with sign-ups shows who they are first, with "Copy emails", and says the website will show Cancelled.
- Events, items and sales are never deleted, only hidden or cancelled, so both can be undone. Only inbox rows can be deleted, and that cannot be undone.
- A weekly night: changes reach every coming date except dates somebody changed by hand. Its weekday cannot change; hide it and add a new one. Showing it again also shows dates hidden one by one, while a cancelled
  date stays cancelled; the screen says so and offers Cancel for a single night.
- One date of a weekly night cannot move to another day: cancel it and add an event. Its seats cannot go below the people signed up. A weekly seat change can, so show who is signed up first.
- Seats and fee choose the public words (D26): with either one the site says Hold a seat, with neither it says Just come in. The form shows which, as it is typed.
- An event's notes are public: the label reads "Shown on the website". The date starts at today, and a past date warns before saving, because it would save and never be listed.
- An outside sign-up link (TopDeck) means the site takes no sign-ups for that event; the field says so, and warns when people have already signed up here. Time may be empty: "time to be announced".
- Money is typed as 3, 3.5 or $3.50 and shown as $3.50. An empty price shows "Ask at the counter" on the site; an empty fee shows no fee.
- There is no sign-in page of ours: Cloudflare asks before the page opens. Signed out: "You were signed out. Reload to sign in." with typed text kept. In the preview the bar reads "Demo: changes stay in this
  browser. Nothing here reaches the store or its website." with a reset, and the log names the person "you (demo)".

## States, for every list and form
Loading, empty with its add button, failed with Try again, saving, saved, field errors at the field with focus on the first, refused by the server, no connection. Ask before, or offer Undo after, never both for one
action. A message never covers the field in use and is never the only record. Leaving a half-typed form asks first. Hostile text such as `<img src=x onerror=alert(1)>` shows as plain text everywhere.

## Done when
- [ ] On a phone, cancelling tonight takes three taps from Today, shown in three pictures. Ten singles go in by keyboard alone with no mouse, shown by a script or a key-by-key list.
- [ ] Each screen at 390, 768 and 1280, both themes, with `node tools/shot.mjs`: no errors, no sideways scroll at 320 to 1920, or at 390 with `?text=200`.
- [ ] Each state above and each back-end line has a picture. Fixtures use the back end's own field names, and every made-up row starts with "Sample:".
- [ ] Targets are 48px, text is 16px or more, contrast is measured, and every status is a word as well as a colour. The inline-style, inline-script and `innerHTML` searches from 05a find nothing.
- [ ] Every field in `rules.js` for weekly, events, items and sales has a place, a label and its limit, or a line in your report on why it is not shown.

**Out of scope:** roles, staff list, passwords, photos, bulk paste, charts, reports, a releases screen, wiring to the back end (12, 13), public pages, committing.
**Do not repeat:** the old "Back office" look; status by colour alone; a button that promises an email.
