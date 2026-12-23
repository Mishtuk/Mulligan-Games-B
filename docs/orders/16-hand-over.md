# Order 16: hand-over

**Goal:** the owner can launch this site and run it alone, without us, and knows honestly what is not proved.

**Why:** the README still describes the first build (seven pages, `global.css`, "We will email you back"), and what the owner needs is spread over HANDOFF, DECISIONS and reports that are not in the repo.
**Needs:** the state of `rebuild`. It touches no file of 15c, so it runs beside it. Anything about the Inbox, holds and Shop items is read once more after 15c is merged.
**Read first:** `HANDOFF.md` ("Carry into the orders", "Waiting on the owner"), D40 to D43, `docs/admin/architecture.md` section 8, `docs/jury/loop-3-verdict.md` section 8. In `V:/MulliganGamesB/.work/14/` (not in git): the end of `report.md` and of `fixes.md`.

## Files
| | File | Who |
|---|---|---|
| 1 | `README.md`, new, at most 90 lines: what the site is, run and check it, add a set, where things are, what nobody has tried | second coder |
| 2 | `docs/launch.md`, new: put it live, the checks after it, how to go back | second coder |
| 3 | `test/restore.test.mjs`, new; in `wrangler.jsonc` only commented lines to fill in | second coder |
| 4 | `docs/managers.md`, new, one page | writer |
| 5 | `docs/questions.md`, new, one list | writer |

The coder works in `V:/MulliganGamesB-sets`; the writer in the same folder, only in files 4 and 5. Two files instead of one long README, because the owner has `launch.md` open on one day and never again.

## 1. README.md
- Everything old goes that is not true today; check each command by running it. `docs/photo-swap.md` too: if the site has no place for a photo any more, the file goes and question 1 says that we build the place when the photos are there.
- **What nobody has tried:** Safari, Firefox, a real phone, a screen reader, a real mail program; Cloudflare itself (sign-in, database, spam check, limits, daily job).
- **What it does not do:** it sends no email and takes no payment. "Take one off" does not remember, and two managers in the same second count down from one number (D42.9). Form entries stay until somebody deletes them, and a deleted one can still be brought back from the database's history or an old backup for a while.
- *Done:* every command was run and does what the line says; every path exists; nothing from the first build is left.

## 2. docs/launch.md
Written for somebody who is not a programmer: one thing a step, the exact words on the button, then **"You should see"**, then what to do if not. Take each Cloudflare step from its own documents (developers.cloudflare.com), with link and date, not from memory. What we could not try carries the mark "not tried by us".
- **Before you start:** what costs money (plan, domain), what to have ready, and a table of every value: what it is, where Cloudflare shows it, which file and line it goes into, public or secret. A secret never goes into a file.
- **Live, in this order:** account and plan, domain, database with its first rows, managers' sign-in, spam check (Turnstile), the values, `check:all`, `build:deploy`, deploy. **Watch:** `wrangler.jsonc` has no address for the site yet, and `workers_dev` is off, so without a `routes` line a deploy succeeds and nothing answers.
- **Checks after it,** numbered, each with the expected answer. The ten in `report.md` and the eleventh in `fixes.md` (Sign out, then Back), written as plain checks: what must come back, never why we ask. Signed out on `/admin` comes first: if anything but the sign-in page, 403 or 404 comes back, take the address off again and stop. Then **one real entry through each of the four forms:** without `FORM_LIMIT` or the spam check's secret every form is refused; say how that looks and how to tell the two apart. Then Cloudflare's own visitor counter off (or Privacy is wrong), and its free limit rule on `/api/*`.
- **Going back:** the last version of the site; the database to a moment; the database from a backup file. What each one loses, and that going back with the site does not take the database along. When to make a backup, where to keep it (it holds names and emails), when to delete it.
- *Done:* every check that can run here was run against the Worker with `LOCAL` off (`.work/14/srv.mjs` is such a server), and the expected answer is the one that came. Somebody who has not seen the project reads it from top to bottom and names every step where they would have to guess: none is left.

## 3. The drill
`test/restore.test.mjs`: a database from `migrations/` and `tools/seed-d1.mjs`, with one entry of every form, a closed day, a sale and a title of `<img src=x onerror=alert(1)>`; written out as an SQL file, read into an empty database, compared table by table; then `/api/live` answers the same from both. Only made-up people. It proves our tables and the file, not Cloudflare's own export: `launch.md` has the owner do that once with an empty test database, before the first customer.
- *Done:* the test passes, and fails when one row is left out.

## 4. docs/managers.md
One printed page, short sentences, the words that stand on the buttons: cancel a night, add a card, close a day, put up a sale, the Inbox (put aside, take one off, done, delete). For each: where to tap, what the website shows then and how soon, how to undo it. Also: signing in and out, "Not saved", and that nobody gets an email.
- *Done:* the coder does all five on a phone width (390) with the page alone, word by word, and each ends as the page says. Again for the Inbox after 15c.

## 5. docs/questions.md
One list, most useful first, each question answerable in a sentence, with what the site says until then. The judge's seven lead it, in that order. Then what is still open under "Waiting on the owner"; what the owner has answered or what no longer matters goes. At the end, apart: what waits for a yes (going live, merging into `main`, a new public preview, plan and domain, downloading Cloudflare's tool, the publishers' larger pictures).
- *Done:* no question asks two things; nothing from HANDOFF is lost without a reason in the report. The boss then puts a link into HANDOFF in place of the old list.

## Limits
- The repo is public: no names, mail addresses, account names, keys, prices of our work, and nothing about what a security check found.
- **Do not download or run Cloudflare's tool:** that waits for the owner's yes. Nothing is published, merged, bought or signed up for.
- `npm test` green. Not `check:all` (15c runs it). No commits. Servers stopped.

**Out of scope:** new features, changes to the Worker, the pages or the words on them.
