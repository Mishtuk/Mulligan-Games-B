// The week as a visitor meets it: one picture a night, one plain line a kind, your own seats counted, and a first frame that is true and keeps its size.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import eventsData from '../src/data/events.json' with { type: 'json' };
import store from '../src/data/store.json' with { type: 'json' };
import { gameId } from '../src/lib/events.js';
import { SUITS, inkFor, scene, suitsOf } from '../public/js/art.js';
import { suitIds } from '../public/js/calendar.js';
import * as N from '../public/js/nights.js';
import { dayLine } from '../public/js/week.js';
import { toWeek } from '../src/lib/hours.js';
import { joined } from '../tools/art.mjs';
import { needsBuild, walk } from './built.mjs';

const root = path.resolve(import.meta.dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const ev = (title, more) => ({ id: title, date: '2027-01-13', time: '19:00', game: 'magic', title, fee_cents: null, seats: null, seats_left: null, signup_url: '', cancelled: 0, ...more });
const tz = store.timezone, hours = toWeek(store.hours), now = new Date('2027-01-13T17:00:00Z'), built = Object.fromEntries(Object.entries({ weekly: eventsData.weekly, oneoffs: eventsData.oneoffs }).map(([k, v]) => [k, v.map((e) => ({ ...e, game: gameId(e.game) }))]));
// What everybody reads: without the lines for scripts off and for a spam check that did not load.
const shown = (file) => read(file).replace(/<(script|template)[\s\S]*?<\/\1>/g, '').replace(/<(\w+)[^>]*class="[^"]*(?:no-js|shut-out)[^"]*"[\s\S]*?<\/\1>|<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('one drawing a night: the rarest kind, plain Commander only alone, cEDH and championships first', () => {
  const edh = ev('EDH Open Play'), draft = ev('Draft', { fee_cents: 2000 }), learn = ev('Magic Academy: Learn to Play');
  assert.deepEqual(scene([edh]), [['s-crown']]); assert.deepEqual(scene([edh, learn]), [['s-book']]); assert.deepEqual(scene([edh, learn, draft]), [['s-pack']]);
  assert.deepEqual(suitsOf([edh, learn, draft]), ['pack', 'book', 'crown'], 'the small signs still name them all');
  assert.deepEqual(scene([draft, ev('cEDH Night')]), [['s-crown']]); assert.deepEqual(scene([draft, ev('Monthly cEDH Championship')]), [['s-crown-champ']]);
  assert.deepEqual(scene([draft, ev('Not-So-Pauper Championship')]), [['s-coin-champ']]);
  assert.deepEqual(scene([edh, { ...draft, cancelled: 1 }]), [['s-crown']], 'a cancelled night is not drawn'); assert.deepEqual(scene([]), [['s-open']]);
  assert.deepEqual([0, 1, 2].map((n) => scene([draft], n)[0][0]), ['s-pack', 's-pack-b', 's-pack'], 'the second pack night of a week has the other drawing');
});

test('every drawing a card can ask for is in art.svg, and no two nights in a row of the usual week look alike', () => {
  const svg = read('public/img/art.svg'), week = N.sevenDays(N.builtIn(built, tz, now), hours, tz, now), seen = {}, ids = [];
  for (const d of week) { if (d.shut) { ids.push('s-closed'); continue; } const lead = suitsOf(d.events)[0]; seen[lead] = (seen[lead] ?? -1) + 1; ids.push(scene(d.events, seen[lead])[0][0]); }
  const open = ids.filter((id) => id !== 's-closed'); assert.equal(new Set(open).size, open.length, ids.join());
  for (const id of [...ids, 's-crown-b', 's-crown-champ', 's-coin-champ', 's-pack-b', 's-open']) assert.ok(svg.includes('id="' + id + '"'), id);
});

test('art.svg is what design/art holds', () => assert.equal(read('public/img/art.svg'), joined(), 'run node tools/art.mjs'));

test('art.svg holds only drawings somebody asks for', () => {
  const files = ['public/js', 'src'].flatMap((d) => walk(path.join(root, d))).filter((f) => /\.(?:js|astro)$/.test(f)).map((f) => fs.readFileSync(f, 'utf8').replace(/(^|\s)\/\/ .*$/gm, '')).join('\n'), used = new Set([...files.matchAll(/(?<=#|')(?:back|[iosgw]-[a-z\d-]+)\b/g)].map((m) => m[0])), all = [...read('public/img/art.svg').matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
  // Names put together at run time: icon(), scene() and fit() for every suit (fit: one large object on a busy day, the lamp when nothing is on), and how worn a card is on Sell.
  for (const s of Object.keys(SUITS)) for (const k of ['i-', 's-', 'o-']) used.add(k + s);
  for (const id of ['i-cal', 's-crown-b', 's-pack-b', 's-crown-champ', 's-coin-champ', 'o-lamp', ...['nm', 'lp', 'mp', 'hp', 'dmg'].map((w) => 'w-' + w)]) used.add(id);
  assert.deepEqual(all.filter((id) => !used.has(id)), [], 'nobody asks for these'); assert.deepEqual([...used].filter((id) => !/-$/.test(id) && !all.includes(id)), [], 'these are missing');
});

test('one plain line for each kind of night, Magic lines only on Magic nights', () => {
  const line = (title, game = 'magic') => N.kindLine({ game, title }).join('');
  for (const [title, start] of [['Commander Open Play', 'Four people'], ['EDH Open Play', 'Four people'], ['Draft FNM', 'No deck needed'], ['Pauper Night', 'Bring a deck of common'], ['Standard Showdown', 'Bring a deck made only of newer'], ['Pre-Modern Weekly', 'Bring a deck of Magic cards that first'], ['Magic Academy: Deck Building', 'Learn how to choose'], ['Not-So-Pauper Championship', 'A tournament'], ['Monthly cEDH Championship', 'A tournament']]) assert.ok(line(title).startsWith(start), title + ': ' + line(title));
  for (const t of ['Modern Night', 'Not-So-Pauper Night', 'cEDH Night']) assert.equal(line(t), '', t);
  assert.equal(line('Draft', 'pokemon'), ''); assert.ok(line('Avalon Hill Tabletop Open Play', 'tabletop').startsWith('Board games'));
  assert.deepEqual(N.kindLine({ game: 'magic', title: 'Magic Academy: Learn to Play' }), ['Never played Magic? ', 'This is the one for you. Come as you are.']); assert.match(line('Learn to Play', 'riftbound'), /^Never played Riftbound\? This/);
  for (const e of N.builtIn(built, tz, now, 7)) assert.ok(N.kindLine(e)[1], e.title + ' has no line');
});

test('your own seats count at once: held only, for two minutes, never more than the live list has, and nothing about you is kept', () => {
  const rows = [ev('League', { seats: 8, seats_left: 8 }), ev('Other', { seats: 8, seats_left: 8 })], left = () => N.counted(rows).map((e) => e.seats_left);
  assert.deepEqual(left(), [8, 8]); // storage does not exist here: nothing breaks
  N.own.League = [6, Date.now()]; assert.deepEqual(left(), [6, 8]); assert.equal(N.seatText(N.counted(rows)[0]), '6 seats left');
  rows[0].seats_left = 3; assert.deepEqual(left(), [3, 8], 'others took seats too'); rows[0].seats_left = 8;
  N.own.League = [6, Date.now() - 121e3]; assert.deepEqual(left(), [8, 8], 'after two minutes the live number stands'); delete N.own.League;
  globalThis.sessionStorage = { getItem: () => JSON.stringify({ Other: [5, Date.now()] }) }; assert.deepEqual(left(), [8, 5], 'the next page knows it'); delete N.own.Other;
  globalThis.sessionStorage = { getItem() { throw new Error('blocked'); } }; assert.deepEqual(left(), [8, 8]); delete globalThis.sessionStorage;
  const s = read('public/js/events.js'); assert.match(s, /if \(!waitlist\) \{ own\[e\.id\] = \[Number\.isInteger\(e\.seats_left\) \? Math\.max\(0, e\.seats_left - n\) : null, Date\.now\(\), taken\];/); assert.equal(s.match(/sessionStorage\.setItem/g).length, 1);
});

test('"is on now" comes first, and what is still to come after it', () => {
  const week = N.sevenDays([ev('Pauper', { time: '14:00' }), ev('Draft')], hours, tz, now), one = N.sevenDays([ev('Pauper', { time: '14:00' })], hours, tz, now);
  assert.equal(N.tonight(week, 900).say, 'Pauper is on now'); assert.match(N.tonight(week, 900).more, /Draft tonight at\xa07\.$/); assert.deepEqual([N.tonight(one, 900).say, N.tonight(one, 900).more], ['Pauper is on now', 'Just come in.']);
});

test('a later week says "Closed" beside a date the store closed itself, not beside a usual closed day or a day with other hours', () => {
  const typed = [{ date: '2027-01-22', open: null, close: null }, { date: '2027-01-23', open: '12:00', close: '17:00' }], week = N.sevenDays(N.builtIn(built, tz, now), hours, tz, now, undefined, typed, 7);
  assert.deepEqual(week.filter((d) => d.own && d.shut).map((d) => d.date), ['2027-01-22']); assert.ok(week.some((d) => d.shut && !d.own));
  assert.match(read('public/js/home.js'), /week\.filter\(\(d\) => !d\.shut \|\| d\.own /, 'on Home such a date keeps its line; a usual closed day has none, today neither');
});

test('a closed day with two nights or more says it once; one night, and an open day, keep the names', () => {
  const off = (n, typed) => N.sevenDays(['Cup', 'Draft', 'League'].slice(0, n).map((t) => ev(t, { cancelled: 1 })), hours, tz, now, undefined, typed)[0], shut = [{ date: '2027-01-13', open: null, close: null }];
  assert.deepEqual([1, 2, 3].map((n) => off(n, shut).off), [['Cup is cancelled.'], ['Both nights are cancelled.'], ['All 3 nights are cancelled.']]); assert.deepEqual(off(2).off, ['Cup is cancelled.', 'Draft is cancelled.']);
  assert.match(N.tonight([off(3, shut)], 600).more, /All 3 nights are cancelled\.$/);
});

test('the filter: the kinds in the page, most nights first; a tie keeps the order of the list', () => {
  assert.deepEqual(suitIds([ev('Draft'), ev('EDH'), ev('Pauper'), ev('Pauper')]).slice(0, 1), ['coin']); assert.ok(suitIds([ev('Draft')]).every((s) => SUITS[s]));
});

test('the first frame: seven backs with no day on them, the filter and one line in the page; the list keeps its place unseen', needsBuild, () => {
  for (const [f, box] of [['dist/index.html', 'hand'], ['dist/events/index.html', 'deal']]) {
    const h = read(f).split('<template')[0], ul = h.match(new RegExp('<(ul|ol)[^>]*class="' + box + '[ "][^>]*>([\\s\\S]*?)</\\1>'))[2]; assert.equal((ul.match(/class="card off/g) ?? []).length, 7, f);
    assert.match(h, /id="getting"[^>]*>Getting the nights\.</, f);
  }
  const h = read('dist/events/index.html'); assert.ok((h.match(/data-suit="/g) ?? []).length > 6); assert.match(h, /<h2[^>]*id="seat"[^>]*tabindex="-1"/);
  assert.match(read('src/styles/site.css'), /\.js #week:not\(\.in\) \{ visibility: hidden; \}/); assert.match(read('src/styles/events.css'), /\.your-night \{ overflow-anchor: none; \}/);
});

test('words: the counter is named once on Events and twice on Home; "Add to calendar" is only read aloud', needsBuild, () => {
  const n = (f) => (shown(f).match(/ask at the counter/gi) ?? []).length; assert.ok(n('dist/events/index.html') <= 1, 'Events ' + n('dist/events/index.html')); assert.ok(n('dist/index.html') <= 2, 'Home ' + n('dist/index.html'));
  const s = read('public/js/events.js'); assert.equal(s.match(/Add to calendar/g).length, 1); assert.match(s, /'vh', 'Add to calendar, '/);
});

test('the theme button keeps off a cost too, and measures its own resting place', () => {
  const s = read('public/js/theme.js'); assert.match(s, /TAKEN = '[^']*\.cost/); assert.match(s, /getComputedStyle\(btn\)\.bottom/);
  assert.match(s, /checkTheme = moved; moved\(\);/, 'it looks when a page has loaded'); assert.match(read('public/js/product.js'), /asks\.remove\(\); \}\)\.then\(checkTheme\)/, 'and when the night of a set is written');
  assert.match(s, /\.ev \.st-on, \.ev \.st-on \*'\)/, 'the hour at which a night on a card began is no fact to keep free: at 320 x 568 the button was gone from Home');
});

test('the stage: the old headline is gone before the new one comes', () => {
  const css = read('src/styles/home.css'), out = +css.match(/\.set \.words \{[^}]* opacity: 0; transition: opacity (\.\d+)s; \}/)[1], [, , wait] = css.match(/\.set\.on \.words \{ opacity: 1; transition: opacity (\.\d+)s (\.\d+)s; \}/);
  assert.ok(+wait >= out);
});
test('a day in one line: each kind once in order of time, the fee nights last to leave, what is cancelled never does, and the store\'s own words are not in it', (t) => {
  t.after(() => { delete globalThis.document; });
  globalThis.document = { createElement: () => ({ kids: [], append(...k) { this.kids.push(...k); }, set textContent(x) { this.kids = [x]; }, get textContent() { return this.kids.map((k) => k.textContent ?? k).join(''); } }) };
  const day = { date: '2027-01-14', short: 'Thu', name: 'Thursday', mon: 'Jan', dom: '14', shut: false, doors: {} };
  const line = (events, more) => { const a = dayLine({ ...day, events, ...more }).kids[0]; assert.equal(a.href, '/events/#day-2027-01-14'); return [a.kids[1].textContent, a.textContent.split('. ').at(-1)]; };
  const edh = ev('EDH Open Play', { time: '14:00' }), late = ev('Commander Night'), draft = ev('Draft FNM', { fee_cents: 2000 }), learn = ev('Magic Academy: Deck Building', { time: '17:00' }), off = { cancelled: 1 };
  assert.deepEqual(line([edh, draft]), ['Commander 2pm, Draft 7pm', 'Thursday, Jan\xa014, both nights on Events']); assert.deepEqual(line([edh]), ['Commander 2pm', 'Thursday, Jan\xa014, on Events']);
  assert.equal(line([edh, late])[0], 'Commander 2pm and 7pm'); assert.equal(line([edh, learn, draft])[0], 'Academy 5pm, Draft 7pm, +1');
  assert.equal(line([{ ...edh, ...off }, draft])[0], 'Commander cancelled, Draft 7pm', 'the word takes the place of the time'); assert.equal(line([edh, learn, { ...draft, ...off }])[0], 'Academy 5pm, Draft cancelled, +1');
  assert.equal(line([{ ...edh, ...off }, { ...draft, ...off }])[0], 'Both nights are cancelled.'); assert.equal(line([edh, learn, draft].map((e) => ({ ...e, ...off })))[0], 'All 3 nights are cancelled.'); assert.equal(line([{ ...edh, ...off }])[0], 'Commander cancelled');
  assert.equal(line([ev('Commander <img src=x onerror=alert(1)>', { time: null })])[0], 'Commander (no time yet)'); assert.equal(line([])[0], 'Nothing booked. Come in anyway.');
  const today = (doors) => dayLine({ ...day, i: 0, events: [edh, draft], doors }).kids[0].kids.slice(0, 2).map((k) => k.textContent);
  assert.deepEqual([today({}), today({ over: true, line: 'Closed for tonight' })], [['Today: ', 'Commander 2pm, Draft 7pm'], ['Today: ', 'Closed for tonight']], 'R3: today is a line like the others');
  assert.deepEqual(line([edh, draft], { shut: true }), ['Closed', 'Thursday, Jan\xa014, on Events']); assert.deepEqual(line([edh, draft], { doors: { holiday: true } }), ['Hours not confirmed', 'Thursday, Jan\xa014, on Events']);
});
test('no seat number before the live one, not in the page, its data or a place this tab took', needsBuild, () => {
  const rows = N.builtIn(JSON.parse(read('dist/events/index.html').match(/id="events-data"[^>]*>(.*?)<\/script>/)[1]), tz, now), seated = rows.filter((e) => e.seats);
  assert.ok(seated.length && seated.every((e) => N.takesSeats(e) && N.seatText(e) === ''));
  N.own[seated[0].id] = [null, Date.now(), 2]; assert.equal(N.counted(rows).find((e) => e.id === seated[0].id).seats_left, null); assert.equal(N.counted([{ ...seated[0], seats: 28, seats_left: 9 }])[0].seats_left, 9, 'the live number stands where none was known'); delete N.own[seated[0].id];
  for (const f of ['dist/index.html', 'dist/events/index.html']) assert.doesNotMatch(read(f), /\d+ seats?\b|"cap":\d/, f);
});
