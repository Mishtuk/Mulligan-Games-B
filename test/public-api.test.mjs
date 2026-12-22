// /api/live and /api/stock: what anyone may read. Rows are put straight in the tables; the admin routes have their own file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';

const SCHEMA = fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8');
const newEnv = () => ({ DB: makeD1(SCHEMA), ASSETS: { fetch: () => new Response('asset') } });
const get = (env, path, init) => worker.fetch(new Request('https://mulligan.test' + path, init), env);
const insert = (env, table, r) => env.DB.raw.prepare('INSERT INTO ' + table + ' (' + Object.keys(r) + ') VALUES (' + Object.keys(r).map(() => '?') + ')').run(...Object.values(r));
const event = (env, id, date, more) => insert(env, 'events', { id, date, time: '19:00', game: 'magic', title: 'Night ' + id, ...more });
const item = (env, id, more) => insert(env, 'items', { id, kind: 'single', game: 'magic', name: 'Card ' + id, qty: 1, ...more });
const at = (t, iso) => t.mock.timers.enable({ apis: ['Date'], now: new Date(iso) });

// 23:30 at the store is already tomorrow in UTC, in winter (UTC-5) and in summer (UTC-4).
for (const [season, now, tonight, tomorrow, yesterday] of [['January', '2027-01-16T04:30:00Z', '2027-01-15', '2027-01-16', '2027-01-14'], ['July', '2027-07-17T03:30:00Z', '2027-07-16', '2027-07-17', '2027-07-15']]) {
  test('live: tonight still shows at 23:30 store time in ' + season + '; sales run on the store date', async (t) => {
    at(t, now);
    const env = newEnv();
    event(env, 'yesterday', yesterday); event(env, 'tonight', tonight); event(env, 'tomorrow', tomorrow); event(env, 'no-time', tonight, { time: null });
    insert(env, 'sales', { id: 'last-day', title: 'Ends today', starts_on: yesterday, ends_on: tonight });
    insert(env, 'sales', { id: 'not-yet', title: 'Tomorrow', starts_on: tomorrow, ends_on: tomorrow });
    insert(env, 'sales', { id: 'over', title: 'Over', starts_on: yesterday, ends_on: yesterday });
    const d = await (await get(env, '/api/live')).json();
    assert.deepEqual(d.events.map((e) => e.id), ['tonight', 'no-time', 'tomorrow']);
    assert.deepEqual(d.sales, [{ id: 'last-day', title: 'Ends today', details: '', starts_on: yesterday, ends_on: tonight }]);
  });
}

test('live: seats left, cancelled shown as cancelled, hidden absent, never who signed up', async (t) => {
  at(t, '2027-01-15T17:00:00Z');
  const env = newEnv();
  event(env, 'a', '2027-01-20', { seats: 3, fee_cents: 2000, notes: 'Bring sleeves', signup_url: 'https://topdeck.gg/x' });
  event(env, 'wait', '2027-01-20', { seats: 9, time: '20:00' }); event(env, 'full', '2027-01-21', { seats: 1 }); event(env, 'open', '2027-01-22'); event(env, 'off', '2027-01-23', { cancelled: 1 }); event(env, 'secret', '2027-01-24', { hidden: 1 });
  for (const [e, n, w] of [['a', 'Ann', 0], ['wait', 'Ann', 0], ['wait', 'Ben', 1], ['full', 'Ann', 0], ['full', 'Ben', 0]]) insert(env, 'registrations', { event_id: e, name: n, email: n + '@example.com', people: 2, waitlist: w });
  insert(env, 'sales', { id: 'secret-sale', title: 'Hidden sale', starts_on: '2027-01-01', ends_on: '2027-02-01', hidden: 1 });
  const r = await get(env, '/api/live'), s = await r.text(), d = JSON.parse(s);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'public, max-age=60');
  assert.deepEqual(d.events[0], { id: 'a', date: '2027-01-20', time: '19:00', game: 'magic', title: 'Night a', fee_cents: 2000, seats: 3, seats_left: 1, notes: 'Bring sleeves', signup_url: 'https://topdeck.gg/x', cancelled: 0 });
  assert.deepEqual(d.events.map((e) => [e.id, e.seats_left, e.cancelled]), [['a', 1, 0], ['wait', 0, 0], ['full', 0, 0], ['open', null, 0], ['off', null, 1]]);
  assert.doesNotMatch(s, /Ann|Ben|example\.com|secret|hidden/i);
});

test('live: coming dates with their own hours; nights outside them are sent as cancelled, and are back once the date is hidden', async (t) => {
  at(t, '2026-12-22T17:00:00Z');
  const env = newEnv(), day = (id, date, open = null, close = null, hidden = 0) => insert(env, 'days', { id, date, open, close, hidden }), get2 = async () => (await get(env, '/api/live')).json();
  for (const [id, date, time] of [['shut', '2026-12-25', '19:00'], ['shut-none', '2026-12-25', null], ['early', '2026-12-24', '11:00'], ['open', '2026-12-24', '12:00'], ['none', '2026-12-24', null], ['five', '2026-12-24', '17:00'], ['midnight', '2026-12-26', '23:59'], ['other', '2026-12-27', '12:00']]) event(env, id, date, { time });
  day('old', '2026-12-21'); day('eve', '2026-12-24', '12:00', '17:00'); day('xmas', '2026-12-25'); day('sat', '2026-12-26', '10:00', '24:00'); day('off', '2026-12-27', null, null, 1); day('far', '2027-08-01');
  const d = await get2();
  assert.deepEqual(d.days, [{ date: '2026-12-24', open: '12:00', close: '17:00' }, { date: '2026-12-25', open: null, close: null }, { date: '2026-12-26', open: '10:00', close: '24:00' }, { date: '2027-08-01', open: null, close: null }]);
  assert.deepEqual(d.events.filter((e) => e.cancelled).map((e) => e.id).sort(), ['early', 'five', 'shut', 'shut-none']);
  env.DB.raw.exec('UPDATE days SET hidden = 1'); const back = await get2(); assert.deepEqual([back.days, back.events.filter((e) => e.cancelled)], [[], []]);
});

test('stock: singles only while there are some, sealed and other always, hidden absent', async () => {
  const env = newEnv();
  item(env, 'b', { name: 'bolt', cond: 'NM', foil: 1, price_cents: 150 }); item(env, 'gone', { qty: 0 }); item(env, 'secret', { hidden: 1 });
  item(env, 'box', { kind: 'sealed', name: 'Booster box', qty: 0, release_id: 'mtg-star-trek' });
  const r = await get(env, '/api/stock');
  assert.equal(r.headers.get('cache-control'), 'public, max-age=60');
  assert.deepEqual(await r.json(), { items: [
    { id: 'b', kind: 'single', game: 'magic', name: 'bolt', set_name: '', cond: 'NM', foil: 1, price_cents: 150, qty: 1, release_id: '' },
    { id: 'box', kind: 'sealed', game: 'magic', name: 'Booster box', set_name: '', cond: '', foil: 0, price_cents: null, qty: 0, release_id: 'mtg-star-trek' }] });
});

// Stands in for Cloudflare's cache: keeps bodies and headers, and the Worker's own clock decides what is old.
function standIn(t) {
  const kept = new Map(), put = async (req, res) => { kept.set(req.url, { body: await res.text(), headers: [...res.headers] }); };
  t.after(() => { delete globalThis.caches; }); globalThis.caches = { default: { put, match: async (req) => { const k = kept.get(req.url); return k && new Response(k.body, { headers: k.headers }); } } }; return kept;
}
const counting = (env) => { const { DB } = env; let n = 0; env.DB = { prepare: (sql) => { n++; return DB.prepare(sql); } }; return () => { const was = n; n = 0; return was; }; };

test('live and stock: read once a minute for everybody, whatever stands behind the ?; the visitor keeps it for what is left of that minute', async (t) => {
  at(t, '2027-01-15T17:00:00Z'); const kept = standIn(t), env = newEnv(), reads = counting(env), age = (r) => r.headers.get('cache-control');
  for (const p of ['/api/live', '/api/stock']) {
    t.mock.timers.setTime(+new Date('2027-01-15T17:00:00Z'));
    const first = await get(env, p); assert.equal(age(first), 'public, max-age=60'); assert.ok(reads() > 0);
    t.mock.timers.tick(20500); const next = await get(env, p + '?x=1'); assert.equal(reads(), 0, p); assert.equal(age(next), 'public, max-age=40');
    assert.equal(await next.text(), await first.text()); assert.deepEqual([...next.headers.keys()], [...first.headers.keys()]);
    t.mock.timers.tick(39000); assert.equal(age(await get(env, p)), 'public, max-age=1'); assert.equal(reads(), 0); t.mock.timers.tick(500); assert.equal(age(await get(env, p)), 'public, max-age=60'); assert.ok(reads() > 0, 'a minute later');
  }
  assert.deepEqual([...kept.keys()], ['https://mulligan.test/api/live', 'https://mulligan.test/api/stock']);
  await worker.fetch(new Request('https://other.test/api/live'), env); assert.ok(reads() > 0, 'another address has its own');
});

test('live and stock: only a good answer is kept, and a cache that fails is as good as none', async (t) => {
  const kept = standIn(t), env = newEnv(), reads = counting(env), DB = env.DB; t.mock.method(console, 'error', () => {});
  env.DB = null; assert.equal((await get(env, '/api/live')).status, 500); assert.equal(kept.size, 0); assert.equal((await get(env, '/api/live', { method: 'POST', body: 'x' })).status, 405);
  env.DB = DB; assert.equal((await get(env, '/api/live')).status, 200); assert.ok(reads() > 0); assert.equal(kept.size, 1);
  globalThis.caches.default = { match: async () => { throw new Error('down'); }, put: async () => { throw new Error('down'); } }; assert.equal((await get(env, '/api/live')).status, 200); assert.ok(reads() > 0);
});

test('live and stock: GET only, no input is read, and a database fault gives a plain 500 that is not cached', async () => {
  const env = newEnv();
  item(env, 'a');
  for (const p of ['/api/live', '/api/stock']) {
    assert.equal((await get(env, p, { method: 'POST', body: 'x' })).status, 405);
    assert.equal(await (await get(env, p + "?q=');DROP TABLE items;--")).text(), await (await get(env, p)).text());
  }
  env.DB.raw.exec('PRAGMA foreign_keys = OFF; DROP TABLE items; DROP TABLE events');
  const quiet = console.error; console.error = () => {};
  try {
    for (const p of ['/api/live', '/api/stock']) {
      const r = await get(env, p);
      assert.deepEqual([r.status, r.headers.get('cache-control'), await r.json()], [500, 'no-store', { error: 'Try again later' }]);
    }
  } finally { console.error = quiet; }
});
