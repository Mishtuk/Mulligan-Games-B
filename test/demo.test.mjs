// public/js/api.js, and the preview's demo that takes its place. The demo is tested as it ships: addDemo() writes it to a folder and
// this file imports it from there, with the network cut off.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import * as real from '../public/js/api.js';
import { addDays } from '../src/lib/seed-events.js';
import { storeNow } from '../src/worker/store-day.js';
import { addDemo } from '../tools/build-pages.mjs';

const root = path.resolve(import.meta.dirname, '..'), KEY = 'mulligan-demo-db';
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-demo-'));
after(() => fs.rmSync(out, { recursive: true, force: true }));
addDemo(out);

// ---- the real module ----
test('api.js: sends what the Worker expects, passes JSON on, and turns every failure into a sentence', async (t) => {
  let seen, answer;
  t.mock.method(globalThis, 'fetch', async (url, init) => { seen = [url, init]; return answer(); });
  answer = () => Response.json({ row: { id: 'x' } }, { status: 201 });
  assert.deepEqual(await real.admin('POST', 'items', { name: '<b>' }), { ok: true, status: 201, data: { row: { id: 'x' } } });
  assert.deepEqual(seen, ['/admin/api/items', { method: 'POST', keepalive: true, redirect: 'manual', headers: { 'Content-Type': 'application/json' }, body: '{"name":"<b>"}' }]);
  answer = () => Response.json({ error: 'Check the marked fields.', fields: { qty: 'Required' } }, { status: 422 });
  assert.deepEqual(await real.admin('PATCH', 'items/x', {}), { ok: false, status: 422, data: { error: 'Check the marked fields.', fields: { qty: 'Required' } } });
  const out = { ok: false, status: 401, data: { error: 'You were signed out. Reload to sign in.', fields: {} } };
  answer = () => ({ type: 'opaqueredirect', status: 0, headers: new Headers() });
  assert.deepEqual(await real.admin('GET', 'me'), out); assert.equal(seen[1].keepalive, false, 'only a write outlives the page');
  answer = () => new Response('<html>', { headers: { 'Content-Type': 'text/html' } });
  assert.deepEqual(await real.admin('GET', 'me'), out);
  for (const status of [500, 502, 522]) { answer = () => new Response('<html>', { status, headers: { 'Content-Type': 'text/html' } }); // an error page is not the sign-in page, and it does not say that nothing was saved
    assert.deepEqual(await real.admin('PATCH', 'items/x', { qty: 1 }), { ok: false, status, data: { error: 'Something went wrong on our side.', fields: {} } }); }
  answer = () => new Response('<html>', { status: 403, headers: { 'Content-Type': 'text/html' } }); assert.deepEqual(await real.admin('GET', 'me'), out);
  answer = () => new Response('<html>', { headers: { 'Content-Type': 'text/html' } });
  assert.deepEqual(await real.stock(), { ok: false, status: 200, data: { error: 'Try again later.', fields: {} } });
  answer = () => { throw new TypeError('Failed to fetch'); };
  for (const r of [await real.admin('GET', 'me'), await real.live(), await real.stock()]) assert.deepEqual([r.ok, r.status, r.data.error], [false, 0, 'No connection. Check your internet and try again.']);
});

test('api.js: live() gives up after 4 seconds', async (t) => {
  t.mock.method(globalThis, 'fetch', (url, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason))));
  const t0 = performance.now(), hold = setTimeout(() => {}, 6000), r = await real.live(); // hold: a waiting AbortSignal alone does not keep Node running
  clearTimeout(hold);
  assert.equal(r.status, 0);
  const s = (performance.now() - t0) / 1000;
  assert.ok(s > 3.8 && s < 5.5, s + ' s');
});

// ---- the demo ----
const no = (what) => () => { throw new Error('network call: ' + what); };
const loaded = [];
function browser(t, storage = {}) {
  const store = new Map(Object.entries(storage)), real = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const local = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => local });
  const had = { fetch: globalThis.fetch, window: globalThis.window };
  globalThis.window = globalThis; // sql.js then takes its browser path
  globalThis.fetch = async (u) => {
    if (!String(u).endsWith('/demo/src/demo/generated/sql-wasm.wasm')) no(u)();
    loaded.push(String(u));
    return new Response(fs.readFileSync(new URL(u)), { headers: { 'Content-Type': 'application/wasm' } });
  };
  for (const k of ['XMLHttpRequest', 'WebSocket', 'EventSource']) { had[k] = globalThis[k]; globalThis[k] = no(k); }
  t.after(() => { Object.assign(globalThis, had); real ? Object.defineProperty(globalThis, 'localStorage', real) : delete globalThis.localStorage; });
  return { store, local };
}
let n = 0;
const pageLoad = () => import(pathToFileURL(path.join(out, 'demo/src/demo/api-demo.js')).href + '?load=' + n++); // a fresh copy, as after a reload
const names = async (api) => (await api.stock()).data.items.map((i) => i.name);
async function ok(api, ...call) { const r = await api.admin(...call); assert.ok(r.ok, call.join(' ') + ' ' + JSON.stringify(r)); return r.data; }

test('demo: js/api.js exports the same calls as the real one plus reset; first calls may overlap', async (t) => {
  browser(t);
  const api = await import(pathToFileURL(path.join(out, 'js/api.js')).href);
  assert.deepEqual(Object.keys(api).sort(), [...Object.keys(real), 'reset'].sort());
  const [live, stock, me] = await Promise.all([api.live(), api.stock(), api.admin('GET', 'me')]);
  assert.deepEqual([live.status, stock.status, me.status], [200, 200, 200]);
  assert.ok(live.data.events.length >= 13 * 4 - 4 && live.data.sales.length === 1 && stock.data.items.length === 5);
  assert.deepEqual(me.data.counts, { buylists: 1, requests: 1, contacts: 1 });
});

test('demo: list, add, change, hide, cancel, move up, done, delete, log, refusals; all kept after a reload; reset restores the start', async (t) => {
  const { store } = browser(t);
  let api = await pageLoad();
  const start = [(await api.live()).data, (await api.stock()).data, await ok(api, 'GET', 'weekly')];

  const { row: event } = await ok(api, 'POST', 'events', { date: addDays(storeNow().today, 3), game: 'pokemon', title: '<script>alert(1)</script>' });
  assert.equal((await api.live()).data.events.find((e) => e.id === event.id).title, '<script>alert(1)</script>');
  const night = (await ok(api, 'GET', 'events')).rows.find((e) => e.weekly_id);
  await ok(api, 'PATCH', 'events/' + night.id, { cancelled: 1 });
  assert.equal((await api.live()).data.events.find((e) => e.id === night.id).cancelled, 1);
  await ok(api, 'PATCH', 'items/sample-item-1', { price_cents: 1500 });
  await ok(api, 'PATCH', 'items/sample-item-2', { hidden: 1 });
  await ok(api, 'POST', 'weekly', { day: 1, time: '18:00', game: 'riftbound', title: 'Monday Riftbound' });
  assert.equal((await api.live()).data.events.filter((e) => e.title === 'Monday Riftbound').length, 4);

  const waiting = (await ok(api, 'GET', 'inbox/signups')).rows.find((s) => s.waitlist);
  await ok(api, 'PATCH', 'inbox/signups/' + waiting.id, { waitlist: 0 });
  await ok(api, 'PATCH', 'inbox/contacts/1', { done: 1 });
  const walkIn = (await ok(api, 'POST', 'inbox/signups', { event_id: waiting.event_id, name: 'Walk-in', people: 2 })).row;
  assert.equal((await ok(api, 'GET', 'inbox/signups?event=' + waiting.event_id)).rows.find((s) => s.id === walkIn.id).people, 2);
  await ok(api, 'PATCH', 'inbox/requests/1', { until: '2099-01-01' });
  await ok(api, 'POST', 'days', { date: night.date });
  assert.ok((await api.live()).data.events.filter((e) => e.date === night.date).every((e) => e.cancelled));
  assert.equal((await ok(api, 'GET', 'inbox/buylists')).rows[0].cards.split('\n').length, 2);
  await ok(api, 'DELETE', 'inbox/buylists/1'); // after several saves

  const bad = await api.admin('POST', 'items', { kind: 'single', game: 'magic', name: 'x'.repeat(5000), qty: -1 });
  assert.deepEqual([bad.ok, bad.status, Object.keys(bad.data.fields)], [false, 422, ['name', 'qty']]);
  assert.deepEqual((await api.admin('PATCH', 'items/sample-item-1', { nope: 1 })).data.fields, { nope: 'Unknown field' });
  assert.equal((await api.admin('PATCH', 'items/nope', { qty: 1 })).status, 404);

  api = await pageLoad();
  assert.ok(!(await names(api)).includes('Sample: green elf'));
  assert.equal((await api.stock()).data.items.find((i) => i.id === 'sample-item-1').price_cents, 1500);
  assert.deepEqual((await ok(api, 'GET', 'me')).counts, { buylists: 0, requests: 0, contacts: 0 }); // the want list is put aside
  assert.deepEqual((await ok(api, 'GET', 'log')).rows.map((l) => [l.action, l.area]).reverse(), [['add', 'events'], ['change', 'events'], ['change', 'items'], ['change', 'items'], ['add', 'weekly'],
    ['move up', 'signups'], ['done', 'contacts'], ['add', 'signups'], ['put aside', 'requests'], ['add', 'days'], ['delete', 'buylists']]);
  // The save is an ordinary SQLite file, and no row points at nothing.
  const file = path.join(out, 'save.db');
  fs.writeFileSync(file, Buffer.from(JSON.parse(store.get(KEY)).db, 'base64'));
  const db = new DatabaseSync(file);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  db.close();

  assert.equal((await api.reset()).ok, true);
  assert.equal(store.size, 0);
  for (const a of [api, await pageLoad()]) {
    assert.deepEqual([(await a.live()).data, (await a.stock()).data, await ok(a, 'GET', 'weekly')], start);
    assert.deepEqual((await ok(a, 'GET', 'log')).rows, []);
  }
  assert.ok(loaded.length > 0 && new Set(loaded).size === 1, 'only the wasm file was fetched');
});

test('demo: a form sent on the site runs the Worker\'s own code and is in the managers\' demo, also after a reload; a refusal saves nothing', async (t) => {
  browser(t);
  const api = await pageLoad(), form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); return f; };
  const { row } = await ok(api, 'POST', 'events', { date: addDays(storeNow().today, 3), game: 'magic', title: 'Six seats', seats: 6 });
  const bad = '<img src=x onerror=alert(1)>', go = (email, people, more) => api.send('signup', form({ event_id: row.id, name: bad, email, people, website: '', players_note: "'); DROP TABLE registrations;--", ...more }));
  assert.deepEqual(await go('a@example.com', 4), { ok: true, status: 303, data: { waitlist: false } });
  assert.equal((await api.live()).data.events.find((e) => e.id === row.id).seats_left, 2);
  assert.deepEqual((await go('b@example.com', 3)).data, { waitlist: true });
  for (const r of [await go('c@example.com', 9), await go('d@example.com', 1, { event_id: 'nope' })]) assert.equal(r.ok, false);
  assert.equal((await api.send('contact', form({ name: 'Ann', email: 'a@example.com', message: 'Hi' }))).ok, true);
  const again = await pageLoad(), rows = (await ok(again, 'GET', 'inbox/signups?event=' + row.id)).rows;
  assert.deepEqual(rows.map((s) => [s.name, s.email, s.people, s.waitlist, s.players_note]).sort((a, b) => a[1].localeCompare(b[1])), [[bad, 'a@example.com', 4, 0, "'); DROP TABLE registrations;--"], [bad, 'b@example.com', 3, 1, "'); DROP TABLE registrations;--"]]);
  assert.equal((await ok(again, 'GET', 'me')).counts.contacts, 2);
});

test('demo: what is deleted is not in the saved bytes either, also after a reload and more saves', async (t) => {
  const { store } = browser(t), form = new FormData(); for (const [k, v] of Object.entries({ name: 'Quillon Marsh', email: 'quillon@example.com', message: 'Zebra crossing' })) form.append(k, v);
  let api = await pageLoad(); const saved = () => Buffer.from(JSON.parse(store.get(KEY)).db, 'base64').toString('latin1');
  await ok(api, 'PATCH', 'items/sample-item-1', { qty: 3 }); assert.equal((await api.send('contact', form)).ok, true); assert.match(saved(), /Quillon Marsh/);
  api = await pageLoad(); const row = (await ok(api, 'GET', 'inbox/contacts')).rows.find((r) => r.name === 'Quillon Marsh');
  await ok(api, 'DELETE', 'inbox/contacts/' + row.id); assert.doesNotMatch(saved(), /Quillon|quillon|Zebra/);
  await api.send('contact', form); await ok(api, 'DELETE', 'inbox/contacts/' + (row.id + 1)); assert.doesNotMatch(saved(), /Quillon|quillon|Zebra/, 'after an export, which resets the setting');
});

test('demo: a save from last week gets this week\'s nights on load and keeps its changes', async (t) => {
  browser(t);
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const before = await pageLoad();
  await ok(before, 'PATCH', 'items/sample-item-1', { qty: 7 });
  const last = async (api) => (await api.live()).data.events.filter((e) => !e.signup_url).at(-1).date, was = await last(before), today = storeNow().today;
  t.mock.timers.setTime(Date.now() + 7 * 86400e3);
  const next = await pageLoad(), now = await last(next);
  assert.notEqual(storeNow().today, today);
  assert.ok(now > was && now > addDays(storeNow().today, 20), was + ' then ' + now);
  assert.ok((await next.live()).data.events.every((e) => e.date >= storeNow().today));
  assert.equal((await next.stock()).data.items.find((i) => i.id === 'sample-item-1').qty, 7);
});

test('demo: a broken save, or one from an older layout, gives the starting data', async (t) => {
  const { store } = browser(t);
  const first = await pageLoad(), start = await names(first);
  await ok(first, 'PATCH', 'items/sample-item-1', { hidden: 1 });
  const good = JSON.parse(store.get(KEY));
  for (const [what, saved] of Object.entries({ 'not JSON': '{oops', 'JSON null': 'null', 'not a database': JSON.stringify({ ...good, db: btoa('hello') }), 'bad base64': JSON.stringify({ ...good, db: '%%%' }),
    'cut short': JSON.stringify({ ...good, db: good.db.slice(0, 40000) }), 'empty database': JSON.stringify({ ...good, db: '' }), 'older layout': JSON.stringify({ ...good, schema: 'CREATE TABLE x (y);' }) })) {
    store.set(KEY, saved);
    const api = await pageLoad();
    assert.deepEqual(await names(api), start, what);
    assert.ok((await ok(api, 'PATCH', 'items/sample-item-1', { qty: 3 })).row.qty === 3, what);
  }
});

test('demo: blocked or full storage keeps working from memory and says so in data.note', async (t) => {
  const { local } = browser(t), stop = () => { throw new DOMException('no', 'QuotaExceededError'); };
  local.setItem = stop;
  let api = await pageLoad();
  assert.equal((await api.stock()).data.note, undefined);
  assert.match((await ok(api, 'PATCH', 'items/sample-item-1', { hidden: 1 })).note, /not saving/);
  const s = await api.stock();
  assert.match(s.data.note, /not saving/);
  assert.equal(s.data.items.length, 4);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: stop });
  api = await pageLoad();
  assert.match((await api.live()).data.note, /not saving/);
  await ok(api, 'PATCH', 'items/sample-item-1', { hidden: 1 });
  assert.equal((await api.stock()).data.items.length, 4);
  assert.equal((await api.reset()).ok, true);
  assert.equal((await api.stock()).data.items.length, 5);
});

// ---- never in the real site ----
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const dir of ['public', 'dist']) {
  test(dir + '/ holds no demo code, demo key, sql.js or wasm', { skip: !fs.existsSync(path.join(root, dir)) && dir + '/ is not built: NOT CHECKED' }, () => {
    for (const f of walk(path.join(root, dir))) {
      assert.doesNotMatch(path.relative(root, f), /demo|sql-wasm|\.wasm$|sql\.js/i);
      if (/\.(html|js|css|json|txt|xml)$/.test(f)) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /mulligan-demo|initSqlJs|src\/demo|api-demo|Sample: /, f);
    }
  });
}
