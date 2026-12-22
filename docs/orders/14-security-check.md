# Order 14: security check of the whole site

Final, with the technical advisor's changes. Goes out now, beside 13 (D39): attack a copy of the commit that has D39. Fixes wait until 13 is in; then look once at what 13 changed.

**Goal:** Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a site that could only belong
to Mulligan Games. Managers can change events, stock and sales themselves.

**To:** technical advisor, who attacks and reports and edits nothing. Then the coder, who fixes. **Needs:** 09 to 12 in one branch, build and tests clean.
**Read:** `CONTEXT.md` hard rules, D19, D25, D35.3, `docs/admin/architecture.md` ("Built"), `src/worker.js`, `src/worker/`, `src/admin/`, `public/js/{rules,api,forms}.js`, `public/_headers`, `wrangler.jsonc`, `migrations/`, `tools/build-*.mjs`, `src/demo/`, `test/`.

**Never cut, whatever this check finds:** login check at the origin, prepared statements, escaped output, audit log, cross-site request protection, a hostile-input test per route.

## How
Work in a copy (`git archive` into the scratchpad, `npm ci`, build), on a server you start and stop. Attack that server only: nothing against GitHub Pages, Cloudflare or the store's accounts. Try each attack; reading the code is not proof. `serve.mjs` sends every address to the Worker with `LOCAL=1`, so it cannot show an `/admin` spelling that slips past `run_worker_first`.
1 and 8 therefore run under local `wrangler dev` in the copy, `LOCAL` off, Access's signing keys stubbed, if the owner has said yes to downloading wrangler (ask the boss). If not: a small stand-in for that rule, written from Cloudflare's documents, and the real routing stays on the first-deploy list. Scripts and findings
go in `.work/14/` (not in git): this repo is public, so an open hole is never written in an order, a commit or an issue before it is fixed. Start with what this list misses.

**High:** a stranger reads or changes store or customer data, gets into the managers' area, or runs a script in somebody's browser. **Medium:** one person can harm a visitor or manager, or knock the forms, stock or nights out cheaply. **Low:** everything else.

## What to try
1. **Door.** Every page and route under `/admin`: no token, forged, `alg: none`, HS256, expired, not yet valid, another team, another application, no email. The same with odd spellings: `//admin`, `/Admin`, `/%61dmin`, `/admin%2Fapi`, `/x/../admin`, `/admin;x`, another method, a forged `Host`. The built managers' files hold no data and no email address. `LOCAL` stands in no file that is deployed.
2. **Database.** Every query takes its values through `?`. List each `${}` inside SQL text and where it comes from. A script makes the table of each route, each text field and its hostile-input test. A gap is a finding.
3. **Page.** Staff text, customer text and address text (`?night= ?game= ?q= ?want= ?hold= ?box= ?sent= #...`) on every page and in the Log: never markup, never a link that is not `https:`, never `</script>` out of a data block. The test against `innerHTML` and its relatives (12) covers all of `public/js` and `src`, not only the managers' files.
4. **Other sites.** A form and a script on another origin against every write; no `Origin`, `Origin: null`, `Sec-Fetch-Site`; framing. `Referer` and `Location` never lead elsewhere.
5. **Flooding.** Forms: 5 a minute per address. What if the `FORM_LIMIT` binding is missing: does the deploy build refuse, or are the forms open? `/api/live` and `/api/stock` read the database on each call: from Cloudflare's own documents, what does one person with a script cost or switch off, and is a 60 second cache in the Worker worth its lines? Costs: ten lines at most. How fast can one person fill a night (4 seats, 5 a minute) or push real requests out of the inbox's newest 200, and how does a manager undo it? Very long bodies, 10,000 fields, broken multipart.
6. **Spam check.** Missing, test, reused and foreign Turnstile answers are refused; an outage refuses in words and keeps the typed text (Cloudflare's side stubbed, as in `test/worker.test.mjs`).
7. **People's data.** Names and emails never in `/api/live`, `/api/stock`, addresses, the Log, `console` or an error answer. What stays in the browser of the shared shop computer after saving, throwing away, signing out and closing the tab (drafts and notes of 12)? What is left of somebody after Remove? Each sentence on Privacy still true after 12.
8. **Headers.** One set on files, Worker answers and errors. Each host in the policy is used by a page: `www.instagram.com` in `frame-src` looks unused, then it goes. No inline script or style.
9. **Public repo.** Reading only, from a full clone in the scratchpad: every branch and tag with its whole history, plus issues and pull requests: keys, tokens, emails, phone numbers, prices or terms of our work, customers. If something is there, tell the boss at once and touch nothing: rewriting history is the owner's decision.
10. **Packages.** `npm audit`, the lock file, what is loaded from elsewhere (only Turnstile). `sql.js` and demo code only in the preview; the preview sends nothing out and cannot be taken for the real managers' area. Other projects on the same github.io address can read what the demo saved in the browser, names too: does the preview say enough before somebody types?
11. **Daily job.** Only what `npm test` leaves out: twice in one night, never for a week, on the clock change: no night lost, doubled or moved, no form row deleted.

## Report (120 lines at most)
Findings by weight: number, high/medium/low, where (file and line), the steps that show it, the smallest fix, the test that would have caught it. Then what held, one line each. Then at most ten checks for the first real deploy (Access, D1, the daily job, limits, odd spellings of `/admin`), each with its command and the answer to expect: they go into 16.

## Fixing
The boss rules on each finding and writes the fix list for the coder in `.work/14/`. Smallest fix, a failing test first. High and medium are all fixed; a low one is fixed if it takes a few lines, or stays with a reason in DECISIONS.md. The advisor then runs the same attacks again, and a fresh agent repeats 1 and 7 without seeing the report. Two rounds at most.

## Done when
- [ ] No open finding above low, shown by the same scripts run again and by the fresh agent's 1 and 7. Each fix has a test that failed before it.
- [ ] The route table has no gap. `npm run check:all` and `npm run build:pages` pass; no page is heavier than its limit.
- [ ] The first-deploy list is ready for 16. The server is stopped.

**Out of scope:** new features, a new login, live accounts, committing, publishing. **Do not repeat:** a check `npm test` already proves, unless you can get around it.
