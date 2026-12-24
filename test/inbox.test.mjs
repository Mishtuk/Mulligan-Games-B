// "Take one off" in the managers' Inbox (order 15b, 4d), against the real Worker: which item a line names, once and never under 0, two managers at once, Undo, the Log.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { askLine } from '../public/js/items.js';
import { again, itemOf, nameIn, step, stockOf } from '../public/js/admin/take.js';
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

test('what a line says of Shop items: its own item, else every item with that name; a longer name is not a match', () => {
  const i = (name, qty, more) => ({ id: name + qty, ...card, name, qty, ...more }), list = [i('Sol Ring', 3), i('Sol Ring', 2, { set_name: 'Commander 2021' }), i('Jace Beleren', 1), i('Jace, the Mind Sculptor', 4), i('Adopt', 5), i('Charizard ex', 0), i('Star Trek Bundle', 6, { kind: 'sealed', cond: '' })];
  for (const [line, n] of [[LINE, 3], ['2x sol ring, any', 5], ['Jace, the Mind Sculptor', 4], ['Jace, Vryn’s Prodigy', null], ['Opt', null], ['charizard', 0], ['Hold one: Star Trek Bundle', 6], ['Hold one: Magic, Star Trek, not sure which one', 6], ['Black Lotus', null], [', any', null], ['<img src=x onerror=alert(1)>', null]]) assert.equal(stockOf(line, list)?.qty ?? null, n, line);
  assert.equal(stockOf('Sol Ring', []), null);
});

test('the set or the version behind a name without a comma, as Shop asks for it: the item it describes, or "maybe" when a word is left over', () => {
  const i = (name, qty, more) => ({ id: name + qty, ...card, name, qty, ...more }), list = [i('Sample: blue dragon', 1, { set_name: 'Sample set', cond: 'NM', foil: 1 }), i('Sol Ring', 3), i('Sol Ring', 2, { set_name: 'Commander 2021' }), i('Ring', 7), i('Island', 9), i('Juzám Djinn', 1), i('!!!', 1)];
  for (const [line, qty, name] of [['Sample: blue dragon foil', 1, 'Sample: blue dragon'], ['Sample: blue dragon (Sample set)', 1, 'Sample: blue dragon'], ['2 sol ring commander masters LP', 3, 'Sol Ring'], ['Sol Ring Commander 2021, light play', 2, 'Sol Ring'], ['Sol Ring foil please', null, 'Sol Ring'], ['Sol Ring foil', null, 'Sol Ring'], ['Tropical Island', null, 'Island'], ['juzam djinn', 1, 'Juzám Djinn'], ['sol', 5, 'Sol Ring']]) assert.deepEqual(stockOf(line, list), { qty, name }, line);
  assert.equal(stockOf('Black Lotus foil', list), null); assert.equal(stockOf('???', list), null);
});

test('a short name with the set or the version behind it is the card we have; another version is "maybe", another card is not; a comma changes nothing', () => {
  const i = (name, qty, more) => ({ id: name + qty, ...card, name, qty, ...more }), list = [i('Sheoldred, the Apocalypse', 1, { set_name: 'Dominaria United', cond: 'NM', foil: 1 }), i('Sample: blue dragon', 1, { set_name: 'Sample set', cond: 'NM', foil: 1 }), i('Sol Ring', 4, { set_name: '', cond: 'NM' }), i('Jace Beleren', 2), i('Jace, Wielder of Mysteries', 3), i('Star Trek Bundle', 6, { kind: 'sealed', cond: '' })];
  const she = 'Sheoldred, the Apocalypse', says = { 'Sheoldred': [1, she], 'Sheoldred foil': [1, she], 'Sheoldred, foil': [1, she], 'Sheoldred (Dominaria United)': [1, she], '2x Sheoldred Dominaria, near mint': [1, she], 'blue dragon foil': [1, 'Sample: blue dragon'], 'Sol Ring, any version': [4, 'Sol Ring'], 'Sol Ring x2': [4, 'Sol Ring'], 'Star Trek Bundle, sealed': [6, 'Star Trek Bundle'],
    'Sheoldred non-foil': [null, she], 'Sheoldred DMU': [null, she], 'Sheoldred, borderless': [null, she], 'Sheoldred (March of the Machine)': [null, she], 'Sol Ring foil': [null, 'Sol Ring'], 'Sol Ring, foil': [null, 'Sol Ring'], 'Hold one: Magic, Sol Ring, Commander Masters, light play': [null, 'Sol Ring'], 'jace, light play': [5, 'jace'], 'Jace foil': [null, 'Jace Beleren'] };
  for (const [line, [qty, name]] of Object.entries(says)) assert.deepEqual(stockOf(line, list), { qty, name }, line);
  for (const line of ['Dominaria United foil', 'foil']) assert.equal(stockOf(line, list), null, line);
  assert.equal(nameIn('Sheoldred (March of the Machine)'), 'Sheoldred');
});

test('"Not in Shop items" only when it is true: a line whose first word is one of a name we have is "maybe", whatever stands behind it', () => {
  const i = (name, more) => ({ id: name, ...card, name, set_name: '', qty: 1, ...more }), she = 'Sheoldred, the Apocalypse', zard = 'Charizard ex', jace = 'Jace Beleren', blue = 'Sample: blue dragon', ur = 'The Ur-Dragon', luffy = 'Monkey.D.Luffy', list = [i(ur), i(she, { set_name: 'Dominaria United' }), i(zard, { game: 'pokemon' }), i(jace), i('Sol Talisman'), i('Sol Ring'), i(blue), i(luffy, { game: 'one-piece' }), i('A Tale for the Ages'), i('Near-Death Experience')];
  const says = { 'Sheoldred dmu': she, 'Sheoldred, dmu': she, 'Sheoldred Dmu': she, 'Sheoldred, NM or LP': she, 'Sheoldred, cheapest': she, 'Sheoldred cheapest': she, 'Sheoldred, English': she, 'Sheoldred, any condition ok': she, '2x sheoldred the best you have': she, 'charizard, sv3': zard, 'Charizard sv3': zard, 'Sol Ring, cheapest': 'Sol Ring',
    'Jace, the Mind Sculptor': jace, 'Jace the Mind Sculptor': jace, 'blue dragon, cheapest': blue, 'Sample: blue dragon, cheapest': blue, 'Blue Eyes White Dragon': blue,
    'Luffy op05': luffy, 'Luffy, English': luffy, 'op05 Luffy': luffy, 'one piece luffy op05': luffy, 'Ur-Dragon, cheapest': ur, 'apocalypse dmu': she, 'the sheoldred cheapest': she, 'x2 Sheoldred, cheapest': she, 'Foil Sheoldred cheapest': she, 'NM Sheoldred, English': she, '[DMU] Sheoldred cheapest': she, '(Sheoldred) dmu': she, 'Pokemon charizard sv3': zard,
    'the one ring': null, 'The One Ring, cheapest': null, 'a black lotus': null, 'near mint Black Lotus': null, 'Umbreon ex': null, 'Sample: fire lizard': null, 'Black Lotus': null, 'Black Lotus, cheapest': null, 'Queen of the Dragons, English': null, 'Hold one: Magic, Black Lotus, near mint': null, 'any condition ok': null, ', dmu': null };
  for (const [line, name] of Object.entries(says)) assert.deepEqual(stockOf(line, list), name && { qty: null, name }, line);
  assert.deepEqual(stockOf('a sheoldred', list), { qty: 1, name: she });
});

test('a name without its apostrophe, as phones write it, is the card we have; two that fit are looked for by a word that Find finds', () => {
  const i = (name) => ({ id: name, ...card, name, set_name: '', qty: 1 }), one = [i('Teferi\'s Protection'), i('Urza’s Saga')], two = [...one, i('Teferi\'s Ageless Insight')];
  for (const line of ['Teferis Protection', 'Teferi\'s Protection', 'teferi’s protection', 'Teferi']) assert.deepEqual(stockOf(line, one), { qty: 1, name: 'Teferi\'s Protection' }, line);
  assert.deepEqual(stockOf('Teferis Protection, cheapest', one), { qty: null, name: 'Teferi\'s Protection' }); assert.deepEqual(stockOf('urzas saga', one), { qty: 1, name: 'Urza’s Saga' });
  assert.deepEqual(stockOf('2x Teferis', two), { qty: 2, name: 'Teferis' });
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
  const inbox = code('inbox.js'); assert.match(inbox, /it = r\.until && itemOf\(/); assert.match(inbox, /lines\(r\.cards, !r\.done && /); for (const f of ['inbox.js', 'take.js']) assert.doesNotMatch(code(f), /innerHTML|insertAdjacentHTML|outerHTML/, f);
  for (const f of ['inbox.js', 'words.js', 'night.js', 'events.js', 'hours.js']) assert.doesNotMatch(code(f), /'person', 'people'| signed up(?: and|, no| on coming|'\s*\+)/, f + ' counts seats, not people');
});

test('a line that is not exactly one item: the name to look for, also through the address, which no server sees', () => {
  for (const [line, name] of [['2x Sol Ring, any', 'Sol Ring'], ['Sol Ring', 'Sol Ring'], ['4 Lightning Bolt', 'Lightning Bolt'], ['x2 Black Lotus', 'Black Lotus'], [LINE, 'Sol Ring'], ['Hold one: Star Trek Bundle', 'Star Trek Bundle'], ['Hold one: Magic, Star Trek, not sure which one', 'Star Trek'], ['100% Wool, foil', '100% Wool'], ['<img src=x onerror=alert(1)>', '<img src=x onerror=alert(1)>'], ['1 & 2 #3 + 4', '& 2 #3 + 4'], [', any', '']]) {
    assert.equal(nameIn(line), name, line); assert.equal(new URLSearchParams(('#' + new URLSearchParams({ find: nameIn(line) })).slice(1)).get('find'), name);
  }
  assert.equal(new URLSearchParams('find=100%').get('find'), '100%', 'a broken % is no error');
  assert.match(code('inbox.js'), /name = !it && listed && \(has\?\.name \?\? nameIn\(line\)\)/, 'no list of items: neither'); assert.match(code('inbox.js'), /'\/admin\/shop\/#' \+ new URLSearchParams/); assert.doesNotMatch(code('inbox.js'), /\?find=/);
});
