import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { zoned } from '../src/lib/hours.js';
import { TZ, addDays } from '../src/lib/seed-events.js';

const schema = fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8');
const ORIGIN = 'http://localhost:4321'; // LOCAL only counts at this address
const LIVE = 'https://mulligan.test';
const XSS = '<script>alert(1)</script>';
const SQLI = "' OR 1=1 --";

function newEnv() {
  return { DB: makeD1(schema), LOCAL: '1', ASSETS: { fetch: () => new Response('asset') } };
}
const inDays = (n) => addDays(zoned(TZ).date, n);
function addEvent(env, id, seats, more = {}) {
  const r = { id, title: 'Test event', game: 'magic', date: inDays(2), time: '19:00', seats, ...more };
  env.DB.raw.prepare(`INSERT INTO events (${Object.keys(r).join(', ')}) VALUES (${Object.keys(r).map(() => '?').join(', ')})`).run(...Object.values(r));
}
const HOME = { '/api/signup': '/events/', '/api/buylist': '/sell/', '/api/request': '/shop/', '/api/contact': '/visit/' };
// A browser sends Content-Length with a form post; a hand-built Request does not, so measure the encoded body here.
async function post(env, path, fields, headers = {}, site = ORIGIN) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const x of [].concat(v)) fd.append(k, x);
  const enc = new Request(ORIGIN + path, { method: 'POST', body: fd });
  const body = await enc.arrayBuffer();
  return worker.fetch(new Request(site + path, { method: 'POST', body, headers: { 'content-type': enc.headers.get('content-type'),
    'content-length': String(body.byteLength), origin: site, referer: site + HOME[path] + '?old=1', ...headers } }), env);
}
const rows = (env, sql) => env.DB.raw.prepare(sql).all().map((r) => ({ ...r }));
const loc = (r) => r.headers.get('location');

// Per form: route, form name, valid fields, a hostile variant, and the table/column that must hold the literal text.
const FORMS = [
  { path: '/api/signup', form: 'signup', home: '/events/', table: 'registrations', col: 'name',
    setup: (env) => addEvent(env, 'fri-draft-1', null),
    valid: { event_id: 'fri-draft-1', name: 'Sam', email: 'sam@example.com', players_note: '2 players' },
    hostile: (s) => ({ event_id: 'fri-draft-1', name: s, email: 'h@example.com', players_note: s }) },
  { path: '/api/buylist', form: 'buylist', home: '/sell/', table: 'buylists', col: 'name',
    valid: { name: 'Sam', email: 'sam@example.com', payout: 'cash', cards: '2 Sol Ring, C21\r\n\r\n Lightning Bolt, light play ', note: 'hi' },
    hostile: (s) => ({ name: s, email: 'h@example.com', payout: 'credit', cards: s, note: s }) },
  { path: '/api/request', form: 'request', home: '/shop/', table: 'requests', col: 'name',
    valid: { name: 'Sam', email: 'sam@example.com', game: 'magic', cards: 'Sol Ring\nCounterspell' },
    hostile: (s) => ({ name: s, email: 'h@example.com', game: 'magic', cards: s }) },
  { path: '/api/contact', form: 'contact', home: '/visit/', table: 'contacts', col: 'name',
    valid: { name: 'Sam', email: 'sam@example.com', message: 'Are you open Monday?' },
    hostile: (s) => ({ name: s, email: 'h@example.com', message: s }) },
];

for (const f of FORMS) {
  test(`${f.path}: valid input redirects to ?sent=${f.form} and stores a row`, async () => {
    const env = newEnv(); f.setup?.(env);
    const r = await post(env, f.path, f.valid);
    assert.equal(r.status, 303);
    assert.equal(loc(r), `${f.home}?sent=${f.form}#${f.form}-ok`);
    assert.equal(rows(env, `SELECT * FROM ${f.table}`).length, 1);
  });

  test(`${f.path}: empty input redirects to ?${f.form}=error and stores nothing`, async () => {
    const env = newEnv(); f.setup?.(env);
    const r = await post(env, f.path, {});
    assert.equal(r.status, 303);
    assert.equal(loc(r), `${f.home}?${f.form}=error#${f.form}-err`);
    assert.equal(rows(env, `SELECT * FROM ${f.table}`).length, 0);
  });

  test(`${f.path}: bad email is an error`, async () => {
    const env = newEnv(); f.setup?.(env);
    const r = await post(env, f.path, { ...f.valid, email: 'not-an-email' });
    assert.equal(loc(r), `${f.home}?${f.form}=error#${f.form}-err`);
  });

  for (const hostile of [XSS, SQLI]) {
    test(`${f.path}: hostile input ${JSON.stringify(hostile)} is stored inert and never reflected`, async () => {
      const env = newEnv(); f.setup?.(env);
      const r = await post(env, f.path, f.hostile(hostile));
      assert.equal(r.status, 303);
      assert.equal(await r.text(), '');
      assert.doesNotMatch(loc(r), /script|OR%20|OR 1|alert/);
      assert.equal(rows(env, `SELECT ${f.col} AS v FROM ${f.table}`)[0].v, hostile);
      if (f.path === '/api/buylist') assert.equal(rows(env, 'SELECT cards AS v FROM buylists')[0].v, hostile);
      const tables = rows(env, "SELECT name FROM sqlite_master WHERE type = 'table'").map((t) => t.name);
      assert.ok(tables.includes('events') && tables.includes(f.table));
    });
  }

  test(`${f.path}: honeypot gives a silent 303 success and stores nothing`, async () => {
    const env = newEnv(); f.setup?.(env);
    const r = await post(env, f.path, { ...f.valid, website: 'http://spam.example' });
    assert.equal(r.status, 303);
    assert.equal(loc(r), `${f.home}?sent=${f.form}#${f.form}-ok`);
    assert.equal(rows(env, `SELECT * FROM ${f.table}`).length, 0);
  });

  test(`${f.path}: Referer from another origin falls back to ${f.home}`, async () => {
    const env = newEnv(); f.setup?.(env);
    const r = await post(env, f.path, f.valid, { referer: 'https://evil.example/phish/' });
    assert.equal(loc(r), `${f.home}?sent=${f.form}#${f.form}-ok`);
  });

  test(`${f.path}: GET is 405, never a page`, async () => {
    const r = await worker.fetch(new Request(ORIGIN + f.path), newEnv());
    assert.equal(r.status, 405);
  });
}

test('buylist: one card per line, blank lines dropped; 50 lines of 100 at most; a full list in Japanese arrives whole', async () => {
  const send = async (cards) => { const env = newEnv(); return [loc(await post(env, '/api/buylist', { ...FORMS[1].valid, cards })), rows(env, 'SELECT cards FROM buylists')[0]?.cards]; };
  const OK = '/sell/?sent=buylist#buylist-ok', NO = '/sell/?buylist=error#buylist-err', full = Array(50).fill('青'.repeat(100)).join('\n');
  assert.deepEqual(await send(FORMS[1].valid.cards), [OK, '2 Sol Ring, C21\nLightning Bolt, light play']);
  assert.deepEqual(await send(full.replaceAll('\n', '\r\n')), [OK, full]);
  for (const bad of ['', ' \n ', full + '\nx', 'x'.repeat(101)]) assert.deepEqual(await send(bad), [NO, undefined]);
});

test('buylist: payout must be cash or credit', async () => {
  const env = newEnv();
  assert.equal(loc(await post(env, '/api/buylist', { ...FORMS[1].valid, payout: 'bitcoin' })), '/sell/?buylist=error#buylist-err');
});

test('signup: 2-seat event, third sign-up goes to the waitlist', async () => {
  const env = newEnv(); addEvent(env, '7', 2);
  const go = (email) => post(env, '/api/signup', { event_id: '7', name: 'P', email });
  assert.equal(loc(await go('a@example.com')), '/events/?sent=signup#signup-ok');
  assert.equal(loc(await go('b@example.com')), '/events/?sent=signup#signup-ok');
  assert.equal(loc(await go('c@example.com')), '/events/?sent=waitlist#signup-wait');
  assert.deepEqual(rows(env, 'SELECT email, waitlist FROM registrations ORDER BY id'),
    [{ email: 'a@example.com', waitlist: 0 }, { email: 'b@example.com', waitlist: 0 }, { email: 'c@example.com', waitlist: 1 }]);
});

test('signup: a party is seated only if all of it fits, else it waits together; 1 to 4 people, 1 when not sent', async () => {
  const env = newEnv(), go = async (event_id, email, people) => loc(await post(env, '/api/signup', { event_id, name: 'P', email: email + '@example.com', ...(people === undefined ? {} : { people }) }));
  const YES = '/events/?sent=signup#signup-ok', WAIT = '/events/?sent=waitlist#signup-wait', NO = '/events/?signup=error#signup-err';
  addEvent(env, 'three', 3); addEvent(env, 'two', 2); addEvent(env, 'any', null);
  assert.deepEqual((await Promise.all([go('three', 'a', '2'), go('three', 'b', '2')])).sort(), [YES, WAIT].sort(), 'two parties of 2 for the last 3 seats');
  assert.equal(await go('two', 'a', '4'), WAIT, 'four people, an empty night, two seats');
  assert.equal(await go('any', 'a', '4'), YES); assert.equal(await go('any', 'b'), YES);
  for (const people of ['0', '5', '1.5', 'two', '-1', XSS, SQLI]) assert.equal(await go('any', 'c', people), NO, people);
  assert.deepEqual(rows(env, 'SELECT event_id, sum(people) AS n, waitlist FROM registrations GROUP BY event_id, waitlist ORDER BY event_id, waitlist'),
    [{ event_id: 'any', n: 5, waitlist: 0 }, { event_id: 'three', n: 2, waitlist: 0 }, { event_id: 'three', n: 2, waitlist: 1 }, { event_id: 'two', n: 4, waitlist: 1 }]);
  assert.deepEqual(await (await worker.fetch(new Request(ORIGIN + '/api/seats'), env)).json(), { three: 0, two: 0 }, 'somebody waits: none left for the next one');
});

test('signup: refused on a date typed as closed and outside typed hours; open again once the date is hidden', async () => {
  const env = newEnv(), date = inDays(2); addEvent(env, 'early', 5, { time: '11:00' }); addEvent(env, 'in', 5, { time: '14:00' }); addEvent(env, 'late', 5, { time: '17:00' }); addEvent(env, 'none', 5, { time: null });
  let n = 0; const open = async () => { const out = []; n++; for (const id of ['early', 'in', 'late', 'none']) if (/sent=signup/.test(loc(await post(env, '/api/signup', { event_id: id, name: 'P', email: n + '@example.com' })))) out.push(id); return out; };
  env.DB.raw.prepare("INSERT INTO days (id, date, open, close) VALUES ('d', ?, '12:00', '17:00')").run(date); assert.deepEqual(await open(), ['in', 'none']);
  env.DB.raw.exec('UPDATE days SET open = NULL, close = NULL'); assert.deepEqual(await open(), []);
  assert.deepEqual(await (await worker.fetch(new Request(ORIGIN + '/api/seats'), env)).json(), {});
  env.DB.raw.exec('UPDATE days SET hidden = 1'); assert.deepEqual(await open(), ['early', 'in', 'late', 'none']);
});

test('signup: duplicate email makes no second row and is an error', async () => {
  const env = newEnv(); addEvent(env, '7', 5);
  await post(env, '/api/signup', { event_id: '7', name: 'P', email: 'a@example.com' });
  const r = await post(env, '/api/signup', { event_id: '7', name: 'P', email: 'A@Example.com' });
  assert.equal(loc(r), '/events/?signup=error#signup-err');
  assert.equal(rows(env, 'SELECT * FROM registrations').length, 1);
});

test('signup: unknown, cancelled, hidden and past events are errors', async () => {
  const env = newEnv(); addEvent(env, '7', 5);
  addEvent(env, '8', 5, { cancelled: 1 }); addEvent(env, '9', 5, { date: inDays(-1) }); addEvent(env, '10', 5, { hidden: 1 });
  for (const id of ['99', '8', '9', '10', 'abc']) {
    assert.equal(loc(await post(env, '/api/signup', { event_id: id, name: 'P', email: 'a@example.com' })), '/events/?signup=error#signup-err');
  }
  assert.equal(rows(env, 'SELECT * FROM registrations').length, 0);
});

test('signup: an event registered on TopDeck is refused and not in the seat counts; a weekly night still works', async () => {
  const env = newEnv();
  addEvent(env, 'topdeck', 5, { signup_url: 'https://topdeck.gg/mulligangames' }); addEvent(env, 'weekly', 5);
  const go = async (id) => loc(await post(env, '/api/signup', { event_id: id, name: 'P', email: 'a@example.com' }));
  assert.equal(await go('topdeck'), '/events/?signup=error#signup-err');
  assert.equal(rows(env, 'SELECT * FROM registrations').length, 0);
  assert.equal(await go('weekly'), '/events/?sent=signup#signup-ok');
  assert.deepEqual(rows(env, 'SELECT event_id FROM registrations'), [{ event_id: 'weekly' }]);
  assert.deepEqual(await (await worker.fetch(new Request(ORIGIN + '/api/seats'), env)).json(), { weekly: 4 });
});

test('signup: with somebody already waiting a new person waits too, even when a seat has come free', async () => {
  const env = newEnv(); addEvent(env, '7', 1);
  const go = (email) => post(env, '/api/signup', { event_id: '7', name: 'P', email });
  await go('a@example.com'); await go('b@example.com');
  env.DB.raw.exec("DELETE FROM registrations WHERE email = 'a@example.com'");
  assert.equal(loc(await go('c@example.com')), '/events/?sent=waitlist#signup-wait');
});

// 23:30 at the store is already tomorrow in UTC, in winter (UTC-5) and in summer (UTC-4).
for (const [season, now, date] of [['January', '2027-01-16T04:30:00Z', '2027-01-15'], ['July', '2027-07-17T03:30:00Z', '2027-07-16']]) {
  test(`signup closes on the store clock at 23:30 in ${season}: later tonight and no-time nights open, started ones closed`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date(now) });
    const env = newEnv();
    addEvent(env, 'late', 5, { date, time: '23:45' }); addEvent(env, 'no-time', 5, { date, time: null }); addEvent(env, 'started', 5, { date, time: '23:30' });
    const go = async (id) => loc(await post(env, '/api/signup', { event_id: id, name: 'P', email: 'a@example.com' }));
    assert.match(await go('late'), /sent=signup/);
    assert.match(await go('no-time'), /sent=signup/);
    assert.match(await go('started'), /signup=error/);
    assert.deepEqual(await (await worker.fetch(new Request(ORIGIN + '/api/seats'), env)).json(), { late: 4, 'no-time': 4 });
  });
}

test('request: every game on the site can be picked, D&D too', async () => {
  const env = newEnv();
  assert.match(loc(await post(env, '/api/request', { ...FORMS[2].valid, game: 'dnd' })), /sent=request/);
});

test('signup: an event without seats never fills', async () => {
  const env = newEnv(); addEvent(env, '3', null);
  for (const e of ['a', 'b', 'c']) await post(env, '/api/signup', { event_id: '3', name: 'P', email: `${e}@example.com` });
  assert.deepEqual(rows(env, 'SELECT DISTINCT waitlist FROM registrations'), [{ waitlist: 0 }]);
});

test('GET /api/seats returns {event_id: seats_left} for events with seats only', async () => {
  const env = newEnv(); addEvent(env, '7', 2); addEvent(env, '3', null);
  await post(env, '/api/signup', { event_id: '7', name: 'P', email: 'a@example.com' });
  let r = await worker.fetch(new Request(ORIGIN + '/api/seats'), env);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await r.json(), { 7: 1 });
  await post(env, '/api/signup', { event_id: '7', name: 'P', email: 'b@example.com' });
  await post(env, '/api/signup', { event_id: '7', name: 'P', email: 'c@example.com' }); // waitlist
  r = await worker.fetch(new Request(ORIGIN + '/api/seats'), env);
  assert.deepEqual(await r.json(), { 7: 0 });
});

test('unknown /api/* is a 404 JSON; other paths go to assets', async () => {
  const env = newEnv();
  const r = await worker.fetch(new Request(ORIGIN + '/api/nope'), env);
  assert.equal(r.status, 404);
  assert.deepEqual(await r.json(), { error: 'Not found' });
  assert.equal(await (await worker.fetch(new Request(ORIGIN + '/'), env)).text(), 'asset');
});

test('rate limit: a blocked caller gets 429 and nothing is stored', async () => {
  const env = { ...newEnv(), FORM_LIMIT: { limit: async () => ({ success: false }) } };
  const r = await post(env, '/api/contact', FORMS[3].valid);
  assert.equal(r.status, 429);
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 0);
});

test('turnstile: with a real secret and no token the post is refused; missing secret outside local fails closed', async () => {
  const env = { ...newEnv(), TURNSTILE_SECRET: 'other' };
  assert.equal(loc(await post(env, '/api/contact', FORMS[3].valid)), '/visit/?contact=error#contact-err');
  const prod = { ...newEnv(), LOCAL: undefined };
  assert.equal(loc(await post(prod, '/api/contact', FORMS[3].valid)), '/visit/?contact=error#contact-err');
  // Both local passes (no secret, the public test secret) stop working on any other address, even with LOCAL set by mistake.
  for (const secret of [undefined, '1x0000000000000000000000000000000AA']) {
    const env = { ...newEnv(), TURNSTILE_SECRET: secret };
    assert.match(loc(await post(env, '/api/contact', FORMS[3].valid)), /sent=contact/);
    assert.match(loc(await post(env, '/api/contact', { ...FORMS[3].valid, 'cf-turnstile-response': 'x' }, {}, LIVE)), /contact=error/);
    assert.equal(rows(env, 'SELECT * FROM contacts').length, 1);
  }
});

test('Origin: a post claiming another site is refused (403) and stores nothing; no Origin header still works', async () => {
  const env = newEnv();
  const r = await post(env, '/api/contact', FORMS[3].valid, { origin: 'https://evil.example' });
  assert.equal(r.status, 403);
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 0);
  const noOrigin = await post(env, '/api/contact', FORMS[3].valid, { origin: '' });
  assert.equal(noOrigin.status, 303);
});

test('Content-Type: JSON or text bodies are refused with 415 and a plain message', async () => {
  const env = newEnv();
  for (const type of ['application/json', 'text/plain', '']) {
    const r = await post(env, '/api/contact', FORMS[3].valid, { 'content-type': type });
    assert.equal(r.status, 415);
    assert.equal(await r.text(), 'Unsupported');
  }
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 0);
});

// A streamed body with no Content-Length, as HTTP/2 or a proxy may send it. Counts how many chunks were pulled.
function streamed(path, text, chunk = 4096) {
  const bytes = new TextEncoder().encode(text), state = { pulled: 0, cancelled: false };
  let at = 0;
  const body = new ReadableStream({
    pull(c) { if (at >= bytes.length) return c.close(); state.pulled++; c.enqueue(bytes.slice(at, at += chunk)); },
    cancel() { state.cancelled = true; },
  });
  const req = new Request(ORIGIN + path, { method: 'POST', body, duplex: 'half', headers: {
    'content-type': 'application/x-www-form-urlencoded', origin: ORIGIN, referer: ORIGIN + HOME[path] } });
  return { req, state };
}

test('body size: no Content-Length is read with a byte cap; over the cap (declared or streamed) goes back with an error', async () => {
  const env = newEnv();
  const ok = await post(env, '/api/contact', FORMS[3].valid, { 'content-length': '' });
  assert.equal(loc(ok), '/visit/?sent=contact#contact-ok');
  const small = streamed('/api/contact', new URLSearchParams(FORMS[3].valid).toString(), 8);
  assert.equal(loc(await worker.fetch(small.req, env)), '/visit/?sent=contact#contact-ok');
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 2);

  const big = await post(env, '/api/contact', { ...FORMS[3].valid, message: 'x'.repeat(31000) });
  assert.equal(loc(big), '/visit/?contact=error#contact-err');
  const huge = streamed('/api/contact', new URLSearchParams({ ...FORMS[3].valid, message: 'x'.repeat(5_000_000) }).toString());
  assert.equal(loc(await worker.fetch(huge.req, env)), '/visit/?contact=error#contact-err');
  assert.ok(huge.state.cancelled, 'stream cancelled at the cap');
  assert.ok(huge.state.pulled < 20, `stopped reading early (pulled ${huge.state.pulled} of ~1200 chunks)`);
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 2);
});

test('Referer: only a page on that form own list is used (Home may send the want list); paths like // and ../ fall back', async () => {
  const env = newEnv();
  assert.equal(loc(await post(env, '/api/request', FORMS[2].valid, { referer: ORIGIN + '/?x=1' })), '/?sent=request#request-ok');
  for (const bad of ['//evil.example/', '/events/', '/shop/../x', '/a b/']) {
    assert.equal(loc(await post(env, '/api/request', FORMS[2].valid, { referer: ORIGIN + bad })), '/shop/?sent=request#request-ok', bad);
  }
});

test('responses to a form post are never cached', async () => {
  const env = newEnv();
  assert.equal((await post(env, '/api/contact', FORMS[3].valid)).headers.get('cache-control'), 'no-store');
  assert.equal((await worker.fetch(new Request(ORIGIN + '/api/contact'), env)).headers.get('cache-control'), 'no-store');
});
