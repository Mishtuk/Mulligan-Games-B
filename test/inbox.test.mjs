// "Take one off" in the managers' Inbox (order 15b, 4d), against the real Worker: which item a line names, once and never under 0, two managers at once, Undo, the Log.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { askLine } from '../public/js/items.js';
import { again, itemOf, nameIn, step } from '../public/js/admin/take.js';
import { sentence } from '../public/js/admin/words.js';

const SCHEMA = fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'), code = (f) => fs.readFileSync(new URL('../public/js/admin/' + f, import.meta.url), 'utf8');
const card = { kind: 'single', game: 'magic', name: 'Sol Ring', set_name: 'Commander Masters', cond: 'LP', foil: 0, price_cents: 200, qty: 3, release_id: '', hidden: 0 }, LINE = 'Hold one: Magic, Sol Ring, Commander Masters, light play';
async function store(...items) {
  const DB = makeD1(SCHEMA), api = async (method, path, body) => { const r = await worker.fetch(new Request('http://localhost/admin/api/' + path, { method, headers: { Origin: 'http://localhost', 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }), { DB, LOCAL: '1' }); return { ok: r.ok, status: r.status, data: await r.json() }; };
  for (const x of items) assert.equal((await api('POST', 'items', { ...card, ...x })).status, 201);
  const rows = async () => (await api('GET', 'items')).data.rows, log = async () => (await api('GET', 'log')).data.rows.filter((r) => r.action === 'change');
  const onSite = async () => (await (await worker.fetch(new Request('http://localhost/api/stock?' + Math.random()), { DB, LOCAL: '1' })).json()).items.map((i) => i.name + ' ' + i.qty);
  return { api, rows, log, onSite };
}

test('a line names an item only as Singles or Shop wrote it; typed by hand, or two that fit, it names none', () => {
  const i = (id, more) => ({ id, ...card, ...more }), ring = i('a'), foil = i('b', { foil: 1 }), other = i('c', { set_name: 'Commander 2021' }), list = [ring, foil, other];
  for (const x of list) assert.equal(itemOf(askLine(x), list), x); assert.equal(askLine(ring), LINE);
  for (const typed of ['Sol Ring', 'sol ring', 'Hold one: Sol Ring', 'Hold one: Magic, Sol Ring', LINE + ' x2', LINE + ', or any other', LINE.toLowerCase(), 'Magic, Sol Ring, Commander Masters, light play', LINE.replace('light', 'heavy'), '', '<img src=x onerror=alert(1)>']) assert.equal(itemOf(typed, list), null, typed);
  assert.equal(itemOf(LINE, [ring, i('d', { price_cents: 500 })]), null, 'two alike on the website'); assert.equal(itemOf(LINE, []), null);
  assert.equal(itemOf(LINE, [i('a', { qty: 0 })]), null, 'sold out'); assert.equal(itemOf(LINE, [i('a', { hidden: 1 })]), null, 'off the website');
  assert.equal(itemOf(LINE, [i('d', { qty: 0 }), ring]), ring, 'the same card typed in twice, one of them sold out');
  const long = { name: 'N'.repeat(70), set_name: 's'.repeat(40) }, plain = i('e', long), shiny = i('f', { ...long, foil: 1, qty: 0 }); assert.equal(askLine(plain), askLine({ ...shiny, foil: 0 }));
  const cut = { name: 'N'.repeat(80), cond: 'NM', set_name: '' }; assert.equal(askLine(i('g', cut)), askLine(i('h', { ...cut, foil: 1 })), 'this line has no room for the foil'); assert.equal(itemOf(askLine(i('g', cut)), [i('g', cut), i('h', { ...cut, foil: 1, qty: 0 })]), null, 'the foil one may have been meant');
  const box = i('k', { kind: 'sealed', name: 'Star Trek Bundle', set_name: 'Star Trek', cond: '' }); assert.equal(itemOf('Hold one: Star Trek Bundle', [box, ring]), box, 'a box as Shop writes it'); assert.equal(itemOf('Star Trek Bundle', [box]), null);
});

test('one less on the website, in the Log, and Undo gives it back; the last one leaves the website and comes back', async () => {
  const s = await store({}, { name: 'Opt', qty: 1 }), [opt, ring] = await s.rows(), took = await step(ring, -1, LINE, s.api);
  assert.equal(took.row.qty, 2); assert.deepEqual(await s.onSite(), ['Opt 1', 'Sol Ring 2']); assert.equal(sentence((await s.log())[0]), 'Changed Sol Ring: quantity from 3 to 2.');
  const back = await step(took.row, 1, LINE, s.api); assert.equal(back.row.qty, 3); assert.deepEqual(await s.onSite(), ['Opt 1', 'Sol Ring 3']); assert.equal((await s.log()).length, 2);
  const last = await step(opt, -1, askLine(opt), s.api); assert.equal(last.row.qty, 0); assert.deepEqual(await s.onSite(), ['Sol Ring 3']);
  const under = await step(last.row, -1, askLine(opt), s.api); assert.equal(under.row, undefined, 'never under 0'); assert.equal((await s.log()).length, 3, 'and nothing was sent');
  assert.equal((await step(last.row, 1, askLine(opt), s.api)).row.qty, 1); assert.deepEqual(await s.onSite(), ['Opt 1', 'Sol Ring 3']);
});

test('two managers with the same list open: the second press changes nothing and shows the new number; Undo puts one back on the number of now', async () => {
  const s = await store({}), [ann] = await s.rows(), [bo] = await s.rows();
  const took = await step(ann, -1, LINE, s.api); assert.equal(took.row.qty, 2);
  const second = await step(bo, -1, LINE, s.api); assert.equal(second.row, undefined); assert.equal(second.rows[0].qty, 2); assert.equal((await s.log()).length, 1);
  assert.equal((await step(second.rows[0], -1, LINE, s.api)).row.qty, 1, 'another request for the same card'); assert.equal((await step(took.row, 1, LINE, s.api)).row.qty, 2, 'not back to 3');
  const both = await store({}), [x] = await both.rows(); await Promise.all([step(x, -1, LINE, both.api), step(x, -1, LINE, both.api)]); assert.ok((await both.rows())[0].qty >= 1 && (await both.log()).length >= 1);
});

test('the card behind the line changed since the page was opened: the wrong one is never counted', async () => {
  const s = await store({}, { cond: 'NM' }), rows = await s.rows(), ring = rows.find((r) => r.cond === 'LP'), nm = rows.find((r) => r.cond === 'NM');
  await s.api('PATCH', 'items/' + ring.id, { cond: 'HP' }); await s.api('PATCH', 'items/' + nm.id, { cond: 'LP' }); // the line is now the other row
  const got = await step(ring, -1, LINE, s.api); assert.equal(got.row, undefined); assert.deepEqual((await s.rows()).map((r) => r.qty), [3, 3]); assert.equal(itemOf(LINE, got.rows).id, nm.id);
  await s.api('POST', 'items', { ...card }); assert.equal((await step(nm, -1, LINE, s.api)).row, undefined, 'a second one like it was added'); assert.deepEqual((await s.rows()).map((r) => r.qty), [3, 3, 3]);
});

test('an answer that never came: trying again looks first and does not take a second one', async () => {
  const s = await store({}), [ring] = await s.rows(), lost = (after) => async (method, path, body) => { if (method !== 'PATCH') return s.api(method, path, body); if (after) await s.api(method, path, body); return { ok: false, status: 0, data: { error: 'No connection.', fields: {} } }; };
  const arrived = await step(ring, -1, LINE, lost(true)); assert.equal(arrived.bad.status, 0); assert.equal((await again({ ...arrived.note, at: Date.now() - 5000 }, [ring], s.api)).row.qty, 2); assert.equal((await s.log()).length, 1, 'taken once');
  const [now] = await s.rows(), never = await step(now, -1, LINE, lost(false)); assert.equal((await again({ ...never.note, at: Date.now() - 5000 }, [now], s.api)).row.qty, 1); assert.equal((await s.log()).length, 2);
  const [one] = await s.rows(), unsure = await step(one, -1, LINE, lost(false)); await s.api('PATCH', 'items/' + one.id, { qty: 7 });
  const asked = await again({ ...unsure.note, at: Date.now() - 5000 }, [one], s.api); assert.equal(asked.row, undefined); assert.ok(asked.unsure); assert.equal(asked.rows[0].qty, 7); assert.equal((await s.rows())[0].qty, 7);
  assert.equal((await step(one, -1, LINE, async () => ({ ok: false, status: 503, data: {} }))).note, undefined, 'the list did not come: nothing was sent');
});

test('Inbox offers it only for a want list that is put aside, and writes text only', () => {
  const inbox = code('inbox.js'); assert.match(inbox, /lines\(r\.cards, r\.until && !r\.done && /); for (const f of ['inbox.js', 'take.js']) assert.doesNotMatch(code(f), /innerHTML|insertAdjacentHTML|outerHTML/, f);
  for (const f of ['inbox.js', 'words.js', 'night.js', 'events.js', 'hours.js']) assert.doesNotMatch(code(f), /'person', 'people'| signed up(?: and|, no| on coming|'\s*\+)/, f + ' counts seats, not people');
});

test('a line that is not exactly one item: the name to look for, also through the address, which no server sees', () => {
  for (const [line, name] of [['2x Sol Ring, any', 'Sol Ring'], ['Sol Ring', 'Sol Ring'], ['4 Lightning Bolt', 'Lightning Bolt'], [LINE, 'Sol Ring'], ['Hold one: Star Trek Bundle', 'Star Trek Bundle'], ['Hold one: Magic, Star Trek, not sure which one', 'Star Trek'], ['100% Wool, foil', '100% Wool'], ['<img src=x onerror=alert(1)>', '<img src=x onerror=alert(1)>'], ['1 & 2 #3 + 4', '& 2 #3 + 4'], [', any', '']]) {
    assert.equal(nameIn(line), name, line); assert.equal(new URLSearchParams(('#' + new URLSearchParams({ find: nameIn(line) })).slice(1)).get('find'), name);
  }
  assert.equal(new URLSearchParams('find=100%').get('find'), '100%', 'a broken % is no error');
  assert.match(code('inbox.js'), /name = !it && listed && nameIn\(line\)/, 'no list of items: neither'); assert.match(code('inbox.js'), /'\/admin\/shop\/#' \+ new URLSearchParams/); assert.doesNotMatch(code('inbox.js'), /\?find=/);
});
