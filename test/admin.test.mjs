import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { HEADERS } from '../src/admin/index.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { addDays, seedEvents } from '../src/lib/seed-events.js';
import { GAMES } from '../src/lib/rules.js';
import { seedSql } from '../tools/seed-d1.mjs';

const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const SCHEMA = read('migrations/0001_init.sql'), EVENTS = JSON.parse(read('src/data/events.json'));
const SITE = 'https://mulligan.test', TEAM = 'mulligan-test', AUD = 'aud-tag', ISS = 'https://' + TEAM + '.cloudflareaccess.com';
const HOSTILE = ['<script>alert(1)</script>', "'); DROP TABLE events;--"];

// A local RSA key stands in for Cloudflare Access.
const RSA = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
const good = await crypto.subtle.generateKey(RSA, true, ['sign', 'verify']), other = await crypto.subtle.generateKey(RSA, true, ['sign', 'verify']);
const jwks = { keys: [{ ...(await crypto.subtle.exportKey('jwk', good.publicKey)), kid: 'k1' }] };
const fetched = [];
globalThis.fetch = async (u) => { fetched.push(String(u)); return Response.json(jwks); };
const b64 = (x) => Buffer.from(x).toString('base64url');
async function token(claims = {}, { key = good, head = {} } = {}) {
  const body = { iss: ISS, aud: [AUD], exp: Math.floor(Date.now() / 1000) + 600, email: 'manager@example.com', ...claims };
  const s = b64(JSON.stringify({ alg: 'RS256', kid: 'k1', ...head })) + '.' + b64(JSON.stringify(body));
  return s + '.' + b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key.privateKey, new TextEncoder().encode(s))));
}
const TOKEN = await token({ exp: 4102444800 }); // 2100: still valid when a test moves the clock

const newEnv = (more) => ({ DB: makeD1(SCHEMA), ACCESS_TEAM: TEAM, ACCESS_AUD: AUD, ASSETS: { fetch: () => new Response('admin page') }, ...more });
function send(env, method, path, body, headers = {}, site = SITE) {
  const h = { 'Cf-Access-Jwt-Assertion': TOKEN, ...(method === 'GET' ? {} : { Origin: site, 'Content-Type': 'application/json' }), ...headers };
  for (const k of Object.keys(h)) if (h[k] === null) delete h[k];
  const raw = body === undefined ? undefined : new TextEncoder().encode(typeof body === 'string' ? body : JSON.stringify(body)); // bytes: no default Content-Type
  return worker.fetch(new Request(site + path, { method, headers: h, body: raw }), env);
}
async function api(env, method, path, body, status = method === 'POST' ? 201 : 200) {
  const r = await send(env, method, '/admin/api' + path, body), data = await r.json();
  assert.equal(r.status, status, method + ' ' + path + ' ' + JSON.stringify(data));
  return data;
}
const rows = (env, sql, ...a) => env.DB.raw.prepare(sql).all(...a).map((r) => ({ ...r }));
const tables = (env) => rows(env, "SELECT name FROM sqlite_master WHERE type = 'table'").length;
const at = (t, iso) => t.mock.timers.enable({ apis: ['Date'], now: new Date(iso) });

const VALID = {
  weekly: { day: 5, time: '19:00', game: 'magic', title: 'Friday draft', fee_cents: 2000, seats: 8 },
  events: { date: '2099-01-02', time: '18:00', game: 'pokemon', title: 'League cup' },
  items: { kind: 'single', game: 'magic', name: 'Sol Ring', cond: 'NM', price_cents: 150, qty: 2 },
  sales: { title: 'Sleeves week', starts_on: '2026-12-01', ends_on: '2099-01-01' },
};
const FORM_ROWS = "INSERT INTO events (id, date, game, title, seats) VALUES ('e1', '2099-01-01', 'magic', 'Big night', 1);" +
  "INSERT INTO registrations (id, event_id, name, email, waitlist) VALUES (1, 'e1', 'Ann', 'ann@example.com', 0), (2, 'e1', 'Ben', 'ben@example.com', 1);" +
  "INSERT INTO buylists (id, name, email, payout) VALUES (1, 'Ann', 'ann@example.com', 'cash'); INSERT INTO buylist_items (buylist_id, item_name, item_cond, qty) VALUES (1, 'Sol Ring', 'NM', 1);" +
  "INSERT INTO requests (id, name, email, game, cards) VALUES (1, 'Ann', 'ann@example.com', 'magic', 'Sol Ring'); INSERT INTO contacts (id, name, email, message) VALUES (1, 'Ann', 'ann@example.com', 'Hi');";

// ---- sign-in ----
test('sign-in: refused without both settings, before any fetch', async () => {
  for (const more of [{ ACCESS_TEAM: undefined }, { ACCESS_AUD: undefined }, { ACCESS_TEAM: '' }]) assert.equal((await send(newEnv(more), 'GET', '/admin/api/me')).status, 403);
  assert.deepEqual(fetched, []);
});

test('sign-in: only a valid Access token gets in; every other kind is 403', async () => {
  const env = newEnv(), past = Math.floor(Date.now() / 1000) - 10;
  // Several requests at once on a Worker that has no keys yet: all pass.
  const first = await Promise.all([1, 2, 3].map(() => send(env, 'GET', '/admin/api/me')));
  assert.deepEqual(first.map((r) => r.status), [200, 200, 200]);
  assert.ok(fetched.every((u) => u === ISS + '/cdn-cgi/access/certs'));
  const none = b64(JSON.stringify({ alg: 'none', kid: 'k1' })) + '.' + TOKEN.split('.')[1];
  const bad = { none: null, empty: '', garbage: 'garbage', 'three garbage parts': 'a.b.c', 'four parts': TOKEN + '.x', 'changed claims': TOKEN.replace(/\.[^.]+\./, '.' + b64('{"email":"x@example.com"}') + '.'),
    'wrong key': await token({}, { key: other }), 'wrong aud': await token({ aud: ['other-app'] }), 'wrong iss': await token({ iss: 'https://evil.cloudflareaccess.com' }),
    expired: await token({ exp: past }), 'no exp': await token({ exp: undefined }), 'not yet valid': await token({ nbf: past + 9999 }),
    'alg none': none + '.x', 'alg none, no signature': none + '.', HS256: await token({}, { head: { alg: 'HS256' } }), 'unknown kid': await token({}, { head: { kid: 'k2' } }),
    'no email': await token({ email: undefined }), 'empty email': await token({ email: '' }) };
  for (const [what, t] of Object.entries(bad)) assert.equal((await send(env, 'GET', '/admin/api/me', undefined, { 'Cf-Access-Jwt-Assertion': t })).status, 403, what);
  const n = fetched.length;
  await send(env, 'GET', '/admin/api/me', undefined, { 'Cf-Access-Jwt-Assertion': await token({}, { head: { kid: 'k3' } }) });
  assert.equal(fetched.length, n, 'made-up key ids do not cause a fetch each time');
  assert.equal((await (await send(env, 'GET', '/admin/api/me')).json()).email, 'manager@example.com');
});

test('sign-in: the local bypass works at localhost and 127.0.0.1 only, and only with LOCAL', async () => {
  const get = (env, site) => worker.fetch(new Request(site + '/admin/api/me'), env);
  for (const site of ['http://localhost:4321', 'http://127.0.0.1:4321']) {
    const r = await get(newEnv({ LOCAL: '1' }), site);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).email, 'dev@localhost');
    assert.equal((await get(newEnv(), site)).status, 403);
  }
  for (const site of [SITE, 'https://localhost.evil.example', 'http://evil.example:4321']) assert.equal((await get(newEnv({ LOCAL: '1' }), site)).status, 403, site);
});

test('/admin pages: guarded before the files are read; security headers and no-store on every reply, the same as public/_headers', async () => {
  let reads = 0;
  const env = newEnv({ ASSETS: { fetch: () => { reads++; return new Response('admin page', { headers: { 'Cache-Control': 'public, max-age=600' } }); } } });
  const file = Object.fromEntries(read('public/_headers').split(/\r?\n/).filter((l) => /^\s+\S/.test(l)).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  assert.deepEqual(HEADERS, file);
  for (const p of ['/admin', '/admin/', '/admin/events/', '/admin/js/core.js']) {
    assert.equal((await send(env, 'GET', p, undefined, { 'Cf-Access-Jwt-Assertion': null })).status, 403, p);
    assert.equal(reads, 0);
  }
  const replies = [await send(env, 'GET', '/admin/'), await send(env, 'GET', '/admin/api/me'), await send(env, 'GET', '/admin/api/nope'), await send(env, 'GET', '/admin/', undefined, { 'Cf-Access-Jwt-Assertion': null })];
  assert.deepEqual(replies.map((r) => r.status), [200, 200, 404, 403]);
  for (const r of replies) {
    for (const [k, v] of Object.entries(file)) assert.equal(r.headers.get(k), v);
    assert.equal(r.headers.get('Cache-Control'), 'no-store');
  }
});

// ---- every route ----
const ROUTES = [['GET', '/me'], ['GET', '/log'],
  ...['weekly', 'events', 'items', 'sales'].flatMap((a) => [['GET', '/' + a], ['POST', '/' + a, VALID[a]], ['PATCH', '/' + a + '/ID', { hidden: 1 }]]),
  ...['signups', 'buylists', 'requests', 'contacts'].flatMap((f) => [['GET', '/inbox/' + f], ['PATCH', '/inbox/' + f + (f === 'signups' ? '/2' : '/1'), f === 'signups' ? { waitlist: 0 } : { done: 1 }], ['DELETE', '/inbox/' + f + '/1', {}]])];

test('every admin route: 403 without a token; every write also refuses a wrong or missing Origin, another site, non-JSON, unknown fields', async () => {
  for (const [method, route, body] of ROUTES) {
    const env = newEnv(), what = method + ' ' + route;
    env.DB.raw.exec(FORM_ROWS);
    const area = route.split('/')[1];
    const id = route.endsWith('/ID') ? (await api(env, 'POST', '/' + area, VALID[area])).row.id : '';
    const path = '/admin/api' + route.replace('ID', id), logged = () => rows(env, 'SELECT count(*) AS n FROM log')[0].n, before = logged();
    const go = async (h, b = body) => (await send(env, method, path, b, h)).status;
    assert.equal(await go({ 'Cf-Access-Jwt-Assertion': null }), 403, what);
    if (method !== 'GET') {
      assert.equal(await go({ Origin: 'https://evil.example' }), 403, what + ' wrong Origin');
      assert.equal(await go({ Origin: null }), 403, what + ' no Origin');
      assert.equal(await go({ 'Sec-Fetch-Site': 'cross-site' }), 403, what + ' cross-site');
      for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'text/plain; application/json', null]) assert.equal(await go({ 'Content-Type': type }), 415, what + ' ' + type);
      for (const k of ['id', 'nope', '__proto__', 'weekly_id']) assert.equal(await go({}, JSON.stringify(body).replace(/\}$/, (Object.keys(body).length ? ',' : '') + '"' + k + '":1}')), 422, what + ' unknown ' + k);
      for (const b of ['{', '[]', 'null', '"x"']) assert.equal(await go({}, b), 400, what + ' ' + b);
      assert.equal(await go({}, JSON.stringify({ title: 'x'.repeat(17000) })), 413, what + ' too big');
    }
    assert.equal(logged(), before, what + ': a refused request leaves no log row');
    assert.equal(await go({ 'Sec-Fetch-Site': 'same-origin' }), method === 'POST' ? 201 : 200, what + ' allowed');
    assert.equal(logged(), before + (method === 'GET' ? 0 : 1), what + ': one log row per write');
  }
});

test('wrong method 405, unknown route or id 404 with no log row; the log has no other method', async () => {
  const env = newEnv();
  for (const m of ['POST', 'PATCH', 'DELETE', 'PUT']) assert.equal((await send(env, m, '/admin/api/log', {})).status, 405);
  assert.equal((await send(env, 'DELETE', '/admin/api/events/x', {})).status, 405);
  assert.equal((await send(env, 'GET', '/admin/api/events/x')).status, 405);
  for (const a of ['weekly', 'events', 'items', 'sales']) await api(env, 'PATCH', '/' + a + '/nope', { hidden: 1 }, 404);
  await api(env, 'PATCH', '/inbox/signups/99', { waitlist: 0 }, 404);
  for (const f of ['buylists', 'requests', 'contacts']) { await api(env, 'PATCH', '/inbox/' + f + '/99', { done: 1 }, 404); await api(env, 'DELETE', '/inbox/' + f + '/99', {}, 404); }
  for (const p of ['/registrations', '/log/1', '/inbox/registrations', '/inbox/constructor/1', '/inbox/signups/1%20OR%201=1', "/events/'%20OR%201=1"]) await api(env, 'GET', p, undefined, 404);
  assert.deepEqual(rows(env, 'SELECT * FROM log'), []);
});

// ---- hostile text and field rules ----
test('hostile text in every text field comes back as the same text or is refused; the tables survive', async () => {
  const FIELDS = { weekly: ['title', 'notes', 'time', 'game', 'day', 'seats'], events: ['title', 'notes', 'signup_url', 'date', 'time', 'game', 'seats'],
    items: ['name', 'set_name', 'release_id', 'kind', 'cond', 'qty', 'price_cents'], sales: ['title', 'details', 'starts_on', 'ends_on'] };
  const PLAIN = ['title', 'notes', 'name', 'set_name', 'details'];
  for (const [area, fields] of Object.entries(FIELDS)) {
    for (const s of HOSTILE) {
      const env = newEnv(), n = tables(env), { row } = await api(env, 'POST', '/' + area, VALID[area]);
      for (const f of fields) {
        const ok = PLAIN.includes(f);
        const added = await api(env, 'POST', '/' + area, { ...VALID[area], [f]: s }, ok ? 201 : 422);
        const changed = await api(env, 'PATCH', '/' + area + '/' + row.id, { [f]: s }, ok ? 200 : 422);
        if (ok) { assert.equal(added.row[f], s); assert.equal(changed.row[f], s); assert.equal(rows(env, 'SELECT ' + f + ' AS v FROM ' + area + ' WHERE id = ?', row.id)[0].v, s); }
        else { assert.ok(added.fields[f] && changed.fields[f], f); assert.doesNotMatch(JSON.stringify([added, changed]), /script|DROP/); }
      }
      const list = await api(env, 'GET', '/' + area), log = await api(env, 'GET', '/log');
      assert.ok(list.rows.some((r) => Object.values(r).includes(s)) && log.rows.some((r) => Object.values(r.after).includes(s)));
      assert.equal(tables(env), n);
    }
  }
});

test('hostile text in the inbox writes is refused', async () => {
  const env = newEnv(); env.DB.raw.exec(FORM_ROWS);
  for (const s of HOSTILE) {
    await api(env, 'PATCH', '/inbox/signups/2', { waitlist: s }, 422);
    for (const f of ['buylists', 'requests', 'contacts']) await api(env, 'PATCH', '/inbox/' + f + '/1', { done: s }, 422);
  }
  await api(env, 'PATCH', '/inbox/signups/1', { waitlist: 1 }, 422); // up only
});

test('field rules: lengths, ranges, real dates, https links, sale order; the games are games.json plus other', async () => {
  const env = newEnv();
  const bad = [
    ['weekly', { day: 7 }], ['weekly', { time: '24:00' }], ['weekly', { time: '' }], ['weekly', { seats: 501 }], ['weekly', { fee_cents: 1000001 }], ['weekly', { fee_cents: 1.5 }], ['weekly', { fee_cents: -1 }],
    ['weekly', { title: '' }], ['weekly', { title: 'x'.repeat(101) }], ['weekly', { title: 'a\nb' }], ['weekly', { notes: 'x'.repeat(501) }], ['weekly', { notes: 'a\x00b' }], ['weekly', { hidden: 2 }], ['weekly', { title: { a: 1 } }],
    ['events', { date: '2026-02-30' }], ['events', { date: '2026-2-3' }], ['events', { game: 'chess' }], ['events', { cancelled: 'yes' }],
    ...['http://a.example', 'javascript:alert(1)', '//a.example', 'https://', 'https://a.example/a b', 'https://u:p@a.example', 'https:\\\\a.example'].map((signup_url) => ['events', { signup_url }]),
    ['items', { kind: 'pack' }], ['items', { cond: 'mint' }], ['items', { qty: 1000 }], ['items', { qty: null }], ['items', { set_name: 'x'.repeat(81) }], ['items', { release_id: '../x' }],
    ['sales', { starts_on: '2026-12-02', ends_on: '2026-12-01' }],
  ];
  for (const [area, f] of bad) {
    const r = await api(env, 'POST', '/' + area, { ...VALID[area], ...f }, 422);
    assert.ok(Object.keys(f).some((k) => r.fields[k]), JSON.stringify(f));
  }
  assert.deepEqual(rows(env, 'SELECT * FROM log'), []);
  const { row } = await api(env, 'POST', '/events', { ...VALID.events, time: null, seats: '', signup_url: 'https://topdeck.gg/event/x?a=1' });
  assert.deepEqual([row.time, row.seats, row.signup_url], [null, null, 'https://topdeck.gg/event/x?a=1']);
  const sale = (await api(env, 'POST', '/sales', { ...VALID.sales, starts_on: '2026-12-05', ends_on: '2026-12-10' })).row;
  assert.ok((await api(env, 'PATCH', '/sales/' + sale.id, { ends_on: '2026-12-04' }, 422)).fields.ends_on); // checked against the stored start
  assert.deepEqual(GAMES, [...JSON.parse(read('src/data/games.json')).map((g) => g.id), 'other']);
});

// ---- changes and the log ----
test('a change writes only the changed fields, with who, before and after; an unchanged save writes nothing', async () => {
  const env = newEnv(), { row } = await api(env, 'POST', '/items', VALID.items);
  assert.match(row.id, /^[0-9a-f-]{36}$/);
  await api(env, 'PATCH', '/items/' + row.id, { qty: 1, name: 'Sol Ring' });
  await api(env, 'PATCH', '/items/' + row.id, { qty: 1 });
  const { rows: log } = await api(env, 'GET', '/log');
  assert.equal(log.length, 2);
  const { id, at: when, ...l } = log[0];
  assert.match(when, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.deepEqual(l, { who: 'manager@example.com', action: 'change', area: 'items', row_id: row.id, label: 'Sol Ring', before: { qty: 2 }, after: { qty: 1 } });
  assert.deepEqual([log[1].action, log[1].before, log[1].after.name], ['add', null, 'Sol Ring']);
});

test('a failed log insert leaves the row unchanged, and a new row unwritten', async () => {
  const env = newEnv();
  env.DB.raw.exec(FORM_ROWS);
  const ids = {};
  for (const a of Object.keys(VALID)) ids[a] = (await api(env, 'POST', '/' + a, VALID[a])).row.id;
  const all = () => ['weekly', 'events', 'items', 'sales', 'registrations', 'buylists', 'buylist_items', 'requests', 'contacts'].map((t) => rows(env, 'SELECT * FROM ' + t));
  const before = all();
  env.DB.raw.exec("CREATE TRIGGER no_log BEFORE INSERT ON log BEGIN SELECT RAISE(ABORT, 'log is broken'); END");
  const quiet = console.error; console.error = () => {};
  try {
    for (const a of Object.keys(VALID)) { await api(env, 'POST', '/' + a, VALID[a], 500); await api(env, 'PATCH', '/' + a + '/' + ids[a], { hidden: 1 }, 500); }
    await api(env, 'PATCH', '/inbox/signups/2', { waitlist: 0 }, 500);
    for (const f of ['signups', 'buylists', 'requests', 'contacts']) await api(env, 'DELETE', '/inbox/' + f + '/1', {}, 500);
  } finally { console.error = quiet; }
  assert.deepEqual(all(), before);
});

// ---- weekly nights and their dates ----
test('fill: same nights and ids as seedEvents, twice adds nothing, right across both clock changes', async (t) => {
  at(t, '2026-03-01T17:00:00Z');
  for (const [now, day] of [['2026-03-01T17:00:00Z', '2026-03-01'], ['2026-10-20T03:30:00Z', '2026-10-19'], ['2026-12-20T17:00:00Z', '2026-12-20']]) {
    t.mock.timers.setTime(+new Date(now));
    const env = newEnv();
    env.DB.raw.exec(seedSql({ ...EVENTS, oneoffs: [] }, '2020-01-01'));
    env.DB.raw.exec('DELETE FROM events');
    await worker.scheduled({}, env);
    const got = () => rows(env, 'SELECT id, weekly_id, date, time, game, title, fee_cents, seats FROM events ORDER BY id');
    const want = seedEvents(EVENTS.weekly, day).sort((a, b) => (a.id < b.id ? -1 : 1));
    assert.equal(want.length, 13 * 4);
    assert.deepEqual(got(), want, day);
    await worker.scheduled({}, env);
    assert.deepEqual(got(), want);
  }
});

test('daily job: skips hidden weekly nights, drops log rows over 180 days old, keeps newer ones and every form row', async () => {
  const env = newEnv(); env.DB.raw.exec(FORM_ROWS);
  env.DB.raw.exec("INSERT INTO weekly (id, day, time, game, title, hidden) VALUES ('off', 1, '19:00', 'magic', 'Off', 1); UPDATE contacts SET created = '2001-01-01 00:00:00';" +
    "INSERT INTO log (id, at, who, action, area, row_id) VALUES (1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-181 days'), 'a', 'add', 'items', 'x'), (2, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-179 days'), 'a', 'add', 'items', 'x')");
  await worker.scheduled({}, env);
  assert.deepEqual(rows(env, 'SELECT id FROM log'), [{ id: 2 }]);
  assert.equal(rows(env, 'SELECT * FROM contacts').length, 1);
  assert.deepEqual(rows(env, "SELECT * FROM events WHERE weekly_id = 'off'"), []);
});

test('weekly: adding fills four weeks; a change reaches coming dates but spares a one-night change and past nights; day and a filled date cannot move', async (t) => {
  at(t, '2026-12-21T17:00:00Z'); // Monday
  const env = newEnv(), { row } = await api(env, 'POST', '/weekly', VALID.weekly), id = row.id;
  const nights = () => rows(env, 'SELECT id, date, time, title, seats, hidden FROM events WHERE weekly_id = ? ORDER BY date', id);
  assert.deepEqual(nights().map((n) => n.id), ['2026-12-25', '2027-01-01', '2027-01-08', '2027-01-15'].map((d) => id + '-' + d));
  env.DB.raw.prepare("INSERT INTO events (id, weekly_id, date, time, game, title, seats) VALUES (?, ?, '2026-12-18', '19:00', 'magic', 'Friday draft', 8)").run(id + '-2026-12-18', id);
  await api(env, 'PATCH', '/events/' + id + '-2027-01-01', { time: '17:00' });
  await api(env, 'PATCH', '/weekly/' + id, { time: '18:30', title: 'Friday night draft' });
  assert.deepEqual(nights().map((n) => [n.date, n.time, n.title]), [['2026-12-18', '19:00', 'Friday draft'], ['2026-12-25', '18:30', 'Friday night draft'],
    ['2027-01-01', '17:00', 'Friday night draft'], ['2027-01-08', '18:30', 'Friday night draft'], ['2027-01-15', '18:30', 'Friday night draft']]);
  await api(env, 'PATCH', '/weekly/' + id, { hidden: 1 });
  assert.deepEqual(nights().map((n) => n.hidden), [0, 1, 1, 1, 1]);
  t.mock.timers.setTime(+new Date('2026-12-28T17:00:00Z'));
  await api(env, 'PATCH', '/weekly/' + id, { hidden: 0 });
  assert.deepEqual(nights().map((n) => [n.date, n.hidden]).slice(1), [['2026-12-25', 1], ['2027-01-01', 0], ['2027-01-08', 0], ['2027-01-15', 0], ['2027-01-22', 0]]); // showing it again fills the new week
  assert.ok((await api(env, 'PATCH', '/weekly/' + id, { day: 4 }, 422)).fields.day);
  assert.ok((await api(env, 'PATCH', '/events/' + id + '-2027-01-08', { date: '2027-01-09' }, 422)).fields.date);
});

test('events list: from today on, with seated and waiting counts; seats cannot go below who is signed up', async (t) => {
  at(t, '2027-01-16T04:30:00Z'); // 23:30 on the 15th at the store
  const env = newEnv(); env.DB.raw.exec(FORM_ROWS);
  for (const date of ['2027-01-14', '2027-01-15']) await api(env, 'POST', '/events', { ...VALID.events, date });
  const { rows: list } = await api(env, 'GET', '/events');
  assert.deepEqual(list.map((e) => [e.date, e.seated, e.waiting]), [['2027-01-15', 0, 0], ['2099-01-01', 1, 1]]);
  await api(env, 'PATCH', '/events/e1', { seats: 0 }, 422);
  await api(env, 'PATCH', '/events/e1', { seats: null });
});

// ---- inbox ----
test('inbox: lists, done, move up, delete one person; the log keeps the row id only; counts follow', async (t) => {
  at(t, '2027-01-16T04:30:00Z');
  const env = newEnv(); env.DB.raw.exec(FORM_ROWS);
  for (const [i, n] of [[10, -8], [11, -7]]) env.DB.raw.exec("INSERT INTO events (id, date, game, title) VALUES ('old" + i + "', '" + addDays('2027-01-15', n) + "', 'magic', 'Old'); INSERT INTO registrations (id, event_id, name, email) VALUES (" + i + ", 'old" + i + "', 'Cy', 'cy@example.com')");
  assert.deepEqual((await api(env, 'GET', '/me')).counts, { buylists: 1, requests: 1, contacts: 1 });
  const { rows: signups } = await api(env, 'GET', '/inbox/signups');
  assert.deepEqual(signups.map((s) => [s.id, s.title, s.date, s.time, s.name, s.waitlist]), [[11, 'Old', '2027-01-08', null, 'Cy', 0], [2, 'Big night', '2099-01-01', null, 'Ben', 1], [1, 'Big night', '2099-01-01', null, 'Ann', 0]]);
  assert.deepEqual((await api(env, 'GET', '/inbox/buylists')).rows[0].cards, [{ item_name: 'Sol Ring', item_set: '', item_cond: 'NM', qty: 1 }]);
  assert.equal((await api(env, 'GET', '/inbox/requests')).rows[0].cards, 'Sol Ring');
  assert.equal((await api(env, 'GET', '/inbox/contacts')).rows[0].message, 'Hi');

  await api(env, 'PATCH', '/inbox/signups/2', { waitlist: 0 });
  for (const f of ['buylists', 'requests', 'contacts']) await api(env, 'PATCH', '/inbox/' + f + '/1', { done: 1 });
  await api(env, 'PATCH', '/inbox/contacts/1', { done: 0 });
  assert.deepEqual((await api(env, 'GET', '/me')).counts, { buylists: 0, requests: 0, contacts: 1 });
  await api(env, 'DELETE', '/inbox/signups/1', {});
  assert.equal((await send(env, 'DELETE', '/admin/api/inbox/buylists/1')).status, 200); // no body is fine for a delete
  assert.deepEqual(rows(env, 'SELECT id FROM registrations WHERE event_id = ?', 'e1'), [{ id: 2 }]);
  assert.deepEqual([rows(env, 'SELECT * FROM buylists'), rows(env, 'SELECT * FROM buylist_items')], [[], []]);
  const { rows: log } = await api(env, 'GET', '/log');
  assert.deepEqual(log.map((l) => [l.action, l.area, l.row_id]).reverse(), [['move up', 'signups', '2'], ['done', 'buylists', '1'], ['done', 'requests', '1'], ['done', 'contacts', '1'],
    ['not done', 'contacts', '1'], ['delete', 'signups', '1'], ['delete', 'buylists', '1']]);
  assert.doesNotMatch(JSON.stringify(log), /Ann|Ben|ann@|ben@/);
  assert.ok(log.every((l) => l.label === '' && l.before === null && l.after === null));
});

// ---- seed ----
test('seed: weekly nights, dated one-offs and four weeks of dates; no made-up rows; running it again keeps a manager\'s edit', async (t) => {
  at(t, '2026-12-21T17:00:00Z');
  const env = newEnv(), sql = seedSql(EVENTS, '2026-12-21');
  assert.doesNotMatch(sql, /Sample/i);
  assert.ok(sql.trim().split('\n').filter((l) => /^INSERT/.test(l)).every((l) => l.startsWith('INSERT OR IGNORE INTO')));
  env.DB.raw.exec(sql);
  assert.equal(rows(env, 'SELECT count(*) AS n FROM weekly')[0].n, 13);
  assert.deepEqual(rows(env, 'SELECT id FROM events WHERE weekly_id IS NULL ORDER BY id').map((r) => r.id), EVENTS.oneoffs.filter((e) => e.date).map((e) => e.id).sort());
  await api(env, 'PATCH', '/weekly/fri-1900-draft-fnm', { title: 'Friday Night Magic' });
  await api(env, 'PATCH', '/events/fri-1900-draft-fnm-2026-12-25', { cancelled: 1 });
  const all = () => [rows(env, 'SELECT * FROM weekly ORDER BY id'), rows(env, 'SELECT * FROM events ORDER BY id')], before = all();
  env.DB.raw.exec(sql);
  assert.deepEqual(all(), before);
  assert.throws(() => seedSql(EVENTS, "2026-12-21'); DROP TABLE events;--"));
  const hostile = newEnv();
  hostile.DB.raw.exec(seedSql({ weekly: [{ ...EVENTS.weekly[0], format: HOSTILE[1] }], oneoffs: [] }, '2026-12-21'));
  assert.equal(rows(hostile, 'SELECT title FROM events LIMIT 1')[0].title, HOSTILE[1]);
});
