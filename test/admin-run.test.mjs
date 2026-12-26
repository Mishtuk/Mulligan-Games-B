// The managers' hours, their lists of items, wants and sales, and a pane as a step in the history, run against a small stand-in for the page: no browser, no layout.
import test from 'node:test';
import assert from 'node:assert/strict';
import store from '../src/data/store.json' with { type: 'json' };
import { doorsOn, toWeek } from '../public/js/hours.js';
import { askLine } from '../public/js/items.js';
import * as words from '../public/js/admin/words.js';
import { read } from './built.mjs';

class El {
  constructor(tag) { this.tag = tag; this.kids = []; this.attrs = {}; this.on = {}; this.found = {}; this.dataset = {}; this.elements = {}; this.classList = { toggle() {}, remove() {}, add() {} }; }
  append(...k) { this.kids.push(...k); } prepend(...k) { this.kids.unshift(...k); } replaceChildren(...k) { this.kids = k; } get childNodes() { return this.kids; }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
  get textContent() { return this.kids.map((k) => k.textContent ?? k).join(''); } set textContent(t) { this.kids = [t]; }
  get all() { return this.kids.flatMap((k) => (k instanceof El ? [k, ...k.all] : [])); } button(text) { return this.all.find((e) => e.tag === 'button' && e.textContent.startsWith(text)); }
  querySelector(s) { return (this.found[s] ??= new El(s)); } querySelectorAll() { return []; } addEventListener(n, f) { this.on[n] = f; } matches() { return !!this.modal; } closest(s) { return s.split(', ').includes(this.tag) ? this : null; } contains(e) { return e === this || this.all.includes(e); }
  show() { this.open = true; } showModal() { this.open = this.modal = true; } close(v = '') { this.open = this.modal = false; this.returnValue = v; this.onclose?.(); } reset() {} focus() { focus = this; } scrollIntoView() {} remove() {} after() {}
}
const T = words.plus(new Intl.DateTimeFormat('en-CA', { timeZone: store.timezone }).format(new Date()), 0), day = (n) => words.plus(T, n), page = new El('page'), sent = [], on = {}, wait = () => new Promise((r) => setTimeout(r, globalThis.late ? 40 : 5));
let wide = false, focus = null, asks = [], steps = [null], at = 0;
const panes = ['#night', '#day'].map((s) => page.querySelector(s)), made = (tag) => { const e = new El(tag); if (tag === 'dialog') asks.push(e); return e; };
page.querySelector('#hours-data').textContent = JSON.stringify({ hours: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ day: d, open: '14:00', close: '22:00' })), holiday: { from: day(1), until: day(3) }, listed: [] });
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), ResizeObserver: class { observe() {} }, addEventListener: (n, f, o) => (on[n] ??= []).push({ f, once: o?.once }), getComputedStyle: () => ({ getPropertyValue: () => (wide ? '1' : '0'), bottom: '0' }), location: { pathname: '/admin/events/', search: '', hash: '' }, innerHeight: 600, scrollY: 0,
  document: { documentElement: Object.assign(new El('html'), { scrollHeight: 0 }), forms: [], createElement: made, getElementById: (id) => page.all.find((e) => e.attrs.id === id) ?? page.querySelector('#days').all.find((e) => e.attrs.id === id), querySelectorAll: () => [],
    querySelector: (s) => (s === '.pane[open]' ? panes.find((p) => p.open) : s === '.ask[open]' ? asks.find((a) => a.open) : page.querySelector(s)) },
  history: { get state() { return steps[at]; }, pushState(s) { steps = [...steps.slice(0, ++at), s]; }, replaceState(s) { steps[at] = s; }, back() { setTimeout(() => { at--; for (const l of [...on.popstate]) { if (l.once) on.popstate.splice(on.popstate.indexOf(l), 1); l.f(); } }); } },
  fetch: async (url, { method, body }) => { if (method === 'GET') { await gate; return Response.json({ rows: { events, days, ...lists }[url.split('/').pop()] ?? [], email: 'x', counts: {} }); } gate = lock; sent.push([method, url.replace('/admin/api/', ''), JSON.parse(body)]); return Response.json({ row: { id: 'd' + sent.length, ...[...days, ...events, ...(lists.items ?? []), ...(lists.sales ?? [])].find((d) => url.endsWith('/' + d.id)), ...JSON.parse(body) } }); } });
if (globalThis.late) { globalThis.CSS = { supports: () => true }; document.documentElement.style = {}; document.startViewTransition = (f) => { const later = (ms, g) => new Promise((r) => setTimeout(() => r(g?.()), ms)); return { types: new Set(), ready: Promise.resolve(), finished: later(3), updateCallbackDone: later(2, f) }; }; } // late.test.mjs: the page changes a moment after the press, as in Chrome
let days = [], events = [], hours, lists = {}, lock, gate; // lock: what every list waits for once something is saved
const { openPane, closePane } = await import('../public/js/admin/ui.js'), { hoursPane } = await import('../public/js/admin/hours.js');
const form = panes[1].querySelector('form'), list = page.querySelector('#days'), start = (rows = [], nights = []) => { days = rows; events = nights; sent.length = 0; hours = hoursPane({ days: () => days, events: () => events, night() {}, refresh: async () => { await gate; days = lists.days ?? days; hours.draw(); } }); hours.draw(); };
form.elements = Object.fromEntries(['date', 'open', 'close', 'hidden', 'doors'].map((k) => [k, { value: '', focus() {} }]));

test('over Christmas seven dates wait for an answer; a date with hours of its own and a day that has passed do not', () => {
  const week = toWeek(store.hours), christmas = { from: '2026-12-24', until: '2027-01-01' }, open = (today, days = []) => words.unsureDates(today, christmas, (date) => doorsOn(week, { date, day: words.dayOf(date) }, [], christmas, -1, days));
  assert.deepEqual(open('2026-12-23'), ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-30', '2026-12-31', '2027-01-01'], 'Monday and Tuesday are closed anyway');
  assert.equal(open('2026-12-23', [{ date: '2026-12-24', open: '14:00', close: '22:00' }]).length, 6); assert.equal(open('2026-12-31').length, 2); assert.deepEqual(open('2027-01-02'), []); assert.deepEqual(words.unsureDates('2026-12-23', null), []);
});

test('the form for a date: nothing is chosen in advance, a choice is asked for, and the button says what it does', () => {
  const f = (...a) => { const { button, wrong, hidden } = words.dayForm(...a); return [button, wrong, hidden]; }, D = '2026-12-24';
  assert.deepEqual(f(D, '', true, false), ['Save', 'Choose one', 0]); assert.deepEqual(f('', 'closed', false, false), ['Save', '', 0]);
  assert.deepEqual(f(D, 'closed', true, false), ['Close Thursday, Dec 24', '', 0]); assert.deepEqual(f(D, 'other', true, false), ['Change Thursday, Dec 24', '', 0]); assert.deepEqual(f(D, 'usual', true, false), ['Confirm Thursday, Dec 24', '', 0]);
  assert.deepEqual(f('2027-02-20', 'usual', false, true), ['Use usual hours', '', 1], 'any other date: its own hours go'); assert.equal(words.dayForm('2027-02-20', 'usual', false, false).wrong, 'Feb 20 has its usual hours already');
  const radios = [...read('src/pages/admin/events/index.astro').matchAll(/<input type="radio" name="doors"[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(radios.map((r) => r.match(/value="(\w+)"/)[1]), ['usual', 'other', 'closed']); assert.doesNotMatch(radios.join(), /checked/);
});

test('each date nobody confirmed is a row with three choices; usual hours take one tap, are said once, and go back both ways', async () => {
  start(); const rows = () => list.all.filter((e) => e.attrs.class === 'date-hours').map((e) => e.textContent), one = words.sayDay(day(1));
  assert.equal(rows().length, 3); assert.equal(rows()[0], one + 'Usual hours 2pm to 10pmOther hoursClosed');
  list.button('Usual hours').onclick({ currentTarget: list.button('Usual hours') }); await wait();
  assert.deepEqual(sent, [['POST', 'days', { date: day(1), open: '14:00', close: '22:00', hidden: 0 }]]); assert.equal(rows().length, 3, 'the row stays where it is');
  assert.equal(rows()[0], one + 'Open 2pm to 10pm, confirmed.Saved. The website shows it.UndoChangePut back to not confirmed'); assert.equal(focus.textContent, one);
  list.button('Undo').onclick({ currentTarget: list.button('Undo') }); await wait(); assert.deepEqual(sent[1], ['PATCH', 'days/d1', { hidden: 1 }]); assert.match(rows()[0], /^.*Usual hours 2pm to 10pmOther hoursClosedPut back\.$/);
  list.button('Usual hours').onclick({ currentTarget: list.button('Usual hours') }); await wait(); assert.deepEqual(sent[2].slice(0, 2), ['PATCH', 'days/d1'], 'one row for a date, also after it was taken back');
  list.button('Put back').onclick({ currentTarget: list.button('Put back') }); await wait(); assert.match(rows()[0], /Closed.*not confirmed, so the website says Check first\.Undo$/);
  start([{ id: 'x', date: day(9), open: null, close: null, hidden: 0 }]); assert.match(rows()[3], /Closed\. Usually 2pm to 10pm\.ChangeUse usual hours$/);
});

test('usual hours never cancel a night in one tap: the form names it first', async () => {
  start([], [{ id: 'e', date: day(1), time: '11:00', title: 'Early cup', seated: 0, waiting: 0 }]); list.button('Usual hours').onclick({ currentTarget: list.button('Usual hours') }); await wait();
  assert.deepEqual(sent, []); assert.ok(panes[1].open); assert.equal(form.elements.doors.value, 'usual'); assert.match(page.querySelector('#outside').textContent + panes[1].querySelector('#outside').textContent, /as Cancelled.*Early cup/); await closePane(true); await wait();
});

test('two managers: a date somebody else has answered meanwhile is not saved over, in the row, in the form and by Undo; a second save in the form is meant', async () => {
  const theirs = { id: 'x', date: day(1), open: null, close: null, hidden: 0 }, row = () => list.all.find((e) => e.attrs.class === 'date-hours').textContent, press = async (text) => { list.button(text).onclick({ currentTarget: list.button(text) }); await wait(); }, said = form.querySelector('.said');
  start(); lists = { days: [theirs] }; await press('Usual hours'); assert.deepEqual(sent, []); assert.match(row(), /^\w+, \w+ \d+Closed\. Usually 2pm to 10pm\.Not saved: somebody else has just changed this date\.Change/);
  lists = {}; start(); await press('Usual hours'); lists = { days: [{ ...theirs, id: 'd1' }] }; await press('Undo'); assert.equal(sent.length, 1); assert.match(row(), /Closed\. Usually.*Not saved: somebody else/);
  lists = {}; start(); await press('Other hours'); lists = { days: [theirs] }; const save = async () => { await form.onsubmit({ preventDefault() {}, submitter: new El('button') }); await wait(); };
  await save(); assert.deepEqual(sent, []); assert.ok(panes[1].open); assert.equal(said.textContent, 'Not savedSomebody else has just changed this date. Now it is closed. Save again to change it.');
  await save(); assert.deepEqual(sent, [['PATCH', 'days/x', { open: '14:00', close: '22:00' }]]); assert.ok(!panes[1].open);
  lists = {}; start(); lists = { days: [{ ...theirs, open: '14:00', close: '22:00' }] }; await press('Usual hours'); assert.match(row(), /confirmed\.Saved\./, 'the same answer twice is no quarrel'); lists = {};
});

test('a half-typed date comes back with the choice that was made, not with the hours from before it', async (t) => {
  t.after(() => { delete globalThis.sessionStorage; }); globalThis.sessionStorage = { getItem(k) { return this[k] ?? null; }, setItem(k, v) { this[k] = v; }, removeItem(k) { delete this[k]; } };
  start(); const f = form.elements, choose = (value) => { f.doors.value = value; form.oninput({ target: { name: 'doors', value } }); }, kept = () => JSON.parse(sessionStorage['draft /admin/events/']), back = async () => { const was = kept(); await closePane(true); await wait(); for (const el of Object.values(f)) el.value = ''; await hours.edit('', { kept: was }); const got = [f.doors.value, f.open.value, panes[1].querySelector('[type="submit"]').textContent || form.querySelector('[type="submit"]').textContent]; await closePane(true); await wait(); return got; };
  form.querySelector('input').value = ''; list.button('Other hours').onclick(); await wait(); choose('closed'); assert.deepEqual(kept().values, { date: day(1), open: '', close: '', hidden: 0, doors: 'closed' }); assert.deepEqual(await back(), ['closed', '', 'Close ' + words.sayDay(day(1))]);
  list.button('Closed').onclick(); await wait(); choose('other'); assert.deepEqual(await back(), ['other', '14:00', 'Change ' + words.sayDay(day(1))]);
});

test('the second tap of two never lands on what came up under it; the same button, another place and the keyboard are left alone', async () => {
  const [{ f: click }] = on.click, save = new El('button'), under = new El('button'); let top = save; document.elementFromPoint = () => top;
  const tap = (target, x = 10, detail = 1) => { let stopped = false; click({ target, clientX: x, clientY: 10, detail, preventDefault() { stopped = true; }, stopPropagation() {} }); return stopped; };
  assert.equal(tap(save), false); assert.equal(tap(save), false, 'the button is still there: + twice is two'); top = under; assert.equal(tap(under), true); assert.equal(tap(under), true, 'nor a third');
  assert.equal(tap(under, 10, 0), false, 'Enter has no place'); assert.equal(tap(under, 90), false, 'another place is another tap'); assert.equal(tap(under, 90), false);
});

test('on a phone an open night is a step in the history: Back closes it, and asks when something is typed', async () => {
  const [night] = panes, typed = night.querySelector('form'), back = async () => { history.back(); await wait(); }; steps = [null]; at = 0; asks = [];
  await openPane(night, 'x'); assert.deepEqual([at, night.open], [1, true]); await back(); assert.deepEqual([at, night.open], [0, false]);
  await openPane(night, 'x'); await openPane(panes[1], 'x'); assert.deepEqual([at, night.open, panes[1].open], [1, false, true], 'the next pane takes over the step'); await closePane(); assert.deepEqual([at, panes[1].open], [0, false], 'closed on the page: the step goes too');
  await openPane(night, 'x'); typed.dirty = true; await back(); assert.deepEqual([at, night.open, asks.length], [1, true, 1]); await back(); assert.deepEqual([at, night.open, asks[0].open], [1, true, false], 'a second Back is "Keep typing"');
  await back(); asks[1].button('Throw it away').onclick(); await wait(); assert.deepEqual([at, night.open], [0, false], 'thrown away');
  wide = true; await openPane(night, 'x'); assert.equal(at, 0, 'beside the list it covers nothing'); await closePane(); wide = false;
});

test('Today counts the dates and leads to the first; on Events a day heading leads to its row and the big button follows the list', async () => {
  days = []; events = [{ id: 'e', date: day(2), time: '17:00', title: 'Draft', seats: null, fee_cents: null, signup_url: '', seated: 0, waiting: 0 }]; const need = page.querySelector('#need'), add = page.querySelector('#add'), coming = page.querySelector('#coming');
  await import('../public/js/admin/today.js'); await wait(); assert.equal(need.querySelector('b').textContent + ' ' + need.querySelector('span').textContent, '3 dates need hours'); assert.deepEqual([need.hidden, need.href], [false, '/admin/events/?hours=' + day(1)]);
  days = [1, 2, 3].map((n) => ({ id: 'c' + n, date: day(n), open: '14:00', close: '22:00', hidden: 0 })); await import('../public/js/admin/today.js?again'); await wait(); assert.equal(need.hidden, true);
  days = []; await import('../public/js/admin/events.js'); await wait(); assert.equal(coming.button(words.sayDay(day(2))).textContent, words.sayDay(day(2)) + '. Hours not confirmed');
  coming.button(words.sayDay(day(2))).onclick(); await wait(); assert.equal(focus.attrs.id, 'day-' + day(2)); assert.equal(add.textContent, 'Change a date'); add.onclick(); await wait(); assert.ok(panes[1].open); await closePane();
  wide = true; coming.button(words.sayDay(day(2))).onclick(); await wait(); assert.equal(add.textContent, 'Add an event', 'beside each other the lists have links of their own'); wide = false;
});

test('Shop items: "Sold out" is only said of an item at 0; every other row offers "Mark sold out", and "Back in stock" leads to the count', async () => {
  const card = (id, qty) => ({ id, kind: 'single', game: 'magic', name: 'Card ' + id, set_name: '', cond: 'NM', foil: 0, price_cents: 100, qty, release_id: '', hidden: 0 }), f = page.querySelector('#form form'), radio = (value) => ({ type: 'radio', value, checked: false });
  lists = { items: [card('a', 3), card('b', 0), { ...card('c', 0), price_cents: null }, { ...card('d', 1), price_cents: null, name: 'Teferi\'s Protection' }] }; sent.length = 0; page.querySelector('#find').value = ''; page.querySelector('#only').value = 'all';
  f.elements = Object.fromEntries(['kind', 'game', 'name', 'set_name', 'price_cents', 'qty', 'release_id', 'foil'].map((k) => [k, { value: '', focus() { focus = this; } }])); f.elements.foil.type = 'checkbox';
  f.elements.cond = Object.defineProperty([radio('NM'), radio('')], 'value', { get() { return this.find((r) => r.checked)?.value ?? ''; }, set(v) { for (const r of this) if (v) r.checked = r.value === v; } }); // as Chrome has it: '' changes nothing
  await import('../public/js/admin/shop.js'); await wait(); const row = (i) => page.querySelector('#list').all.filter((e) => e.attrs.class === 'item')[i];
  assert.match(row(0).textContent, /Mark sold out$/); assert.doesNotMatch(row(0).textContent, /Sold out/); assert.match(row(1).textContent, /Sold out.*Back in stock$/);
  row(1).button('Back in stock').onclick(); assert.equal(focus.attrs['aria-label'], 'Quantity of Card b'); assert.deepEqual(sent, []);
  assert.doesNotMatch(row(2).textContent, /website says/, 'a single at 0 is not on the website'); assert.match(row(3).textContent, /The website says: ask at the counter/);
  const { onclick } = row(0).button('Mark sold out'); onclick(); await Promise.resolve(); onclick(); await wait(); assert.deepEqual(sent, [['PATCH', 'items/a', { qty: 0 }]], 'pressed twice, saved once'); assert.match(row(0).textContent, /Sold out.*Back in stockSold out\. It is off the website\.Undo/);
  const find = page.querySelector('#find'), found = (typed) => { find.value = typed; find.oninput(); return page.querySelector('#many').textContent; }; for (const typed of ['teferis', 'Teferi\'s', 'teferi’s protection']) assert.equal(found(typed), '1 of 4 items', typed);
  assert.equal(found('teferix'), '0 of 4 items'); found('');
});

test('a single saved without a condition is asked for one, also after Sealed and back; None is an answer, and it stays for the next card', async () => {
  const f = page.querySelector('#form form'), { cond, name, kind } = f.elements, save = async () => { sent.length = 0; await f.onsubmit({ preventDefault() {}, submitter: page.querySelector('#again') }); await wait(); }, said = () => f.querySelector('[data-f="cond"]').querySelector('small').textContent;
  page.querySelector('#add').onclick(); await wait(); assert.equal(focus, name, 'the cursor starts in Name'); for (const r of cond) r.checked = false; name.value = 'Card one'; await save(); assert.deepEqual(sent, []); assert.equal(said(), 'Choose one, or None');
  cond[0].checked = true; kind.value = 'sealed'; f.oninput({ target: kind }); kind.value = 'single'; f.oninput({ target: kind }); await save(); assert.deepEqual(sent, [], 'a condition from before is gone');
  cond[1].checked = true; await save(); assert.equal(sent[0][1], 'items'); assert.equal(sent[0][2].cond, ''); assert.equal(sent[0][2].name, 'Card one'); assert.ok(cond[1].checked); assert.ok(!cond[0].checked);
  const last = page.querySelector('#last'), hint = f.found['[data-f="name"] small'] = f.querySelector('[data-f="name"]').querySelector('small'); Object.assign(name, { name: 'name', value: 'W'.repeat(100) }); f.elements.qty.value = '4'; f.oninput({ target: name }); assert.equal(hint.textContent, '100 of 100 characters'); await save();
  assert.ok(hint.hidden, 'no count of the last name'); assert.equal(last.textContent, '2 added. Last: 4 × ' + 'W'.repeat(100) + ', no price.'); assert.match(read('src/styles/admin.css'), /\.one-line \{ display: flex; white-space: pre; \}[^\n]*\.one-line b \+ span \{ [^}]*overflow: hidden; text-overflow: ellipsis; \}/, 'one line, however long the name'); await closePane(true); await wait();
});

test('a want list says at once what is in Shop items, before anything is put aside; the date form comes into view whole', async () => {
  const want = (id, until) => ({ id, name: 'Ann', email: 'ann@example.com', game: 'magic', cards: '2x sol ring, any\nBlack Lotus\nSol Ring foil', until, done: 0, created: '2026-12-01 10:00:00' }), item = (name, qty) => ({ id: name, kind: 'single', game: 'magic', name, set_name: '', cond: 'NM', foil: 0, price_cents: null, qty, hidden: 0 }), until = page.querySelector('#until'), seen = [];
  lists = { items: [item('Sol Ring', 2)], requests: [want(1, null), want(2, day(3))] }; until.form = { scrollIntoView: (o) => seen.push(o.block) }; await import('../public/js/admin/inbox.js'); await wait();
  const fresh = page.querySelector('#new'), aside = page.querySelector('#aside .lines'); assert.match(fresh.textContent, /anyIn Shop items: 2Black LotusNot in Shop itemsSol Ring foilMaybe in Shop items: Sol RingPut aside until\.\.\./); assert.doesNotMatch(fresh.textContent, /Take one off|The website/);
  assert.match(aside.textContent, /anyThe website may still list this\. Find it in Shop itemsBlack LotusNot in Shop itemsSol Ring foilMaybe in Shop items: Sol RingPut aside until /, 'maybe another card: its name stays in sight');
  assert.deepEqual(fresh.all.filter((e) => e.tag === 'a' && /Shop/.test(e.textContent)).map((e) => e.attrs.href), ['/admin/shop/#find=Sol+Ring', '/admin/shop/#find=Black+Lotus', '/admin/shop/#find=Sol+Ring']);
  fresh.button('Put aside until').onclick(); await wait(); assert.deepEqual(seen, ['nearest']); assert.equal(focus, until);
});

test('put aside and none is left: a single is no longer on the website, anything else is sold out there, and nobody is sent to take it off', async () => {
  const item = (name, qty) => ({ id: name, kind: 'single', game: 'magic', name, set_name: '', cond: 'NM', foil: 0, price_cents: null, qty, hidden: 0 });
  lists = { items: [item('Sol Ring', 0), item('Opt', 1), { ...item('Star Trek Bundle', 0), kind: 'sealed', cond: '' }], requests: [{ id: 1, name: 'Ann', email: 'ann@example.com', game: 'magic', cards: 'Sol Ring\nOpt\nHold one: Star Trek Bundle', until: day(3), done: 0, created: '2026-12-01 10:00:00' }] }; await import('../public/js/admin/inbox.js?gone'); await wait();
  assert.match(page.querySelector('#aside .lines').textContent, /Sol RingNo longer on the website\. In Shop items: 0OptThe website may still list this\. Find it in Shop itemsHold one: Star Trek BundleSold out on the website\. In Shop items: 0/);
});

test('pressed again and again until the page has changed: one card, one off the stock, one tick', async () => {
  const f = page.querySelector('#form form'), again = async (press, on = () => true) => { sent.length = 0; for (let i = 0; i < 30; i++) { if (on()) press(); await new Promise((r) => setTimeout(r)); } await wait(); return sent.map(([m, url, body]) => [m, url, m === 'POST' ? body.name : body.qty ?? body.done]); };
  const button = (root, text) => { const btn = root().button(text); assert.ok(btn, text); return again(() => btn.onclick({ currentTarget: btn }), () => root().all.includes(btn)); };
  lists = { items: [] }; page.querySelector('#add').onclick(); await wait(); f.elements.kind.value = 'single'; f.elements.cond[0].checked = true; f.elements.name.value = 'Opt'; const last = page.querySelector('#last'), before = last.textContent;
  assert.deepEqual(await again(() => f.onsubmit({ preventDefault() {}, submitter: page.querySelector('#again') }), () => last.textContent === before), [['POST', 'items', 'Opt']]); await closePane(true); await wait();
  const want = (id, until) => ({ id, name: 'Ann', email: 'ann@example.com', game: 'magic', cards: askLine(ring), until, done: 0, created: '2026-12-01 10:00:00' }), ring = { id: 'i', kind: 'single', game: 'magic', name: 'Sol Ring', set_name: '', cond: 'NM', foil: 0, price_cents: null, qty: 5, hidden: 0 };
  lists = { items: [ring], requests: [want(1, null), want(2, day(3))] }; await import('../public/js/admin/inbox.js?again'); await wait();
  assert.deepEqual(await button(() => page.querySelector('#aside .lines'), 'Take one off'), [['PATCH', 'items/i', 4]]); assert.deepEqual(await button(() => page.querySelector('#new'), 'Mark done'), [['PATCH', 'inbox/requests/1', 1]]);
});

test('a start outside the hours of its weekday is asked about while it is typed, and saves all the same; a date with its own hours has only the warning it had', async (t) => {
  const f = page.querySelector('#form form'), was = f.elements, past = page.querySelector('#past'), v = f.elements = Object.fromEntries(['title', 'day', 'date', 'time', 'game', 'fee_cents', 'seats', 'notes', 'signup_url'].map((k) => [k, { value: '', focus() {} }])); t.after(() => { f.elements = was; days = []; });
  const type = (more) => { for (const [k, x] of Object.entries(more)) v[k].value = x; f.oninput({ target: v.time }); return past.hidden ? '' : past.textContent; }, name = (d) => words.sayDay(d).split(',')[0] + 's'; lists = {}; events = []; days = [{ id: 'own', date: day(9), open: '16:00', close: '20:00', hidden: 0 }];
  await import('../public/js/admin/events.js?time'); await wait(); page.querySelector('#add-weekly').onclick(); await wait(); assert.equal(past.textContent, '', 'nothing before a time is typed');
  assert.equal(type({ day: '6', time: '19:00' }), ''); assert.equal(type({ time: '14:00' }), ''); assert.equal(type({ time: '22:00' }), 'The shop closes at 10pm on Saturdays. Is 10pm right?'); assert.equal(type({ title: 'League', time: '07:00' }), 'The shop opens at 2pm on Saturdays. Is 7am right?');
  sent.length = 0; await f.onsubmit({ preventDefault() {}, submitter: new El('button') }); await wait(); assert.deepEqual([sent[0][1], sent[0][2].time], ['weekly', '07:00'], 'a notice, not a lock');
  page.querySelector('.desk').dataset.list = 'coming'; page.querySelector('#add').onclick(); await wait(); assert.equal(type({ date: day(10), time: '07:00' }), 'The shop opens at 2pm on ' + name(day(10)) + '. Is 7am right?'); assert.equal(type({ time: '17:00' }), '');
  assert.equal(type({ date: day(9), time: '07:00' }), 'Open 4pm to 8pm on ' + words.md(day(9)) + ', so the website will show this night as Cancelled.'); assert.equal(type({ time: '17:00' }), '');
  const at = page.querySelector('#hours-data'), kept = at.textContent; at.textContent = JSON.stringify({ hours: store.hours, listed: [] }); const { oddTime } = await import('../public/js/admin/hours.js?closed'); at.textContent = kept;
  assert.equal(oddTime(1, '23:00', []), 'Mondays are closed. The website will say open from 11pm for this night.'); assert.equal(oddTime(1, '23:00', [{ time: '17:00', title: 'Draft' }]), 'Mondays are closed. The website will say open from 5pm for Draft.');
  assert.equal(oddTime(1, '23:00', [], true), 'Mondays are closed. Is 11pm right?', 'not confirmed: the website says Check first'); assert.equal(oddTime(5, '23:30', []), '');
});

test('two sales at once: only the one the website shows is running, the other waits with its day or the word that it is never shown; the form names the one a new sale hides', async (t) => {
  const f = page.querySelector('#form form'), was = f.elements, v = f.elements = Object.fromEntries(['title', 'details', 'starts_on', 'ends_on'].map((k) => [k, { value: '', focus() {} }])), state = page.querySelector('#state'), clash = page.querySelector('#clash'); t.after(() => { f.elements = was; });
  const sale = (id, from, to, hidden = 0) => ({ id, title: 'Sale ' + id, details: '', starts_on: day(from), ends_on: day(to), hidden }), one = ' The website shows one sale at a time: the one that ends first.', type = (from, to) => { v.title.value = 'New'; v.starts_on.value = day(from); v.ends_on.value = day(to); f.oninput({ target: v.title }); return [state.textContent, clash.hidden ? '' : clash.textContent]; };
  const parts = () => page.querySelector('#list').all.filter((e) => e.tag === 'section').map((e) => e.kids[0].textContent + ': ' + e.all.filter((x) => /^sale( |$)/.test(x.attrs.class) || /website (?:until|will)/.test(x.kids[0])).map((x) => (x.attrs.class === 'sub' ? x.textContent : x.all[0].textContent)).join('|'));
  lists = { sales: [sale('long', -1, 9), sale('short', 0, 3), sale('tie', 0, 3), sale('off', 0, 1, 1), sale('next', 2, 6), sale('later', 12, 14)] }; await import('../public/js/admin/sales.js?two'); await wait();
  assert.deepEqual(parts(), ['Running now: Sale short', 'Waiting: Sale long|Not on the website until ' + words.md(day(7)) + '.' + one + '|Sale tie|The website will not show it, because another sale is there until ' + words.md(day(3)) + '.', 'Coming: Sale next|Not on the website until ' + words.md(day(4)) + '.' + one + '|Sale later', 'Off the website: Sale off']);
  page.querySelector('#add').onclick(); await wait(); assert.equal(clash.textContent, '');
  assert.deepEqual(type(0, 1), ['Running now: the website shows it as soon as you save.', 'While this sale runs, the website does not show Sale long, Sale short and Sale tie.']);
  assert.deepEqual(type(0, 8), ['', 'Not on the website until ' + words.md(day(7)) + '.' + one + ' While this sale runs, the website does not show Sale long.']);
  assert.deepEqual(type(16, 17), ['Coming: the website shows it from ' + words.md(day(16)) + '.', '']);
  assert.deepEqual(type(10, 16), ['Coming: the website shows it from ' + words.md(day(10)) + '.', 'The website shows Sale later (' + words.span(day(12), day(14)) + ') instead.'], 'days in the middle that another sale takes');
  assert.equal(page.querySelector('#list').textContent.match(/instead/g), null);
});

test('a sale that is off the website has a part of its own, whatever its dates; one that is over stays under Ended', async () => {
  const sale = (id, from, to, hidden) => ({ id, title: 'Sale ' + id, details: '', starts_on: day(from), ends_on: day(to), hidden }), parts = () => page.querySelector('#list').all.filter((e) => e.tag === 'section').map((e) => e.kids[0].textContent + ': ' + e.all.filter((x) => /^sale( |$)/.test(x.attrs.class)).map((x) => x.attrs.class + ' ' + x.all[0].textContent).join());
  lists = { sales: [sale('a', -1, 1, 1), sale('b', 0, 2, 0), sale('c', 2, 3, 1), sale('d', -3, -1, 1)] }; await import('../public/js/admin/sales.js'); await wait();
  assert.deepEqual(parts(), ['Running now: sale Sale b', 'Coming: ', 'Off the website: sale quiet Sale a,sale quiet Sale c', 'Ended: sale quiet Sale d']);
  lists = { sales: [sale('b', 0, 2, 0)] }; await import('../public/js/admin/sales.js?again'); await wait(); assert.deepEqual(parts(), ['Running now: sale Sale b', 'Coming: ']);
});

test('a second tap while the list loads again after a save does nothing: a sale and a night stay off, a date can still be undone, nobody is added twice', async () => {
  const [night] = panes, box = night.querySelector('.body'), slow = async (press) => { let free; sent.length = 0; lock = new Promise((done) => { free = done; }); press(); await wait(); press(); await wait(); lock = gate = null; free(); await wait(); return sent; }, twice = (root, text) => { const btn = root.button(text); return slow(() => btn.onclick({ currentTarget: btn })); };
  lists = { sales: [{ id: 's', title: 'Sale', details: '', starts_on: day(-1), ends_on: day(2), hidden: 0 }] }; await import('../public/js/admin/sales.js?twice'); await wait(); assert.deepEqual(await twice(page.querySelector('#list'), 'Take off the website'), [['PATCH', 'sales/s', { hidden: 1 }]]);
  lists = {}; start(); assert.equal((await twice(list, 'Usual hours')).length, 1); list.button('Undo').onclick({ currentTarget: list.button('Undo') }); await wait(); assert.deepEqual(sent[1], ['PATCH', 'days/d1', { hidden: 1 }], 'Undo has something to take back');
  days = []; events = [{ id: 'n', date: day(5), time: '17:00', title: 'Draft', game: 'magic', seats: null, fee_cents: null, signup_url: '', seated: 0, waiting: 0, cancelled: 0, hidden: 0 }]; const walkin = page.querySelector('#walkin'); walkin.elements = Object.fromEntries(['event_id', 'name', 'people'].map((k) => [k, { value: '', focus() {} }]));
  await import('../public/js/admin/events.js?twice'); await wait(); page.querySelector('#coming').button('5pm').onclick(); await wait(); assert.deepEqual(await twice(box, 'Take off the website'), [['PATCH', 'events/n', { hidden: 1 }]]);
  box.button('Add a person').onclick(); await wait(); walkin.elements.name.value = 'Ann'; let free; lock = new Promise((done) => { free = done; }); walkin.onsubmit({ preventDefault() {}, submitter: new El('button') }); await wait(); assert.equal(sent.at(-1)[1], 'inbox/signups'); assert.equal(walkin.inert, true, 'the form takes no second tap'); lock = gate = null; free(); await wait(); await closePane(true);
});
