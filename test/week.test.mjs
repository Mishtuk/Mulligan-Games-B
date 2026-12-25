// The week as a visitor meets it: one picture a night, one plain line a kind, your own seats counted, and a first frame that is true and keeps its size.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import eventsData from '../src/data/events.json' with { type: 'json' };
import store from '../src/data/store.json' with { type: 'json' };
import { fmtTime } from '../public/js/hours.js';
import { gameId } from '../src/lib/events.js';
import { SUITS, inkFor, scene, signsOf, suitOf, suitsOf } from '../public/js/art.js';
import { suitIds, twoOf } from '../public/js/calendar.js';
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

test('a back without the logo is rays in a paper frame: the paper middle is part of the logo, the drawing has none and fills its frame; nothing cuts a scene but its card', () => {
  const css = read('src/styles/site.css'), back = read('design/art/back.svg'), loose = /\.loose:not\(\[class\*=ink\]\) \{ --g: var\(--stock\); border-color: var\(--bone\); \}/; assert.doesNotMatch(back, /7cc3ea|f4eee0/); assert.match(read('src/styles/loose.css'), loose, 'nothing below shows through');
  assert.doesNotMatch(css, /\.back::before/); assert.match(css, /\.back > img \{[^}]*background: var\(--bone\); clip-path: polygon/, 'hide the logo and its middle is gone too');
  assert.match(back, /preserveAspectRatio="xMidYMid slice"/); assert.match(read('src/pages/index.astro'), /<svg><use href="\/img\/art\.svg#back"/, 'a box of the drawing\'s own shape would leave a slit along the short sides'); assert.match(read('src/pages/sell/index.astro'), /<svg viewBox=\{scene && '0 0 340 475'\}>/);
  for (const f of ['sell/index', 'shop/singles']) assert.match(read('src/pages/' + f + '.astro'), /<rect x="3" y="3" width="356" height="491" rx="16" fill="#050504"\/><use href="\/img\/art\.svg#back" x="21" y="21" width="320" height="454"\/>/, f + ': a black edge, or white wear cannot be seen');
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
  assert.doesNotMatch(site, /(?:^|[},]) *\.big[ ,{]/m, 'a .big for the whole page had a margin that pushed the sign into the drawing');
  assert.doesNotMatch(shop, /\.pitch p \{/, 'the held card stands in .pitch, and its date is a p'); assert.doesNotMatch(shop, /\.idx::before/, 'one corner for a set\'s card wherever it stands, or Shop and the set\'s page show two pictures');
  for (const part of [/\.titles \.idx \{ display: flex/, /\.deal \.idx:has\(\.pips\) \{ display: flex/]) assert.match(events, part, 'signs beside the date, above the ground of a small scene');
  const [, x, y, k] = set.match(/\.tall [^{]*\{ transform: translate\((-?[\d.]+)px, ([\d.]+)px\) scale\(([\d.]+)\)/).map(Number); assert.ok(340 * k + x >= 315 && 340 * k + y >= 451, 'rays are 340 square, the card shows them to 315 and 451 (RAYS)');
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
  const w = +events.match(/\.deal \.card:first-child \.art \{ width: min\(55%, ([\d.]+)em\); left: auto; right: 0; height: auto; \}/)[1], tile = 6.6 / .4375 - 1.4; // in em: how high the tile is inside its frame
  assert.ok(228 / 340 * w < tile, 'the foot of the hourglass is above the edge');
});

test('what lay too close has air: two lines of a heading, the day on a closed tag, two rows in a foot; the crown lies on the paper, and no black shows between a torn corner and its edge', () => {
  const home = read('src/styles/home.css'), dmg = read('design/art/w-dmg.svg'); assert.match(read('src/styles/product.css'), /\.one \.title\.long \{[^}]*line-height: \.98; \}/); assert.match(home, /\.champs h2 \{ line-height: calc\(\.94em \+ 3px\); \}/);
  assert.match(home, /\.hand \.tag \{[^}]*padding: \.9em \.9em \.7em \.5em; \}/); assert.match(home, /\.way \.foot \{ margin-bottom: \.4rem;/); assert.match(read('src/styles/singles.css'), /\.picks button:hover \{ text-decoration-line: underline;/, 'the chosen line keeps its thickness under the pointer');
  assert.match(read('src/styles/events.css'), /\.deal \.card:first-child \.idx::before \{ width: auto; right: calc\(min\(10%, 12\.6em - 100%\) - 3\.4em\); clip-path: polygon\([^;]*100% 48%/, 'on a phone the ground beside the signs begins on a slope');
  assert.match(read('design/art/o-crown.svg'), /viewBox="0 -22 200 200"/); assert.ok(dmg.indexOf('--tear') < dmg.indexOf('M354 276'), 'the band lies over the edge of the hole'); assert.match(read('src/pages/sell/index.astro'), /#w-' \+ id\} x="-5" y="-7" width="372" height="511"/);
});
test('a worn card ends at its frame, and is laid on the same way on Sell and on Singles', () => {
  const lay = 'x="-5" y="-7" width="372" height="511"'; for (const p of ['sell/index', 'shop/singles']) assert.ok(read('src/pages/' + p + '.astro').includes(lay + '/>'), p);
  assert.match(read('src/styles/singles.css'), /\.wear \{[^}]*clip-path: inset\(0 -9px -9px\)/, 'no paper above the card, on the blue');
  const area = {}; for (const w of ['nm', 'lp', 'mp', 'hp', 'dmg']) { area[w] = 0; for (const [, fill, d] of read('design/art/w-' + w + '.svg').matchAll(/var\(--(\w+)\)" d="([^"]+)"/g)) for (const one of d.split('M').slice(1)) {
    const n = one.replace(/(-?\d+) (-?\d+)V(-?\d+)/g, '$1 $2 $1 $3').replace(/(-?\d+)H(-?\d+)z/, '$1 $2 $1').match(/-?\d+/g).map(Number), p = n.flatMap((v, i) => (i % 2 ? [] : [[v, n[i + 1]]])); // the card is 356 x 491 from 3, 3
    if (/[nq]/.test(fill)) for (const [x, y] of p) assert.ok(x >= 6 && x <= 356 && y >= 8 && y <= 489, 'w-' + w + ': ' + x + ' ' + y);
    area[w] += Math.abs(p.reduce((s, [x, y], i) => s + x * p.at(i - 1)[1] - y * p.at(i - 1)[0], 0) / 2); } }
  assert.equal(area.nm, 0, 'near mint is whole'); assert.ok(area.lp > 356 * 491 * .03, 'light play can be told from it'); for (const [a, b] of [['lp', 'mp'], ['mp', 'hp'], ['hp', 'dmg']]) assert.ok(area[a] > 0 && area[b] > area[a] * 1.2, b + ' is plainly more worn than ' + a + ': ' + JSON.stringify(area));
  assert.match(read('src/styles/singles.css'), /\.open \.wear \{[^}]*margin-top: -\.3rem;/, 'on a phone the worn corners lie on the paper, not on the blue');
});
test('things stand: the torn pack has its seam and foot on the card, the coins a shadow and the edge of a table, the figure on Legacy no loose strips', () => {
  const paths = (id) => [...read('design/art/' + id + '.svg').matchAll(/fill="var\(--(\w+)\)"[^>]* d="([^"]+)"/g)].map(([, fill, d]) => ({ fill, d, y: d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2) }));
  const foot = paths('s-pack').find(({ fill, y }) => fill === 'q' && Math.min(...y) > 240); assert.ok(foot && foot.d.split(' ').length > 30 && Math.max(...foot.y) <= 270, 'a zigzag seam over the paper, and over the line in the list on Events');
  assert.match(read('src/styles/events.css'), /#week \.day:has\(\.card\) \{ min-height: 11\.6rem; \}/, 'room for that foot beside two nights: 285 of the drawing\'s 340');
  assert.match(read('design/art/s-coin.svg'), /<path fill="var\(--k\)" fill-opacity="\.35" d="M141 258/, 'a shadow under the stack'); assert.match(read('design/art/s-coin.svg'), /<path fill="var\(--edge,none\)" fill-opacity="\.35" d="M-700 390[^>]*>\n<path fill="var\(--edge,none\)" d="M-700 420 344 402V500H-700z"\/>\n<\/svg>/, 'the tall card for tonight does not end in plain green');
  assert.match(read('src/styles/events.css'), /\.rows > \.card \{[^}]*--edge: var\(--k\); \}/); for (const f of ['site', 'home', 'visit', 'shared']) assert.doesNotMatch(read('src/styles/' + f + '.css'), /--edge/, 'on a day card a wedge of it showed over the paper');
  const rift = read('design/art/s-rift.svg'); assert.doesNotMatch(rift.slice(rift.indexOf('</g>')), /--p\)/);
});
test('what was sent: one count that adds up, a waitlist that promises no seat, and Instagram as a link of our own in a tab of its own', () => {
  const ev = read('public/js/events.js'), forms = read('public/js/forms.js'), css = read('src/styles/shared.css');
  assert.match(ev, /'That makes ' \+ taken \+ ' seats for this night\.'/); assert.match(ev, /waitlist \? ' asked for: ' : ' on the store’s list: '/);
  assert.match(forms, /querySelector\('\.foot-bar \[href\*=instagram\]'\)\?\.cloneNode\(true\)/); assert.match(forms, /way\.target = '_blank'; last\.replaceChildren\(before, way, after\);/, 'text goes in as text');
  assert.match(css, /\.sent, \.field small \{ text-wrap: pretty; \}/, 'no word alone on the last line'); assert.match(css, /\.sent b \{ font-size: min\(2\.25rem, 15cqi\);/, 'with large text "message" stays whole');
  assert.match(css, /@container page \(max-width: 19rem\) \{ \.msg \{ padding-inline: 1rem; \} \}/); for (const [f, box] of [['shop', 'pad'], ['visit', 'postcard']]) assert.match(read('src/styles/' + f + '.css'), new RegExp('max-width: 19rem\\) \\{ \\.' + box + '[^{]* \\{ padding-inline: \\.5rem; \\} \\.' + box + ' \\.msg \\{ padding-inline: \\.6rem; \\}'), 'and "Instagram": ' + f);
  assert.match(read('src/styles/form.css'), /\.msg \{[^}]*padding: 1\.1rem 1\.4rem 1rem;[^}]*clip-path: polygon\(0 min\(5%, 1rem\), 99\.4% 0, 100% calc\(100% - min\(5%, 1rem\)\), \.8% 100%\)/, 'the cut stays in the padding, however tall the box');
});
test('the day of the lesson shows the focus as a filled box, off the words beside it, and its press leaves "Get directions" whole', () => {
  const css = read('src/styles/site.css'); assert.match(css, /\.teach a \{ display: inline-block; position: relative; margin-top: \.25em; padding-bottom: \.1em; line-height: 1; \} :root \.teach a:focus-visible \{ outline: 1px solid var\(--text\); outline-offset: 0; box-shadow: none; background: var\(--text\); color: var\(--table\); text-decoration: none; \}/); assert.match(css, /\.first \{ margin-top: \.8rem;/);
  assert.doesNotMatch(css, /\.teach a \{[^}]*margin: 0 \.25rem/, 'one space, not two');
});
test('a card that comes up between others stays behind its right neighbour, or it hides that one\'s date and name: Other sets and Events', () => {
  assert.match(read('src/styles/product.css'), /\.small-fan \.card \{ --over: auto;/, 'by keyboard too'); const ev = read('src/styles/events.css'); assert.match(ev, /\.deal \.card \{ --over: auto;/); assert.doesNotMatch(ev, /\.deal:has\(> :last-child/, 'the last one comes up behind the pile, or it cuts the day on it');
});
test('the link on such a card goes up with it, or its upper end takes no press; and Home keeps room for the card under the names of the hands', () => {
  const site = read('src/styles/site.css'); assert.match(site, /\.turn, \.jump::before \{ translate: 0 calc\(var\(--pop\)/); assert.match(site, /reduce\) \{ \.turn, \.jump::before \{ translate: none;/, 'and stays with it under reduced motion');
  for (const f of ['product', 'events']) { const css = read('src/styles/' + f + '.css'); assert.match(css, /\.jump, \.jump::before \{ position: absolute; inset: 0; \} \.jump::before \{ content: "";/, f); assert.doesNotMatch(css, /\.jump \{[^}]*overflow/, f + ': nothing cuts it'); }
  assert.match(read('src/styles/home.css'), /@media \(hover: hover\) \{ \.hands-row \{ margin-bottom: 1\.5rem; \} \}/);
});
test('nothing stands half beside: the words on Shop, the fan of a set, the sun on Singles, "Get directions" on Events', () => {
  assert.match(read('src/styles/shop.css'), /@container page \(max-width: 79\.99rem\) \{ \.picks \{ grid-column: 1 \/ -1;/); assert.match(read('src/styles/product.css'), /\.small-fan \{ --cw: 19cqi; padding: 2rem 0 max\(3rem, 3\.6cqi\); \}/);
  assert.match(read('src/styles/singles.css'), /body:not\(\.at-foot\):has\(\.mine \.card:not\(\.start\)\) \.theme \{ bottom: 7\.2rem; \}/); assert.match(read('public/js/singles.js'), /toggle\('at-foot', seen\.at\(-1\)\.isIntersecting\)/);
  assert.doesNotMatch(read('src/styles/events.css'), /\.where a \{[^}]*margin/);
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

test('Events, for every filter and four weeks: a card that lies face up names a night of that game first, without a filter the order is that of the evening', () => {
  const from = new Date('2026-12-23T20:00:00Z'), rows = N.builtIn(built, tz, from), days = [0, 7, 14, 21].flatMap((n) => N.sevenDays(rows, hours, tz, from, undefined, [], n)), kinds = suitIds(rows), names = (date, s) => twoOf(days.find((d) => d.date === date).events, (e) => !s || suitOf(e) === s).map((e) => e.title);
  assert.equal(kinds.length, 7);
  for (const s of kinds) { const fits = (e) => suitOf(e) === s, up = days.filter((d) => d.events.some(fits)); assert.ok(up.length > 3, s); for (const d of up) { const two = twoOf(d.events, fits), n = d.events.filter(fits).length; assert.deepEqual(two.map(fits), [true, n > 1].slice(0, two.length), s + ' ' + d.date); } }
  assert.deepEqual(names('2026-12-23', 'crown'), ['Commander Open Play', 'Pauper Night']); assert.deepEqual(names('2027-01-03', 'book'), ['Magic Academy: Learn to Play', 'Monthly cEDH Championship']); assert.deepEqual(names('2026-12-25', 'pack'), ['Draft FNM', 'EDH Open Play']);
  assert.deepEqual(names('2026-12-25'), ['EDH Open Play', 'Draft FNM']); assert.deepEqual(names('2026-12-23'), ['Pauper Night', 'Standard Showdown'], 'what takes seats');
  const busy = ['A', 'B', 'C', 'D'].map((t) => ev(t, { fee_cents: 500 })); assert.equal(twoOf([...busy, ev('EDH')], (e) => suitOf(e) === 'crown')[0].title, 'EDH', 'the fifth night of a day too');
  assert.match(read('public/js/events.js'), /dayCards\(weeks\[wk\], min, 99\)/, 'so a card on Events is given all of them');
});

test('T5: a day card says from when the other nights are, if one of them starts before both that are named', () => {
  const [, sum, words] = read('public/js/events.js').match(/(const more = .*?;) if \(!d\.shut\) q\('\.foot'\)\?\.replaceChildren\((.*?)\);/), foot = new Function('d', 'two', 'fmtTime', 'ahead', 'today', 'min', sum + ' return ' + words); // the two lines as the page has them
  const at = new Date('2027-01-13T17:00:00Z'), rows = N.builtIn(built, tz, at), days = N.sevenDays(rows, hours, tz, at), all = () => true, line = (d, fits = all, min = 720) => foot(d, twoOf(d.events, fits), fmtTime, N.ahead, '2027-01-13', min);
  assert.equal(line(days[0]), '+2 more from 2pm'); assert.equal(line(days[1]), '+1 more'); assert.equal(line(days[2]), days[2].doors.line);
  assert.equal(line(days[0], all, 16 * 60), '+2 more from 2pm', 'at 4pm the one at 5pm is still to come'); assert.equal(line(days[0], all, 20 * 60 + 30), '+2 more', 'at 8:30pm both have begun'); assert.equal(line({ ...days[0], events: days[0].events.map((e) => ({ ...e, date: '2027-01-20' })) }, all, 20 * 60 + 30), '+2 more from 2pm', 'but not on another Wednesday');
  for (const s of suitIds(rows)) for (const d of days.filter((d) => d.events.length > 2)) { const fits = (e) => suitOf(e) === s, two = twoOf(d.events, fits), rest = d.events.filter((e) => !two.includes(e)), early = rest[0].time < two[0].time && rest[0].time < two[1].time; assert.equal(line(d, fits), '+' + rest.length + ' more' + (early ? ' from ' + fmtTime(rest[0].time) : ''), s + ' ' + d.date); }
  const day = (...events) => ({ events, doors: { line: 'Open' } }), seats = [ev('A', { fee_cents: 500 }), ev('B', { fee_cents: 500 })];
  assert.equal(line(day(ev('EDH', { time: '14:00', cancelled: 1 }), ev('EDH', { time: '17:00' }), ...seats)), '+2 more from 5pm', 'not the hour of a cancelled one');
  assert.equal(line(day(...seats, ev('EDH', { time: null }))), '+1 more', 'no hour is known'); assert.equal(line(day(ev('EDH', { time: '14:00', cancelled: 1 }), ...seats)), '+1 more'); assert.equal(line(day(ev('EDH'), ...seats)), '+1 more', 'at the same hour');
});

test('T5: the floor under the large set on Home runs down behind the cut edge, so no straight line shows', () => {
  const css = read('src/styles/home.css'), pad = +css.match(/\.stage \{[^}]*padding: calc\([^)]*\) 0 ([\d.]+)cqi;/)[1], down = +css.match(/\.floor \{[^}]*bottom: -([\d.]+)cqi;/)?.[1];
  assert.ok(down > pad, down + ' below, the edge is ' + pad); assert.match(css, /\.set \{[^}]*overflow-x: clip;/, 'the set cuts nothing off below'); assert.doesNotMatch(css, /\.floor \{[^}]*height:/);
});

test('Events: every small sign of a day is on its card, the crown before the others, and with a filter only the kind chosen; from the second week on a link leads back to this one', () => {
  const js = read('public/js/events.js'), css = read('src/styles/events.css');
  assert.doesNotMatch(css, /\.pips svg:nth-child\([^)]*\) \{ display: none/); assert.match(js, /q\('\.pips'\)\?\.replaceChildren\(\.\.\.signsOf\(d\.events\.filter\(fits\)\)\.map\(icon\)\);/); assert.match(css, /@container page \(max-width: 43\.99rem\) \{ \.deal \.idx \{[^}]*\} \.deal \.pips svg:only-child \{ width: 3\.4em;/, 'larger on a phone, where it stands for the whole answer');
  assert.match(read('src/pages/events.astro'), /<a class="all" id="this-week" href="\/events\/" hidden>Back to this week<\/a>/); assert.match(js, /\$\('#this-week'\)\.hidden = !wk;/); assert.match(js, /\$\('#this-week'\)\.onclick = \(ev\) => \{ ev\.preventDefault\(\); deal\(0\); slab\.focus\(\); \};/);
  assert.match(js, /drawCards\(\); fit\(\); const now/, 'a filter changes how much a card says, so its drawing is measured again');
});

test('Events: with nine kinds of night on one day the six signs begin with the crown, and a filter leaves the kind chosen alone', () => {
  const day = ['Pokemon', 'One Piece', 'Riftbound', 'Hololive'].map((t) => ev(t, { game: t.toLowerCase().replace(' ', '-') })).concat(['Pauper', 'Standard Showdown', 'Draft', 'Pre-Modern', 'EDH'].map((t) => ev(t))), signs = (fits, of = day) => signsOf(of.filter(fits)), kind = (s) => (e) => suitOf(e) === s;
  const all = signs(() => true); assert.equal(all.length, 6); assert.equal(all[0], 'crown');
  for (const s of ['crown', 'pack', 'mic', 'glass']) assert.deepEqual(signs(kind(s)), [s]);
  assert.deepEqual(signs((e) => e.game === 'magic'), ['crown', 'coin', 'banner', 'pack', 'glass'], 'a link that asks for a whole game'); assert.deepEqual(signs(() => true, [ev('Draft'), ev('Pauper')]), ['pack', 'coin'], 'no crown on a day without Commander');
  const cards = read('public/js/cards.js'); assert.match(cards, /suits: signsOf\(d\.events\)/, 'the same order on Home');
});

test('Events: a day card and "Hold a seat" are a step in the history; Back returns to the place and to the link, also after two of them', () => {
  const js = read('public/js/events.js'), part = js.slice(js.indexOf('const from = [];'), js.indexOf("$('#every-night')")), on = {}, went = [], page = { y: 0 }, steps = [{ url: '/events/', state: null }]; let i = 0;
  const history = { replaceState(s) { steps[i].state = s; }, pushState(s, _, a) { steps.splice(++i, 99, { url: String(a), state: s }); } }, link = (href, hash, search) => ({ hash, search, toString: () => href, closest: () => null, focus() { went.push('focus ' + href); } });
  new Function('document', 'addEventListener', 'history', 'pickNight', 'goTo', 'requestAnimationFrame', 'scrollTo', 'page', '$', part.replaceAll('scrollY', 'page.y'))({ addEventListener: (k, f) => { on[k] = f; }, getElementById: (id) => id }, (k, f) => { on[k] = f; }, history, (id) => went.push(id), (id) => went.push(id), (f) => f(), ({ top }) => went.push(top), page, () => null);
  const day = link('#day-2027-01-15', '#day-2027-01-15', ''), seat = link('/events/?night=fri#seat', '#seat', '?night=fri'), press = (a, y) => { page.y = y; on.click({ preventDefault() {}, target: { closest: (s) => (s.includes('night=') === (a === seat) ? a : null) } }); }, back = () => on.popstate({ state: steps[--i].state });
  press(day, 120); press(day, 134); press(seat, 900); assert.deepEqual(steps.map((s) => s.url), ['/events/', '#day-2027-01-15', '/events/?night=fri#seat'], 'a quick second press is no second step'); assert.deepEqual(went.splice(0), ['day-2027-01-15', 'day-2027-01-15', 'fri']);
  back(); assert.deepEqual(went.splice(0), [900, 'focus /events/?night=fri#seat']); back(); assert.deepEqual(went.splice(0), [120, 'focus #day-2027-01-15']);
  on.popstate({ state: null }); assert.deepEqual(went, [], 'any other step is the browser\'s own');
});

test('Events on a phone: five and six signs stand in two rows, the drawing stands whole beside them, and the way back is beside the heading', () => {
  const css = read('src/styles/events.css'), phone = css.match(/@container page \(max-width: 43\.99rem\) \{ (\.deal \.idx.*)\}/)[1];
  assert.match(phone, /\.deal \.pips:has\(svg:nth-child\(5\)\) \{ display: grid; grid-template-columns: repeat\(3, 2\.2em\)/); assert.match(phone, /\.deal \.card:first-child \.idx \{ right: 50%; \}/); assert.match(css, /\.deal \.card:first-child \.art \{ width: min\(55%, 13\.5em\); left: auto; right: 0; height: auto; \}/);
  assert.match(css, /@container page \(min-width: 22\.01rem\) and \(max-width: 43\.99rem\) \{ \.open-week h1, #this-week \{ grid-area: 1 \/ 1; \}/); assert.match(css, /#this-week \{ order: 1; [^}]*z-index: 3;/, 'over the pile, z-index 3 too and earlier in the page');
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
test('a day in one line: every kind of night once, with its time, in order of time, and the store\'s own words are not in it', (t) => {
  t.after(() => { delete globalThis.document; });
  globalThis.document = { createElement: () => ({ kids: [], append(...k) { this.kids.push(...k); }, set textContent(x) { this.kids = [x]; }, get textContent() { return this.kids.map((k) => k.textContent ?? k).join(''); } }) };
  const day = { date: '2027-01-14', short: 'Thu', name: 'Thursday', mon: 'Jan', dom: '14', shut: false, doors: {} };
  const line = (events, more) => { const a = dayLine({ ...day, events, ...more }).kids[0]; assert.equal(a.href, '/events/#day-2027-01-14'); return [a.kids[1].textContent, a.textContent.split('. ').at(-1)]; };
  const edh = ev('EDH Open Play', { time: '14:00' }), late = ev('Commander Night'), draft = ev('Draft FNM', { fee_cents: 2000 }), learn = ev('Magic Academy: Deck Building', { time: '17:00' }), off = { cancelled: 1 };
  assert.deepEqual(line([edh, draft]), ['Commander\xa02pm, Draft\xa07pm', 'Thursday, Jan\xa014, both nights on Events']); assert.deepEqual(line([edh]), ['Commander\xa02pm', 'Thursday, Jan\xa014, on Events']);
  assert.equal(line([edh, late])[0], 'Commander\xa02pm and 7pm'); assert.equal(line([edh, learn, draft])[0], 'Commander\xa02pm, Academy\xa05pm, Draft\xa07pm', 'none is left out, however long the row');
  assert.equal(line([{ ...edh, ...off }, draft])[0], 'Commander\xa0cancelled, Draft\xa07pm', 'the word takes the place of the time'); assert.equal(line([edh, learn, { ...draft, ...off }])[0], 'Commander\xa02pm, Academy\xa05pm, Draft\xa0cancelled');
  assert.equal(line([{ ...edh, ...off }, { ...draft, ...off }])[0], 'Both nights are cancelled.'); assert.equal(line([edh, learn, draft].map((e) => ({ ...e, ...off })))[0], 'All 3 nights are cancelled.'); assert.equal(line([{ ...edh, ...off }])[0], 'Commander\xa0cancelled');
  assert.equal(line([ev('Commander <img src=x onerror=alert(1)>', { time: null })])[0], 'Commander\xa0(no time yet)'); assert.equal(line([])[0], 'Nothing booked. Come in anyway.');
  const today = (doors) => dayLine({ ...day, i: 0, events: [edh, draft], doors }).kids[0].kids.slice(0, 2).map((k) => k.textContent);
  assert.deepEqual([today({}), today({ over: true, line: 'Closed for tonight' })], [['Today: ', 'Commander\xa02pm, Draft\xa07pm'], ['Today: ', 'Closed for tonight']], 'R3: today is a line like the others');
  assert.deepEqual(line([edh, draft], { shut: true }), ['Closed', 'Thursday, Jan\xa014, on Events']); assert.deepEqual(line([edh, draft], { doors: { holiday: true } }), ['Hours not confirmed', 'Thursday, Jan\xa014, on Events']);
});
test('no seat number before the live one, not in the page, its data or a place this tab took', needsBuild, () => {
  const rows = N.builtIn(JSON.parse(read('dist/events/index.html').match(/id="events-data"[^>]*>(.*?)<\/script>/)[1]), tz, now), seated = rows.filter((e) => e.seats);
  assert.ok(seated.length && seated.every((e) => N.takesSeats(e) && N.seatText(e) === ''));
  N.own[seated[0].id] = [null, Date.now(), 2]; assert.equal(N.counted(rows).find((e) => e.id === seated[0].id).seats_left, null); assert.equal(N.counted([{ ...seated[0], seats: 28, seats_left: 9 }])[0].seats_left, 9, 'the live number stands where none was known'); delete N.own[seated[0].id];
  for (const f of ['dist/index.html', 'dist/events/index.html']) assert.doesNotMatch(read(f), /\d+ seats?\b|"cap":\d/, f);
});
test('Events: a ninth kind of night fits beside the slab, the way back keeps its ring off it, and with very large text the signs stand beside the date', () => {
  const css = read('src/styles/events.css'), wide = css.slice(css.indexOf('@container page (min-width: 75rem) {'));
  assert.match(wide, /\.suits:has\(button:nth-child\(9\)\) button \{[^}]*font-size: min\(1\.375rem, 1\.55cqi\); \} \.suits:has\(button:nth-child\(11\)\) button \{ gap: \.25em; font-size: min\(1\.375rem, 1\.3cqi\); \}/);
  assert.match(wide, /\.draw \{[^}]*min-height: calc\(15\.5em \+ 3\.5rem\);[^}]*padding-top: 5\.2em; \}/, 'the link has 48px and its ring under the slab at every width');
  assert.match(wide, /#this-week:not\(\[hidden\]\) ~ \.deal \{ --rise: 0em; \}/, 'a card that comes up stays under the way back');
  const phone = css.indexOf('@container page (max-width: 43.99rem)'), large = css.indexOf('@container page (max-width: 19rem) { .deal .idx:has(svg) { display: flex;'); assert.ok(phone > 0 && large > phone, 'after the rule for phones, which it changes');
});
