// The managers' screens: the words they share with the website, money as typed, notes of unsaved changes, and the number on Inbox.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { storeNow } from '../src/worker/store-day.js';
import { addDays, seedEvents } from '../src/lib/seed-events.js';
import { DRAFT, decide, forget, put, settle } from '../public/js/admin/late.js';
import { andLater, asLive, cents, chips, itemCents, mailTo, sentence, siteWord, spans, twice } from '../public/js/admin/words.js';
import { sampleRows } from '../src/demo/sample-rows.js';

const SCHEMA = fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8');

test('Inbox counts a want list that is put aside again once its date has passed', async () => {
  const DB = makeD1(SCHEMA), { today } = storeNow();
  const count = async () => (await (await worker.fetch(new Request('http://localhost/admin/api/me'), { DB, LOCAL: '1' })).json()).counts.requests;
  const add = (until, done = 0) => DB.raw.prepare("INSERT INTO requests (name, email, game, cards, until, done) VALUES ('Ann', 'ann@example.com', 'magic', 'Sol Ring', ?, ?)").run(until, done);
  add(null); assert.equal(await count(), 1, 'never put aside');
  add(addDays(today, -1)); assert.equal(await count(), 2, 'its date passed yesterday');
  add(today); assert.equal(await count(), 2, 'aside until today: the day is not over');
  add(addDays(today, 1)); assert.equal(await count(), 2, 'aside until tomorrow');
  add(''); assert.equal(await count(), 3, 'an empty date');
  add(null, 1); add(addDays(today, -1), 1); assert.equal(await count(), 3, 'done');
});

test('money: read as typed, or asked again', () => {
  for (const [s, c] of [['', null], ['3', 300], ['3.5', 350], ['.5', 50], ['$3.50', 350], ['1,200', 120000], ['0', 0]]) assert.equal(cents(s), c, s);
  for (const s of ['3,50', 'five', '-3', '3.505', '1,20', '$', '.']) assert.equal(cents(s), undefined, s);
  for (const [s, c] of [['0', null], ['$0.00', null], ['', null], ['.5', 50], ['3,50', undefined]]) assert.equal(itemCents(s), c, 'an item at ' + s);
});

test('sample rows: on whatever day it is, that night is full to the last seat and one person waits', () => {
  const { weekly } = JSON.parse(fs.readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
  for (let i = 0; i < 7; i++) {
    const today = addDays('2026-12-22', i), nights = seedEvents(weekly, today), rows = sampleRows(today, nights).registrations, sum = (w) => rows.filter((r) => r.waitlist === w).reduce((n, r) => n + r.people, 0);
    assert.equal(sum(0), nights.find((n) => n.id === rows[0].event_id).seats, today); assert.equal(sum(1), 1); assert.ok(rows.every((r) => r.people >= 1 && r.people <= 4)); assert.equal(new Set(rows.map((r) => r.email)).size, rows.length);
  }
});

test('a long word breaks on every managers\' page, and a tag without room goes under its name', () => {
  const css = fs.readFileSync(new URL('../src/styles/admin.css', import.meta.url), 'utf8');
  assert.match(css, /^\.admin, \.admin :is\(h1, h2, h3\) \{ overflow-wrap: anywhere; \}/m); assert.match(css, /\.item \{ display: flex; flex-wrap: wrap;/);
  assert.match(css, /\.date-hours h3:focus \{ outline: none; background: /, 'the date a heading under Coming leads to is marked');
});

test('the demo bar is as wide as the window, Today has its Add buttons above the list on a phone, and an action never moves the price beside it', () => {
  const css = fs.readFileSync(new URL('../src/styles/admin.css', import.meta.url), 'utf8');
  assert.match(css, /\.demo \{ --out: calc\(50cqi - 50%\);[^}]*margin: 0 calc\(-1 \* var\(--out\)\); padding: \.7rem var\(--out\)/);
  assert.match(css, /max-width: 63\.99rem\) \{[^@]*\.desk:has\(\.big-three\) :is\(main > \.slip, \.idle > :not\(\.big-three\)\) \{ order: 1; \}/);
  assert.match(css, /\.item \{ display: grid; grid-template-columns: minmax\(0, 1fr\) auto auto;/); assert.match(css, /\.quick \.more \{ flex: none; width: /);
});

test('a night has the word the website shows', () => {
  const e = { id: 'a', date: '2099-01-02', time: '18:00', game: 'magic', title: 'Draft', seats: 2, fee_cents: 1500, signup_url: '', cancelled: 0, hidden: 0, shut: 0, seated: 0, waiting: 0 }, word = (more) => siteWord(asLive({ ...e, ...more }), false, 0, {});
  assert.equal(word({ seated: 1 }), 'Hold a seat'); assert.equal(word({ seated: 2 }), 'Full: join the waitlist');
  assert.equal(word({ seated: 1, waiting: 1 }), 'Full: join the waitlist', 'somebody waits: the free seat is theirs');
  assert.equal(word({ cancelled: 1 }), 'Cancelled'); assert.equal(word({ shut: 1 }), 'Cancelled', 'outside the hours of its date');
});

test('on a date nobody confirmed a night is not called Open, and the dates are named together', () => {
  const e = { seats: 2, fee_cents: 1500, signup_url: '', cancelled: 0, hidden: 0, shut: 0, seated: 2, waiting: 1 }, check = siteWord(asLive(e), false, 0, { holiday: true });
  assert.equal(check, 'Check first'); assert.deepEqual(chips(e, check), [['Check first', ''], ['1 waiting', 'blue']]);
  assert.deepEqual(chips({ ...e, cancelled: 1 }, 'Cancelled'), [['Cancelled', 'red']]); assert.deepEqual(chips({ ...e, seated: 0, waiting: 0 }, 'Hold a seat'), [['Open', '']]);
  const link = { ...e, seats: null, fee_cents: null, signup_url: 'https://topdeck.gg/x', waiting: 0 }; assert.deepEqual(chips(link, siteWord(asLive(link), false, 0, { holiday: true })), [['Open', '']], 'sign-ups elsewhere go on, as on the website');
  assert.equal(spans(['2026-12-24', '2026-12-25', '2026-12-27', '2026-12-30', '2026-12-31', '2027-01-01']), 'Dec 24 to 25, Dec 27 and Dec 30 to Jan 1'); assert.equal(spans(['2026-12-24']), 'Dec 24');
});

test('a night: which emails are there more than once, and who came after somebody', () => {
  const p = (id, email, waitlist = 0) => ({ id, email, waitlist }), rows = [p(1, 'a@example.com'), p(2, null), p(3, 'b@example.com', 1), p(5, 'a@example.com'), p(6, null)];
  assert.deepEqual([...twice(rows)], ['a@example.com'], 'people without an email are not the same person');
  assert.deepEqual(andLater(rows, rows[2]).map((r) => r.id), [3, 5]); assert.deepEqual(andLater(rows, rows[0]).map((r) => r.id), [1, 3, 5]);
});

test('an address cannot add a reader or a subject to the mail', () => {
  assert.equal(mailTo('ann@example.com'), 'mailto:ann@example.com');
  assert.doesNotMatch(mailTo('a?bcc=b@example.com&subject=x,c@example.com#'), /[?&,#]/);
});

test('the log says how many sign-ups went at once, and from which night', () => {
  const line = (count) => sentence({ area: 'signups', action: 'delete run', row_id: 'w-2026-12-26', label: 'Pauper Night', before: { count, date: '2026-12-26' }, after: null });
  assert.equal(line(23), 'Removed 23 sign-ups from Pauper Night on Sat, Dec 26.'); assert.equal(line(1), 'Removed 1 sign-up from Pauper Night on Sat, Dec 26.');
});

test('the log does not call the hours of a date usual when they were only taken back: nobody may have confirmed it', () => {
  const line = (hidden) => sentence({ area: 'days', action: 'change', row_id: '1', label: '2026-12-24', before: { hidden: 1 - hidden }, after: { hidden } });
  assert.deepEqual([line(1), line(0)], ['Thu, Dec 24 no longer has its own hours.', 'Thu, Dec 24 has its own hours again.']);
});

test('the log says what a player typed as it is', () => {
  const X = '<img src=x onerror=alert(1)>';
  assert.equal(sentence({ area: 'items', action: 'add', row_id: '1', label: X, after: { qty: 1 } }), 'Added ' + X + ', quantity 1.');
});

// ---- a price or a quantity that may not have arrived ----
const NOW = 1e12, note = { id: 'i1', name: 'Sol Ring', field: 'qty', old: 2, value: 1, at: NOW - 5000 };
test('a note: saved, sent again, or asked about', () => {
  assert.equal(decide(note, { qty: 1 }, NOW), 'saved'); assert.equal(decide(note, { qty: 2 }, NOW), 'send');
  assert.equal(decide(note, { qty: 0 }, NOW), 'ask', 'somebody else changed it'); assert.equal(decide(note, undefined, NOW), 'ask', 'the item is not there');
  assert.equal(decide({ ...note, at: NOW - 599e3 }, { qty: 2 }, NOW), 'send'); assert.equal(decide({ ...note, at: NOW - 6e5 }, { qty: 2 }, NOW), 'ask', 'ten minutes old');
  assert.equal(decide({ ...note, field: 'price_cents', old: null, value: 300 }, { price_cents: null }, NOW), 'send', 'it had no price');
});
test('signing out: no half-typed text stays in the tab, a note of a price or a quantity does; never offered in the preview or on this computer', (t) => {
  class Tab { getItem(k) { return this[k] ?? null; } setItem(k, v) { this[k] = String(v); } removeItem(k) { delete this[k]; } }
  t.after(() => { delete globalThis.sessionStorage; }); globalThis.sessionStorage = new Tab(); put({ ...note, at: Date.now() });
  for (const p of ['/admin/events/', '/admin/shop/', '/admin/']) sessionStorage.setItem(DRAFT + p, '{"values":{"name":"Ann"}}');
  forget(); assert.deepEqual(Object.keys(sessionStorage), ['late']); assert.doesNotMatch(JSON.stringify(sessionStorage), /Ann/);
  const ui = fs.readFileSync(new URL('../public/js/admin/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /KEEP = late\.DRAFT \+/); assert.match(ui, /DEMO \|\| data\.email === 'dev@localhost' \? \[\] : \[[^\n]*href: '\/cdn-cgi\/access\/logout', onclick: \(\) => late\.forget\(\)/);
});

test('settling a note looks first, and never sends over a change of somebody else', async () => {
  const run = async (qty, patch = { ok: true }) => {
    const calls = [], api = async (method, path, body) => { calls.push(method); return method === 'GET' ? { ok: true, data: { rows: [{ id: 'i1', qty }] } } : { ...patch, data: { row: { id: 'i1', ...body } } }; };
    return [await settle({ ...note, at: Date.now() - 5000 }, api), calls.join()];
  };
  assert.deepEqual(await run(1), [{ done: { id: 'i1', qty: 1 } }, 'GET']); assert.deepEqual(await run(0), [{ ask: { id: 'i1', qty: 0 } }, 'GET']);
  assert.deepEqual(await run(2), [{ done: { id: 'i1', qty: 1 } }, 'GET,PATCH']);
  const [bad] = await run(2, { ok: false }); assert.equal(bad.sent, true); assert.equal(bad.bad.ok, false);
  const down = await settle(note, async () => ({ ok: false, data: { error: 'No connection.' } })); assert.equal(down.bad.ok, false); assert.equal(down.sent, undefined, 'nothing was sent');
});
