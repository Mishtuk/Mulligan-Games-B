// Large screens: small text grows with the page, a row's end follows its words, and today is the first day of the hours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { html, needsBuild, read } from './built.mjs';

const css = (f) => read('src/styles/' + f).replace(/\/\*[\s\S]*?\*\//g, ''), wide = (s) => s.slice(s.indexOf('@container page (min-width: 60rem)'));
const rule = (s, sel) => s.split(sel + ' {')[1]?.split('}')[0] ?? assert.fail('no rule ' + sel);

test('the root size is the browser\'s own up to 1920 wide, then grows evenly to a quarter more at 2560 and stops', () => {
  const [low, own, vw, off, top] = rule(css('site.css'), '\nhtml').match(/font-size: clamp\(([\d.]+)%, ([\d.]+)% \+ ([\d.]+)vw - ([\d.]+)px, ([\d.]+)%\)/).slice(1).map(Number);
  const root = (w, set = 16) => Math.min(Math.max(set * low / 100, set * own / 100 + w * vw / 100 - off), set * top / 100);
  assert.deepEqual([390, 1440, 1920, 2240, 2560, 3840].map((w) => root(w)), [16, 16, 16, 18, 20, 20]); assert.equal(root(1920, 24), 24, 'larger letters set in the browser stay larger');
});

test('today is the first row of the hours, on Home as on Visit', needsBuild, () => {
  for (const p of ['index.html', 'visit/index.html']) assert.deepEqual([...html(p).matchAll(/<tr data-day="?(\d)/g)].map((m) => +m[1]), [3, 4, 5, 6, 0, 1, 2], p + ' as built');
  assert.match(read('public/js/shell.js'), /of next\) for \(const tr of [^\n]*\n\s*tr\.parentNode\.append\(tr\); tr\.ariaCurrent = date === today \? 'date' : null;/, 'the seven days from today on, one after the other');
  assert.doesNotMatch(read('public/js/visit.js'), /aria-current|week\.append/, 'once, for both pages');
});

test('a night and its price keep together: on a large screen what to know about it stands behind them, not between them', () => {
  const s = css('events.css'), large = s.slice(s.indexOf('@container page (min-width: 115rem)'));
  assert.match(rule(wide(s), '#week .day'), /grid-template-columns: minmax\(22cqi, 1fr\) minmax\(0, 63\.5rem\)/); assert.match(rule(large, '#week .rows'), /grid-template-columns: minmax\(6rem, auto\) 20\.5rem 4\.5rem 6\.4rem 3rem minmax\(0, 1fr\)/, 'a fixed width for all but a long time and what comes last, so the days line up');
  assert.match(rule(large, '#week .what'), /grid-column: 2 \/ -1; display: grid; grid-template: 1fr \/ subgrid/); assert.match(rule(large, '.what > *'), /grid-column: -2/); assert.match(rule(large, '#week .row > :empty + *'), /grid-column: 3 \/ 5/, 'without a price the word takes its place');
  for (const sel of ['#week .plain', '#week .row > :is(.seat, .word)']) assert.ok(s.split(sel + ' {').some((x) => /font-size: clamp\(1\.0625rem, \.875cqi, 1\.125rem\)/.test(x.split('}')[0])), sel + ': 17px at 1920, 22px at 2560');
});

test('the day\'s own card stands in the room beside its nights, always taller than they are, also when nothing is booked', () => {
  const s = css('events.css'), large = s.slice(s.indexOf('@container page (min-width: 115rem)')), js = read('public/js/events.js'), card = rule(large, '.rows > .card');
  assert.match(s, /\n\.rows > \.card, \.again \{ display: none; \}/); assert.match(card, /display: block; position: absolute/); assert.match(card, /height: max\(47\.5em, 100% \+ 3rem\); max-height: calc\(44cqi - 29\.5rem\); aspect-ratio: 34 \/ 47\.5/, 'its lower edge lies behind the line, up to four nights');
  assert.match(js, /card = Object\.assign\(cards\[d\.i % 7\], \{ ariaHidden: true \}\)/, 'a second time only for the eye'); assert.match(js, /if \(!d\.events\.length\) \{ q\('\.rows'\)\.replaceChildren\(el\('li', 'rest', [^;]*, card\);/);
});

test('the day\'s card never reaches the name of the day, however many nights managers add', () => {
  const s = css('events.css'), large = s.slice(s.indexOf('@container page (min-width: 115rem)')), card = rule(large, '.rows > .card'), [cqi, rem] = card.match(/max-height: calc\(([\d.]+)cqi - ([\d.]+)rem\)/)?.slice(1).map(Number) ?? assert.fail('the card has no limit');
  const NAME = 18.1; // "Wednesday" at 3.8rem as measured, the longest name; "Tonight" at 5.5rem is 17.9
  for (const [page, root] of [[1842, 16], [1905, 16], [2225, 18], [2545, 20], [3425, 20]]) { // the page without its scroll bar
    const width = (page * cqi / 100 - rem * root) * 34 / 47.5, left = page * .315 + (1 - 3) * root - width; // the rows begin a gap of 1rem behind the day's column, the card ends 3rem before them
    assert.ok(left >= (NAME + .9) * root, page + ': the card begins at ' + left / root + 'rem'); }
  assert.match(rule(large, '.row:nth-child(5) ~ .card'), /height: max\(47\.5em, 100% - 1\.5rem\)/, 'from five nights on it lies there whole, clear of the line'); assert.match(rule(wide(s), '#week .day h3 .when, #week .day.today .open'), /max-width: 18\.5rem/, 'long hours wrap before it');
});

test('Star Trek: its card stops growing where its picture does, so the boxes keep their share of it', () => {
  const s = css('product.css'), px = +rule(wide(s), '.one[data-set="mtg-star-trek"]').match(/--cw: min\(30cqi, (\d+)px\)/)[1], most = +rule(s, '[data-set="mtg-star-trek"] .cut-out').match(/max-width: (\d+)px/)[1];
  assert.equal(most, 510); assert.equal(px, 34 * 16, 'as large as at 1920'); assert.ok(most / px >= .85);
});

test('two closed days share a line, and a filter leaves no line above the first night it shows', () => {
  const s = css('events.css'), large = s.slice(s.indexOf('@container page (min-width: 115rem)'));
  assert.match(rule(large, '#week'), /display: grid; grid-template-columns: auto 1fr; column-gap: 4rem/); assert.match(rule(large, '#week > :is(.shut:not(.today), .notes)'), /grid-column: auto; border: 0/);
  assert.match(rule(large, '#week .day.shut'), /display: flex; justify-content: start; gap: 1rem/, 'Closed right behind its day, and when the doors open again right behind that'); assert.match(rule(large, '#week > :is(.right, :not(.shut)) + .notes'), /grid-column: 1 \/ -1/, 'the notes stand beside one closed day only'); assert.match(rule(large, '.again'), /display: block; font: 400 1\.75rem/); assert.match(rule(large, '#week > *, #week .day:has(.again)'), /grid-column: 1 \/ -1/, 'or a filter puts the notes under that sentence');
  assert.match(read('public/js/events.js'), /if \(rest % 2\) li\.classList\.add\('right'\); else if \(large \|\| !\(list\[n \+ 1\] \?\? d\)\.shut\) li\.append\(el\('p', 'again', backOn\(d\)\)\);/, 'one without a partner says when the doors open again');
  assert.match(css('site.css'), /\.row:not\(\[hidden\]\) ~ \.row \{ border-top/); assert.doesNotMatch(css('site.css'), /\.row:first-child/);
});

test('Home, Visit and the sets\' own pages: the time and the count begin right behind the name', () => {
  const v = css('visit.css'), h = css('home.css'), p = css('product.css');
  assert.match(css('hours.css').split('@container page (min-width: 40rem)').at(-1), /^ \{[^@]*\.hours td \{ text-align: left; \}/); assert.match(rule(h.slice(h.indexOf('@container page (min-width: 88rem)')), '.hours th'), /width: 38%/);
  assert.doesNotMatch(v, /\.hours :is\(th, td\) \{[^}]*width/, 'two equal columns broke "2pm to midnight" in two on a small laptop'); assert.match(rule(wide(v), '.doors :is(.hours, .other-days, .notice)'), /width: min\(54cqi, 38rem\)/);
  assert.match(rule(v.slice(v.indexOf('@container page (min-width: 100rem)')), '.doors.doors :is(.hours, .other-days, .notice)'), /width: min\(34cqi, 38rem\)/, 'clear of the tilted card'); assert.match(rule(h, '.hours .today :is(th, td)'), /font-size: min\(2\.1rem, 2\.7cqi\)/);
  assert.match(rule(wide(v), '.hours .today :is(th, td)'), /font-size: min\(2\.6rem, 3\.65cqi\)/, 'a day with its date and "noon to midnight" on one line at 980'); assert.match(rule(v.slice(v.indexOf('@container page (min-width: 100rem)')), '.hours .today :is(th, td)'), /font-size: min\(2\.6rem, 2\.3cqi\)/, 'and at 1618');
  assert.match(rule(wide(p), '.boxes summary'), /display: flex; flex-wrap: wrap; gap: 0 1\.6rem/); assert.match(p, /@container page \(min-width: 118\.5rem\) \{ \.inside \.paper \{ display: grid/, 'narrower, the seventh count stood alone'); assert.match(rule(wide(p), '.count:has(> :nth-child(8):last-child)'), /repeat\(4, minmax\(0, 14rem\)\)/, 'eight counts are two lines of four');
});

test('Shop: Magic stands at the top of its shelf, a caption under its card, dates are regular and 22px from 1440 up', () => {
  const s = css('shop.css'), w = wide(s); assert.doesNotMatch(rule(w, '.across h2'), /align-self|padding/); assert.match(rule(w, '.on-edge .wide.wide'), /margin-left: 0/);
  assert.match(rule(w, '.shelf h2'), /clamp\(3\.6rem, 6\.4cqi, 9rem\)/, 'the other names grow up to 2560');
  assert.doesNotMatch(rule(s, '.good .date'), /font-weight/); const [, rem, cqi] = rule(w, '.good .date').match(/font-size: min\(([\d.]+)rem, ([\d.]+)cqi\)/); assert.ok(Math.min(rem * 16, (1440 - 17) * cqi / 100) >= 22);
});
