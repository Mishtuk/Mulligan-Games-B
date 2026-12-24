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

test('a ground reaches the card\'s left edge when a full day on Events shows the scene at half its size', () => {
  for (const f of fs.readdirSync(path.join(root, 'design/art')).filter((f) => f.startsWith('s-'))) for (const [d, x] of read('design/art/' + f).matchAll(/"M(-\d{3}) [^"]*\b344\b[^"]*"/g)) { assert.ok(+x <= -700, f + ' starts at ' + x); assert.doesNotMatch(d, /H-(?!700z)/, f + ' ends short'); }
});

test('art.svg is what design/art holds', () => assert.equal(read('public/img/art.svg'), joined(), 'run node tools/art.mjs'));

test('a card that lies about is the card in CSS: paper frame and middle, no blue; nothing cuts a scene but its card', () => {
  const css = read('src/styles/site.css'), back = read('design/art/back.svg'); assert.doesNotMatch(back, /7cc3ea/); assert.match(back, /fill="#f4eee0"/); assert.match(css, /\.loose:not\(\[class\*=ink\]\) \{ border-color: var\(--bone\); \}/);
  for (const f of ['sell/index', 'shop/singles']) assert.match(read('src/pages/' + f + '.astro'), /<rect [^>]*fill="#f4eee0"[^>]*\/><use href="\/img\/art\.svg#back"/, f);
  assert.match(css.match(/^\.art \{[^}]*\}/m)[0], /overflow: visible/); assert.doesNotMatch(css.match(/^\.art \{[^}]*\}/m)[0], /clip-path/);
});

test('fit: with little room a day shows its large object whole and right of its date, else the scene keeps clear of the date', async () => {
  const { fit } = await import('../public/js/cards.js'), was = globalThis.document;
  const run = (h, right, hand) => { const at = {}, set = {}, use = { getAttribute: () => '/img/art.svg#s-coin', setAttribute: (k, v) => { at.use = v; } }, art = { firstChild: use, setAttribute: (k, v) => { at.box = [v].flat().join().split(/[ ,]+/).map(Number); } }, parts = { '.txt': { offsetTop: h * 300, offsetWidth: 300, offsetHeight: 200 }, '.art': art, '.idx': { offsetLeft: 10, offsetWidth: right * 300 - 10 } };
    globalThis.document = { querySelectorAll: () => [{ querySelector: (s) => parts[s], matches: (s) => (hand.call ? hand(s) : hand), style: { setProperty: (k, v) => { set[k] = v; } } }] }; try { fit(); } finally { globalThis.document = was; } return { ...at, k: +set['--art'] }; };
  for (const [h, right] of [[.5, .5], [.4, .3], [.6, .55]]) { const { use, box: [x, y, w] } = run(h, right, true), z = w / 340; assert.equal(use, '/img/art.svg#o-coin'); assert.ok(x + w >= 340, 'whole on the right'); assert.ok(-x / w >= right, 'right of the date'); assert.ok((340 - y) / w <= h + .05, 'above the paper'); assert.ok((340 - y) / w >= h, 'it lies on the paper, not in the air'); }
  // Events keeps the scenes, or two draft nights show the same pack; a raised set card in Home's hand is measured too
  globalThis.document = { querySelectorAll: (s) => { globalThis.asked = s; return []; } }; try { fit(); } finally { globalThis.document = was; } assert.match(globalThis.asked, /\.up\.nopic:not\(\.rays\)/); delete globalThis.asked;
  assert.equal(run(.42, .5, (s) => s.includes('.deal')).use, '/img/art.svg#s-coin', 'a small scene on Events');
  const small = run(.8, .5, false); assert.equal(small.use, '/img/art.svg#s-coin'); assert.ok(1 - small.k >= .3, 'smaller beside a date on one line');
  assert.equal(run(.95, .25, false).k, 1);
});

test('the date and its signs have a place of their own, and a moved scene still reaches the card\'s edge', () => {
  const site = read('src/styles/site.css'), events = read('src/styles/events.css'), shop = read('src/styles/shop.css'), set = read('src/styles/set-card.css');
  assert.match(site, /\.idx \.big \{[^}]*margin: 0/, 'the page\'s own .big has a margin that pushed the sign into the drawing');
  assert.doesNotMatch(shop, /\.pitch p \{/, 'the held card stands in .pitch, and its date is a p'); assert.doesNotMatch(shop, /\.idx::before/, 'one corner for a set\'s card wherever it stands, or Shop and the set\'s page show two pictures');
  for (const part of [/\.titles \.idx \{ display: flex/, /\.deal \.idx:has\(\.pips\) \{ display: flex/]) assert.match(events, part, 'signs beside the date, above the ground of a small scene');
  for (const [css, re] of [[site, /\.tall \.art > \* \{ transform: translateX\((-?[\d.]+)px\) scale\(([\d.]+)\)/], [set, /transform: scale\(([\d.]+)\) translate\((-?[\d.]+)px/]]) { const [, a, b] = css.match(re).map(Number), [x, k] = b > 0 ? [344 * b + a, b] : [(344 + b) * a, a]; assert.ok(x >= 340 && k < 1.4, 'grounds end at 344, the card at 340: ' + x); }
  assert.match(read('design/art/s-crown.svg'), /M-700 316H86V264H64V250H344V344H-700z/, 'the table runs out of the picture');
});

test('a championship with one date is a tall card: full drawing, sign under the date; its scene grows with the width of the card and runs down behind the paper', () => {
  const events = read('src/styles/events.css'), wide = events.slice(events.indexOf('(min-width: 48rem)')); assert.match(wide, /\.titles \.n1 \.txt \{ margin-top: 23em; \}/); assert.match(wide, /\.titles \.n1 \.idx \{ display: block; \}/);
  assert.match(read('src/styles/site.css'), /\.spread \.art \{ height: auto; /, 'a taller card must not cut the cup at the sides'); assert.doesNotMatch(read('design/art/s-head.svg'), /-700|34[04]z/, 'no floor cuts the man at the waist'); assert.match(read('public/js/cards.js'), /'champ n' \+ Math\.min\(list\.length, 4\)/, 'as many dates as the card shows'); assert.match(read('design/art/s-head.svg'), /"M66 500 .* 344 500z"/);
});

test('no star of s-planet looks out over the box in front of it', () => {
  const [, d] = read('design/art/s-planet.svg').match(/fill="var\(--p\)" d="(M204 15[^"]*)"/); for (const [, x, y] of d.matchAll(/M(\d+) (\d+)/g)) assert.ok(+y < 60 || +x < 110, 'star at ' + x + ' ' + y);
});

test('a black ground meets the black frame without a line of ink, and a phone\'s first tile shows its drawing whole beside three signs', () => {
  const set = read('src/styles/set-card.css'), events = read('src/styles/events.css'); assert.match(set, /\.nopic[^{]*\.face[^{]*\{ background: linear-gradient\(var\(--g\) 75%, var\(--stock\) 0\) padding-box; \}/); assert.match(set, /\.nopic[^{]*\.art \{[^}]*opacity: \.999/);
  const [, w, right] = events.match(/\.deal \.card:first-child \.art \{ width: ([\d.]+)em; left: auto; right: -([\d.]+)em; height: auto; \}/).map(Number), tile = 6.6 / .4375 - 1.4; // in em: how high the tile is inside its frame
  assert.ok(228 / 340 * w < tile, 'the foot of the hourglass is above the edge'); assert.ok(286 / 340 * w - right < w, 'and its right post inside it'); assert.match(events, /\.deal \.pips svg, [^{]*\{ width: min\(2\.7em, 4\.7cqi\)/, 'three signs fit a tile at 360');
});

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
  assert.match(read('public/js/week.js'), /filter\(\(d\) => every \|\| d === big \|\| !d\.shut \|\| d\.own /, 'on Home such a date keeps its line');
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
  assert.deepEqual(line([edh, draft], { shut: true }), ['Closed', 'Thursday, Jan\xa014, on Events']); assert.deepEqual(line([edh, draft], { doors: { holiday: true } }), ['Hours not confirmed', 'Thursday, Jan\xa014, on Events']);
});
test('no seat number before the live one, not in the page, its data or a place this tab took', needsBuild, () => {
  const rows = N.builtIn(JSON.parse(read('dist/events/index.html').match(/id="events-data"[^>]*>(.*?)<\/script>/)[1]), tz, now), seated = rows.filter((e) => e.seats);
  assert.ok(seated.length && seated.every((e) => N.takesSeats(e) && N.seatText(e) === ''));
  N.own[seated[0].id] = [null, Date.now(), 2]; assert.equal(N.counted(rows).find((e) => e.id === seated[0].id).seats_left, null); assert.equal(N.counted([{ ...seated[0], seats: 28, seats_left: 9 }])[0].seats_left, 9, 'the live number stands where none was known'); delete N.own[seated[0].id];
  for (const f of ['dist/index.html', 'dist/events/index.html']) assert.doesNotMatch(read(f), /\d+ seats?\b|"cap":\d/, f);
});
