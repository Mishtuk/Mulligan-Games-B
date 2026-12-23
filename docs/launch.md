# Put the website live

For the owner. You do not need to know programming. Do one thing at a time, from top to bottom. After each step stands what **you should see**. If you see something else, read "If not" and do not go on.

- **"Not tried by us"** means: we had no Cloudflare account. The step comes from Cloudflare's own page, linked beside it and read on December 22, 2026. Cloudflare may have moved a button since.
- **"Our guess"** means: Cloudflare's page does not say it either.
- **`YOUR-DOMAIN`** is your web address without `https://`, for example `cards-to-try.com`. Type your own in its place, everywhere.
- A line in a grey box is a command. Copy it, paste it into the black window (step 1, point 3), press Enter, and wait until you can type again. Several lines: one after the other. To copy something out of that window, mark it with the mouse and press Ctrl+C (Mac: Cmd+C).
- A grey box with **File:** above it is no command. It shows how lines in a file look when you are done.
- **"Call"** means: stop, and ask the person who looks after the code. Write their name and number on this page when you print it.

## Before you start

**What costs money**

| What | Price |
|---|---|
| Cloudflare's Workers plan | Free, or Paid from $5 a month ([prices](https://developers.cloudflare.com/workers/platform/pricing/)). **We suggest Paid.** Free has a daily limit. Once it is used up, forms, lists and the managers' pages are off until midnight UTC, which is 7 or 8 in the evening here ([limits](https://developers.cloudflare.com/workers/platform/limits/)) |
| The web address | Paid each year. Cloudflare shows the price before you buy |
| Sign-in for managers, spam check | Free plans. The sign-in asks for a card all the same and does not charge it ([setup](https://developers.cloudflare.com/cloudflare-one/setup/)) |

**Have ready**

- A computer with Windows 11 or a Mac, and Google Chrome on it.
- A bank card, and an email address that will still be yours in five years.
- Your phone with an authenticator app on it, for example Google Authenticator (free), for the second lock in step 2.
- The email address of every manager. A second address of your own, for check 6.
- A password manager, or a sheet of paper that you lock away.
- Your answers to questions 14, 42 and 47 in [questions.md](questions.md). If one of them changes the website, wait for that change.

**Every value you will need.** You collect them on the way. Only the last one is secret.

| Value | What it is | Where you find it | Where it goes | |
|---|---|---|---|---|
| Domain | your web address | step 3 | `wrangler.jsonc`, line 9, and `src/lib/site.js`, line 3 | public |
| Database id | the number of your database | printed in step 4 | `wrangler.jsonc`, line 20 | public |
| Team name | your name at Cloudflare's sign-in | **Zero Trust**, then **Settings** | `wrangler.jsonc`, line 10 | public |
| AUD tag | the number of the managers' door | step 5 | `wrangler.jsonc`, line 10 | public |
| Site key | spam check, the half on the page | step 6 | `src/lib/site.js`, line 15 | public |
| Secret key | spam check, the other half | step 6 | **into no file, no email, no chat.** Typed once, in step 10 | **secret** |

## 1. Folder on your computer

1. Install Node.js, version 24 or newer, from nodejs.org: the installer for your computer, on Windows the file that ends in `.msi`. Keep every suggestion it makes.
2. Tell the person who looks after the code: "Yes, make the new site the main one", and wait until it is done, or you get the first version. They also give you the address of the website's GitHub page. Open it, click **Code**, then **Download ZIP** ([GitHub](https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives)). Right-click the file, **Extract All**, into a folder that stays. Windows often makes a folder inside a folder: yours is the one with the file `package.json` in it.
3. Open the black window **in that folder**. Windows: open the folder, click into the address line at the top, type `cmd`, press Enter. Do not use PowerShell, it writes one of the files below in a way that does not work. Mac: open Terminal, type `cd` and a space, drag the folder into the window, press Enter. Do this again each time you need a new window: it must always be in this folder.
4. Run these two. The second takes several minutes and opens no window.

```
npm ci
npm run check:all
```

**You should see** a file `launch.md` in the folder `docs`, and at the end a list where every line says PASS.
**If not:** "not recognized" or "not found" means Node.js is missing: do 1 again, then open a new black window. A line with FAIL: call. Nothing is online yet.

## 2. Account and plan (not tried by us)

1. Open [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), type your email and a new password, select **Create Account** ([account](https://developers.cloudflare.com/fundamentals/account/create-account/)). Open the email they send and confirm.
2. Turn on the second lock: **My Profile**, **Authentication**, **Mobile App Authentication**, **Add**. Scan the square code with the app and type the six digits ([two-factor](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/)). Print the backup codes. Whoever gets into this account owns your website.
3. Buy the Workers Paid plan. *Our guess:* **Workers & Pages** on the left, then **Plans**. Cloudflare's pages give the price but not the button.

**You should see** the word Paid on the Workers & Pages page *(our guess)*.
**If not:** go on with Free and buy it later. The site works the same until the daily limit.

## 3. Domain (not tried by us)

**A new address:** open **Register domains**, type the name, **Search**, **Purchase**, fill in the form, **Complete purchase** ([buying](https://developers.cloudflare.com/registrar/get-started/register-domain/)). It renews by itself each year. Open the email that asks you to confirm your address, or the domain stops working.

**An address you already have somewhere else** ([moving it](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)):
1. **Domains**, **Onboard a domain**, type it, **Continue**, choose the Free plan. This plan is for the domain and has nothing to do with step 2.
2. Cloudflare shows a list of DNS records: where the website is, and where email goes. **Do you have email at this address?** Then go no further until the company that runs your email has looked at this list with you. A missing line (type MX or TXT) stops your mail.
3. Cloudflare shows two names, called nameservers. At the company where you bought the address, ask them, or do it yourself in your account there: "Turn off DNSSEC, and replace the nameservers with these two." Copy them letter by letter.

An old website at this address stays online until step 9.

**You should see** the word **Active** beside the domain on the **Domains** page. A moved address can take up to 24 hours, and Cloudflare sends an email.
**If not** after a day: compare the two nameservers again.

**Then, for the domain:** open **SSL/TLS**, **Edge Certificates** and turn on **Always Use HTTPS** ([https](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/)).

## 4. Database and its first rows (not tried by us)

This uses Cloudflare's own tool, called wrangler. The first command asks whether npm may fetch it: type `y`.

```
npx wrangler login
npx wrangler d1 create mulligan
```

The first opens your browser: allow it. The second makes the database ([database](https://developers.cloudflare.com/d1/get-started/)). **If it asks to add something to your file, answer No**: the place is there already.

**You should see** `Successfully created DB 'mulligan'` and a line with `"database_id"`. The id is long and has letters in it.
**If not:** if it says the name exists already, you made it before. Open **D1 SQL database** in Cloudflare's dashboard and copy the id from there.

Now put the id into the file:

1. In the folder, open `wrangler.jsonc` with Notepad: right-click it, **Open with**. Mac: TextEdit, and first take the tick off **Edit**, **Substitutions**, **Smart Quotes**, or the file breaks.
2. In line 20 replace `<from wrangler d1 create mulligan>` with the id. The quote marks stay. Save.

Then run these one after the other. Answer `y` when one asks.

```
npx wrangler d1 migrations apply mulligan --remote
mkdir downloads
node tools/seed-d1.mjs > downloads/seed.sql
npx wrangler d1 execute mulligan --remote --file downloads/seed.sql
npx wrangler d1 execute mulligan --remote --command "SELECT count(*) AS nights, max(date) AS last FROM events WHERE weekly_id IS NOT NULL"
```

They make the empty tables, write your weekly nights and the known championships into a file, send the file, and count ([commands](https://developers.cloudflare.com/d1/wrangler-commands/)).

**You should see** `nights` with 52, and a date about four weeks away. Write that date down for check 9.
**If not:** 0, or "no such table", means one of the lines did not run. Run all five again from the top; that does no harm. That the folder `downloads` exists already is no error.

## 5. Managers' sign-in (not tried by us)

1. In the Cloudflare dashboard select **Zero Trust**. Choose a team name, for example the store's name, and the **Zero Trust Free plan** ([setup](https://developers.cloudflare.com/cloudflare-one/setup/)). Do not change the team name later: nobody could sign in any more.
2. **Zero Trust**, **Integrations**, **Identity providers**, **Add new identity provider**, **One-time PIN** ([PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)). Managers then get a code by email and need no password.
3. **Zero Trust**, **Access controls**, **Policies**, **Add a policy** ([policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/policy-management/)). Name: Managers. Action: **Allow**. Session duration: 8 hours, or the next shorter one. Rule: **Include**, **Emails**, and each manager's address, your second one too. **Save**.
4. **Zero Trust**, **Access controls**, **Applications**, **Create new application**, **Self-hosted and private**. If it asks for a name: Managers' pages ([application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/)). Then:
   - **Add public hostname**: your domain, subdomain empty, path `admin`.
   - **Add public hostname** once more: your domain, subdomain empty, path `admin/*`. You need both ([paths](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/)).
   - **Access policies**: the one called Managers.
   - Identity providers: only **One-time PIN**.
   - **Session Duration**: 8 hours, or the next shorter one.
   - **Create**.
5. In the list of applications select **Edit** for the new one, open **Additional settings** and copy the **Application Audience (AUD) Tag** ([AUD tag](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)).

**You should see** one application with two addresses, and have a long AUD tag in your notes.
**If not:** open it with **Edit** and add what is missing. Do not make a second one: it has another AUD tag.

*A new manager:* add the address under **Policies**. *A manager who leaves:* take the address out there, then **Zero Trust**, **Team & Resources**, **Users**, tick it, **Action**, **Revoke**. Only both together shut the door at once.

## 6. Spam check (not tried by us)

Open **Turnstile**, **Add widget** ([widget](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/)). Name: the store. Region: **Rest of World**. Hostname: your domain. Mode: **Managed**. **Create**.

**You should see** two keys. The **sitekey** goes into your notes, the **secret key** into the password manager.
**If not:** open the widget in the list. If the secret key is nowhere to be seen, make a new widget and use its two keys.

## 7. Values in the files

Open each file with Notepad (Mac: TextEdit) and change only what stands here. Quote marks, commas and brackets stay.

**`wrangler.jsonc`**, lines 9 and 10: take away the two slashes at the start, then put in your values. Without line 9 everything looks fine and no address answers.

**File:**
```
  "routes": [{ "pattern": "cards-to-try.com", "custom_domain": true }],
  "vars": { "ACCESS_TEAM": "your-team-name", "ACCESS_AUD": "the long AUD tag" },
```

The team name is only the first part, without `.cloudflareaccess.com`. Never add a line with `LOCAL` here.

**`src/lib/site.js`**, line 3: replace `https://mulligangames.example` with `https://YOUR-DOMAIN`, without a slash at the end. Line 15: put the site key between the two quote marks.

**You should see** in `wrangler.jsonc` no `<` any more, and no slashes at the start of lines 9 and 10. Save both files.

## 8. Build

```
npm run build:deploy
npm test
```

**You should see** "page(s) built" and "Complete!" after the first, and `fail 0` near the end of the second.
**If not:** "DEPLOY build refused" names the value that is missing in `src/lib/site.js`. Go back to step 7. `fail` with any other number than 0: call.

## 9. Put it online (not tried by us)

**Does an old website stand at this address?** Then open your domain in Cloudflare, **DNS**, **Records**, and take a picture of the whole list, so that you can type it in again. Then delete every line of type A, AAAA or CNAME whose name is just your domain, or `www`. Leave all others alone, above all MX and TXT. The old website is gone from that moment, so go straight on.

```
npx wrangler deploy
```

**You should see** your web address near the end, and no line that says ERROR *(our guess; [the page](https://developers.cloudflare.com/workers/wrangler/commands/workers/) does not show it)*. Wait five minutes, then open `https://YOUR-DOMAIN`: the new website.
**If not:** wait another ten minutes, the lock for the address is being made. Still nothing: look at lines 9 and 10 of `wrangler.jsonc` once more (step 7), then deploy again. An error about an existing DNS record: delete it as above, then deploy again ([why](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)).

**Now do check 1, before anything else.** Until step 10 every form is refused. That is right.

## 10. Secret key (not tried by us)

```
npx wrangler secret put TURNSTILE_SECRET
```

It asks for the value. Paste the **secret key** and press Enter. It stays invisible, and it is live at once ([secrets](https://developers.cloudflare.com/workers/configuration/secrets/)).

**You should see** `Success! Uploaded secret TURNSTILE_SECRET`.
**If not:** run it again. The new value replaces the old one.

**So that `www` works too** (not tried by us): in your domain open **Rules**, **Overview**, **Create rule**, **Redirect Rule**, **Wildcard pattern** ([steps](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/), [values](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/)). Request URL `https://www.*`, target URL `https://${1}`, status code 301, **Preserve query string** on, **Deploy**. If it offers to make a DNS record for `www`, say yes.
**You should see** your website when you open `https://www.YOUR-DOMAIN`.
**If not:** your domain, **DNS**, **Records**, a new record: type A, name `www`, IPv4 address `192.0.2.1`, **Proxied** ([page](https://developers.cloudflare.com/pages/how-to/www-redirect/)).

# Checks after it

All of them, in this order, before you tell anybody about the site. Only check 9 needs a day and then a week: do not wait for it. Use a **private window** in Chrome (Ctrl+Shift+N, Mac: Cmd+Shift+N) where it says so: there you are signed out.

A command that prints nothing, or a line that begins with `curl:`, has not reached the site. Wait ten minutes and run it again.

Behind each check stands whether we got the same answer from the site's own program, running on our computer in place of Cloudflare.

**1. Managers' door.** Private window. Open these four, each after `https://YOUR-DOMAIN`: `/admin`, `/admin/`, `/admin/inbox/`, `/admin/api/me`.
*Must come, all four times:* Cloudflare's sign-in page, or the words "Sign in to use this page."
Only the words, and never Cloudflare's page: nobody gets in, but managers cannot sign in either. Look at step 5 again: both addresses, and the policy.
**Anything else: take the site off (below) and call.** Above all when you see a person's name, an email address or the word `rows`, here or in check 2. *(We got "Sign in to use this page.". Cloudflare's page, which comes before it, is not tried by us.)*

**2. Again, with a false pass.**
```
curl -sS -i -H "Cf-Access-Jwt-Assertion: a.b.c" https://YOUR-DOMAIN/admin/api/me
```
*Must come:* 302 or 403 in the first line. Anything else: take the site off and call. *(We got 403. Not tried by us at Cloudflare.)*

**3. Again, in odd spellings.** You do not have to understand them. Copy each line (on a Mac write `/dev/null` for `NUL`). Each prints one line for every address, with a number in front.
```
curl -sS -o NUL --path-as-is -w "%{http_code} %{url} %{redirect_url}\n" "https://YOUR-DOMAIN/{%61dmin/,admin%2F,/admin/,Admin/,x/../admin/}"
```
*Must come:* 302, 307, 403 or 404 in front of each. A 200 here is an empty page: write down which one, and go on.
```
curl -sS -o NUL --path-as-is -w "%{http_code} %{url} %{redirect_url}\n" "https://YOUR-DOMAIN/{%61dmin/api,admin%2Fapi,admin/%61pi,/admin/api,Admin/api}/{items,inbox/requests,inbox/signups}"
```
*Must come:* 302, 307, 403 or 404 in front of each. **A 200 here: take the site off and call.** *(We got 403 and 404. Not tried by us at Cloudflare.)*

**4. Two ordinary pages.**
```
curl -sSI https://YOUR-DOMAIN/
curl -sSI https://YOUR-DOMAIN/nope
```
*Must come:* 200 in the first line of one, 404 in the other, and in both a line `content-security-policy` and a line `strict-transport-security`. If one is missing: call. *(We got this.)*

**5. No second address.** **Workers & Pages**, `mulligan-games-b`, **Settings**, **Domains & Routes** ([page](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)).
*Must come:* only your domain is on. If `workers.dev` or **Version URLs** is on, select **Disable**. *(Not tried by us.)*

**6. A manager who leaves.** Sign in at `/admin` with your second address, in a private window. In your normal window take that address out of the policy (step 5, point 3). Then **Zero Trust**, **Team & Resources**, **Users**, tick it, **Action**, **Revoke** ([page](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/)). Wait a minute, then load the managers' page in the private window again. Type that address once more and ask for a code.
*Must come:* the sign-in page, and no code in your mail. The page says a code was sent all the same; that is normal. *(Not tried by us.)*

**7. Ten times in a row.**
```
curl -sS -w "%{http_code} " -X POST -d a=1 "https://YOUR-DOMAIN/api/contact?[1-10]"
```
*Must come:* a few times 303, then "Slow down429". Cloudflare counts roughly, so it may start a little later than after five. Nothing is saved by this. *(We got five times 303, then five times 429.)*
Ten times 303: the counter is missing. In `wrangler.jsonc` the line with `FORM_LIMIT` must be there; then step 9 again.

**8. One real entry through each form.** Wait a minute after check 7. Use your own name and email.

| Form | Where | Must come |
|---|---|---|
| Hold a seat | Events | "Your seat is held" |
| Want list | Shop | "We have your list" |
| Selling cards | Sell | "We have your list" |
| Message | Visit | "We have your message" |

Then sign in at `/admin`. The first is on its night under **Events**, the other three are in the **Inbox**. Delete all four. *(We got all of this, with a stand-in for the spam check.)*

- **"That did not go through" on every form, and check 7 was right:** the secret is wrong or missing. Do check 10, then step 10 again.
- **"That did not go through" on every form, and check 7 gave ten times 303:** the counter is missing, see 7. The words on the page are the same, only check 7 tells the two apart. *(We tried both.)*
- **"This form cannot send. The spam check did not load":** the site key is wrong, or your domain is not in the widget (step 6), or an ad blocker is on. What was typed stays. After a change in `src/lib/site.js` do steps 8 and 9 again. *(We got these words with the spam check blocked.)*
- **"That was a lot of tries":** wait a minute.

**9. Daily job.** The next day: **Workers & Pages**, `mulligan-games-b`, **Settings**, **Trigger Events**, **View events** ([page](https://developers.cloudflare.com/workers/configuration/cron-triggers/)).
*Must come:* one run at 08:15 UTC, which is 3:15 or 4:15 at night here, without an error. *(Not tried by us.)*
A week after step 4, run its last command again. *Must come:* a date exactly seven days later than the one you wrote down. *(We got this.)* If not, the calendar runs empty in three weeks: call.

**10. What Cloudflare holds.**
```
npx wrangler secret list
```
*Must come:* `TURNSTILE_SECRET`, and nothing called `LOCAL`. *(Not tried by us.)*

**11. Sign out.** Sign in, open the **Inbox**, select **Sign out** at the foot of the page. Go **Back**, then load the page again.
*Must come:* the sign-in page, not the Inbox. It can take half a minute. *(Not tried by us.)*

**12. Cloudflare's visitor counter off.** Open **Web Analytics**. If your site is listed: **Manage site**, **Disable**. While it is on, our Privacy page is not true ([page](https://developers.cloudflare.com/web-analytics/get-started/)).
Then open your site, press Ctrl+U (Mac: Cmd+Option+U) and search the text for `cloudflareinsights`. *Must come:* not found. *(Not tried by us.)*

**13. No log of visitors.** **Workers & Pages**, `mulligan-games-b`, **Observability** ([page](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)).
*Must come:* nothing is recorded there; our file turns it off. It would keep visitors' internet addresses for up to 7 days, and Privacy says we do not. The price: a fault that is over leaves no trace. To look for one, run `npx wrangler tail` and watch while it happens. *(Not tried by us.)*

**14. Free brake for the whole site.** In your domain open **Security rules**, **Create rule**, **Rate limiting rules** ([steps](https://developers.cloudflare.com/waf/rate-limiting-rules/create-zone-dashboard/), [what is free](https://developers.cloudflare.com/waf/rate-limiting-rules/)). Name: Lists and forms. Field **URI Path**, operator **wildcard**, value `/api/*`. Count by **IP**. When rate exceeds: 100 requests in 10 seconds *(our guess at a number no shop full of phones reaches)*. Action **Block**, duration 10 seconds. **Deploy**.
*Must come:* the rule in the list, and the website works as before. *(Not tried by us.)*

**15. Read a backup back in, once.** Do "Try it once" below before the first customer uses the site.

# Noticing that it is down

Nobody writes to you when the website is down. Let the shop's computer open it every morning, and open `/admin` with it. If neither comes up, look at [cloudflarestatus.com](https://www.cloudflarestatus.com): is it theirs, wait. Is everything green there, call.

# Taking the site off

**Workers & Pages**, `mulligan-games-b`, **Settings**, **Domains & Routes**. Remove your domain there. *Our guess:* the button is in the menu beside it; Cloudflare's pages name the place, not the button. Then put the two slashes back in front of line 9 in `wrangler.jsonc`, or the next deploy brings the address back.
**You should see** an error page in place of the website after a few minutes. The database stays.
**To put it back:** take the slashes away again, then step 9 and check 1.
**Never use `npx wrangler delete`:** it removes the database too ([page](https://developers.cloudflare.com/workers/wrangler/commands/workers/)).

# Next change to the site

A change by somebody else comes as a new ZIP (step 1, point 2). Unpack it into a new folder, copy your values over from the old folder (step 7, the database id, and the name `mulligan-2` if you ever went way C below), and run `npm ci` and `mkdir downloads`. The lines may have moved: look for `routes`, `ACCESS_TEAM`, `database_id`, `SITE_URL` and `SITE_KEY`. Ask one thing: "Is there a change to the database in it?" If yes, make a backup (below) and run `npx wrangler d1 migrations apply mulligan --remote` first.

```
npm run build:deploy
npm test
npx wrangler deploy
```

Then do check 1, and send one form.

# Going back

| What went wrong | Way back | What you lose |
|---|---|---|
| The website looks or works wrong after a deploy | A. The last version | Only the change. **The database does not go back with it** |
| Entries, nights or cards are wrong or gone, and you know since when | B. The database to a moment | Everything written after that moment: sign-ups, lists, messages, managers' changes |
| The same, but longer ago than B reaches | C. A backup file | Everything written after the backup |

Before B and C make a backup of how it is now. Name it `before-` with the day and the time, for example `before-2027-01-15-1300.sql`, so that it does not overwrite a good one. Afterwards, people whose entries you had deleted since then are there again: delete them again.

**A. The last version** (not tried by us). **Workers & Pages**, `mulligan-games-b`, **Deployments**, the three dots beside the version before, **Rollback** ([page](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)).
**You should see** the old website after you load the page again.

**B. The database to a moment** (not tried by us). It reaches 7 days back on the Free plan and 30 on Paid ([page](https://developers.cloudflare.com/d1/reference/time-travel/)). Write the time with the hours from UTC: `-05:00` in winter, `-04:00` in summer. This is January 15 at 1pm:

```
npx wrangler d1 time-travel restore mulligan --timestamp=2027-01-15T13:00:00-05:00
```

**You should see** a "bookmark", a long number. Copy everything it prints into your notes. The bookmark for undoing this, with `--bookmark=` before it and in place of `--timestamp=...`, makes the same command go forward again.

**C. A backup file** (not tried by us with Cloudflare; our own test does the same with a file of our own). It goes into a new database ([page](https://developers.cloudflare.com/d1/best-practices/import-export-data/)):

```
npx wrangler d1 create mulligan-2
```

Answer No if it asks to add something. In line 20 of `wrangler.jsonc` write `mulligan-2` for `mulligan` and the new id for the old one. Copy the backup file into the folder `downloads`. Then, with the name of your file:

```
npx wrangler d1 execute mulligan-2 --remote --file downloads/backup-2027-01-15.sql
npx wrangler deploy
```

**You should see** the nights and entries of that day on the managers' pages. From now on the database is called `mulligan-2` in every command on this page.

## Backups

```
npx wrangler d1 export mulligan --remote --output downloads/backup-2027-01-15.sql
```

(Not tried by us, [page](https://developers.cloudflare.com/d1/best-practices/import-export-data/).) Put the day's date in the name, and never use a name twice. The file lies in the folder `downloads` inside the website's folder.

- **When:** every week on a day you are closed, because the forms stand still while it runs. Also before every change to the database, and before B or C.
- **Where:** move it to a private place of your own, on another disk. **It holds names and emails.** Never on GitHub, in a chat or in an email.
- **When to delete it:** that is your decision. We suggest keeping the last four. When somebody asks you to remove their name, delete the older files as well. The database's own history keeps it 7 or 30 days longer, see B.

## Try it once (not tried by us)

Before the first customer, so that nobody's name is in it. It takes a backup, reads it into an empty test database and counts both.

```
npx wrangler d1 export mulligan --remote --output downloads/try.sql
npx wrangler d1 create mulligan-try
```

Answer No if it asks to add something. In `wrangler.jsonc` go to the end of line 20, type a comma, and add a line below it, with the new id.

**File:**
```
    { "binding": "TRY", "database_name": "mulligan-try", "database_id": "the new id" }
```

Save, and do not deploy. Then:

```
npx wrangler d1 execute mulligan-try --remote --file downloads/try.sql
npx wrangler d1 execute mulligan --remote --command "SELECT (SELECT count(*) FROM events) AS nights, (SELECT count(*) FROM items) AS items, (SELECT count(*) FROM log) AS log"
npx wrangler d1 execute mulligan-try --remote --command "SELECT (SELECT count(*) FROM events) AS nights, (SELECT count(*) FROM items) AS items, (SELECT count(*) FROM log) AS log"
```

**You should see** the same three numbers twice.
**If not:** the backup cannot be trusted. Call before customers use the forms.

At the end remove the test database, then the line you added and its comma. **Read the name twice before you press Enter:**

```
npx wrangler d1 delete mulligan-try
```
