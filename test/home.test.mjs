// Home: the eight faults of order 08, one test each (the theme key and the js class are in theme.test.mjs), and what hostile data may not do.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import store from '../src/data/store.json' with { type: 'json' };
import eventsData from '../src/data/events.json' with { type: 'json' };
import games from '../src/data/games.json' with { type: 'json' };
import releases from '../src/data/releases.json' with { type: 'json' };
import { gameId } from '../src/lib/events.js';
import { doors, openState, toWeek } from '../src/lib/hours.js';
import { jsonBlock, LOGO } from '../src/lib/site.js';
import { asRow, builtIn, champLine, champRows, inDates, isOld, joins, outside, sevenDays, tonight } from '../src/lib/nights.js';
import { suitOf } from '../public/js/art.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const TZ = store.timezone, week = toWeek(store.hours);
const row = (date, time, title, more = {}) => ({ id: title, date, time, game: 'magic', title, fee_cents: null, seats: null, seats_left: null, signup_url: '', cancelled: 0, ...more });
const built = { weekly: eventsData.weekly.map((e) => ({ ...e, game: gameId(e.game) })), oneoffs: eventsData.oneoffs.map((e) => ({ ...e, game: gameId(e.game) })) };
const at = (s) => new Date(s); // 15:00Z is 10am in Warminster in winter

test('fault 1: the doors open at the usual time or for the first timed event, whichever is earlier', () => {
  const sat = week[6], mon = week[1], noon = row('', '12:00', 'Cup');
  assert.deepEqual([doors(sat).open, doors(sat).line], ['14:00', 'Open 2pm to midnight']);
  assert.deepEqual([doors(sat, [noon]).open, doors(sat, [noon]).line], ['12:00', 'Open noon to midnight']);
  assert.equal(doors(sat, [row('', '18:00', 'Draft')]).open, '14:00', 'a later event changes nothing');
  assert.equal(doors(sat, [{ ...noon, cancelled: 1 }]).open, '14:00', 'nor does a cancelled one');
  assert.equal(doors(sat, [row('', null, 'Cup')]).open, '14:00', 'nor one without a time');
  assert.deepEqual([doors(mon, [noon]).close, doors(mon, [noon]).line], [null, 'Open from noon for Cup'], 'closed day: no closing time is made up');
  assert.equal(doors(mon, [row('', null, 'Cup')]).line, 'Cup, time to be announced');
  assert.equal(doors(mon, [{ ...noon, cancelled: 1 }]).line, 'Closed');
});

test('fault 1: header, hero, list and cards say the same on the day of a noon championship', () => {
  const now = at('2027-02-20T15:00:00Z'), rows = builtIn(built, TZ, now), days = sevenDays(rows, week, TZ, now);
  assert.equal(openState(week, TZ, now, rows).text, 'Opens today noon');
  assert.equal(openState(week, TZ, at('2027-02-20T17:30:00Z'), rows).text, 'Open now, until midnight');
  assert.equal(days[0].doors.line, 'Open noon to midnight');
  assert.match(tonight(days, 600).say, /^Not-So-Pauper Championship today at.noon$/);
  const monday = [row('2027-01-11', '12:00', 'Cup')], m = (z, r = monday) => { const s = openState(week, TZ, at(z), r); return [s.open, s.text]; };
  assert.deepEqual(m('2027-01-11T15:00:00Z'), [false, 'Open today from noon for Cup']);
  assert.deepEqual(m('2027-01-11T18:00:00Z'), [true, 'Open today from noon for Cup']);
  assert.deepEqual(m('2027-01-11T15:00:00Z', [row('2027-01-11', null, 'Cup')]), [false, 'Cup today, time to be announced']);
  assert.deepEqual(m('2027-01-10T04:30:00Z', []), [true, 'Open now, until midnight']);
  assert.deepEqual(m('2027-01-11T03:30:00Z'), [false, 'Opens Mon noon'], 'after closing on Sunday');
  const on = sevenDays(monday, week, TZ, at('2027-01-11T18:00:00Z'));
  assert.equal(tonight(on, 780).say, 'Cup is on now', 'a Monday with an event never says "we rest"');
});

test('two events at the same time keep their places when live data arrives', () => {
  const now = at('2026-12-26T20:30:00Z'), rows = builtIn(built, TZ, now), ids = (r) => sevenDays(r, week, TZ, now).map((d) => d.events.map((e) => e.id));
  assert.deepEqual(ids(rows), ids([...rows].reverse()));
});

test('fault 2: championship cards follow live data for 28 days and the built list after that', () => {
  const one = (id, date, more) => ({ id, date, time: '12:00', title: id, game: 'magic', fee: 15, cap: null, signup: 'https://topdeck.gg/x', ...more });
  const list = [one('near', '2027-02-20'), one('hidden', '2027-02-25'), one('far', '2027-06-01'), one('old', '2027-01-02')], today = '2027-02-03';
  const live = [{ ...asRow(list[0], '2027-02-20'), cancelled: 1 }];
  assert.deepEqual(champRows(list, today, null).map((e) => e.id), ['near', 'hidden', 'far'], 'no live data: the built list');
  const rows = champRows(list, today, live); assert.deepEqual(rows.map((e) => e.id), ['near', 'far'], 'missing from live inside 28 days: hidden');
  assert.deepEqual(champLine(rows[0]), { facts: 'Starts at noon, $15', word: 'Cancelled', href: null });
  assert.equal(champLine(rows[1]).href, 'https://topdeck.gg/x');
  assert.deepEqual(champRows(list, today, [{ ...asRow(list[2], '2027-06-01'), cancelled: 1 }]).map((e) => e.cancelled), [1], 'a later date follows its live row too');
  assert.deepEqual(champRows([one('edge', '2027-03-03')], today, []).length, 1, 'day 28 is past the end of the live list');
});

test('fault 3: Home carries the mark, and clears it on the last line of its script', () => {
  assert.match(read('src/pages/index.astro'), /<Base wait /);
  assert.match(read('public/js/home.js').trimEnd().split('\n').at(-1), /^delete document\.documentElement\.dataset\.wait;/);
});

test('fault 4: nothing newer than Safari 16.4; the spring has a plain fallback; no leaning cards on touch screens', () => {
  for (const f of ['api', 'art', 'cards', 'hand', 'home', 'hours', 'nights', 'rel-logic', 'releases', 'shell', 'stage', 'theme', 'theme-init', 'week']) {
    assert.doesNotMatch(read(`public/js/${f}.js`), /\bgroupBy\(|withResolvers|Promise\.try|\.(?:union|intersection|difference|isSubsetOf)\(|RegExp\.escape|Iterator\.|startViewTransition\(/, f);
  }
  const css = read('src/styles/site.css'), i = css.indexOf('linear(');
  assert.match(css, /--spring: cubic-bezier\(\.2,1\.3,\.4,1\);/);
  assert.ok(css.lastIndexOf('@supports', i) > css.lastIndexOf('--spring: cubic-bezier', i) && css.replace(/@supports[^\n]*/g, '').indexOf('linear(0') < 0, 'linear() only inside @supports');
  assert.match(read('public/js/hand.js'), /touch = matchMedia\('\(pointer: coarse\)'\)[\s\S]*touch\.matches && FLAT/);
});

test('fault 5: every game in games.json gets its own suit', () => {
  const suits = games.filter((g) => g.id !== 'other').map((g) => suitOf({ game: g.id, title: 'Game night' }));
  assert.equal(new Set(suits).size, suits.length, suits.join()); assert.ok(!suits.includes(suitOf({ game: 'other', title: 'Game night' })), 'and never the one for "other"');
  for (const e of [...built.weekly, ...built.oneoffs]) assert.ok(games.some((g) => g.id === e.game), `${e.id}: ${e.game}`);
});

test('fault 6: the holiday line is data with dates', () => {
  assert.deepEqual(store.notice, { text: 'Holiday hours are not confirmed. Check our Instagram before you travel.', from: '2026-12-24', until: '2027-01-01' });
  assert.deepEqual(['2026-12-23', '2026-12-24', '2027-01-01', '2027-01-02'].map((d) => inDates(store.notice, d)), [false, true, true, false]);
});

test('fault 7: the aside is data; Home starts over on a new store date or after an hour', () => {
  assert.equal(releases.find((r) => r.id === 'riftbound-legacy').aside, 'The cat can’t wait either.'); assert.doesNotMatch(read('public/js/stage.js'), /The cat|ASIDE/);
  assert.equal(isOld(at('2026-12-26T20:00:00Z'), at('2026-12-26T20:59:00Z'), TZ), false);
  assert.equal(isOld(at('2026-12-26T20:00:00Z'), at('2026-12-26T21:00:00Z'), TZ), true);
  assert.equal(isOld(at('2026-12-27T04:50:00Z'), at('2026-12-27T05:01:00Z'), TZ), true, 'midnight in Warminster');
  assert.equal(isOld(at('2026-12-26T23:50:00Z'), at('2026-12-27T00:10:00Z'), TZ), false, 'midnight in UTC is not a new day');
  for (const f of fs.readdirSync(path.join(root, 'public/js'))) if (f !== 'home.js') assert.doesNotMatch(read('public/js/' + f), /isOld\(at|location\.reload\(\).*onLine/, f);
  assert.match(read('public/js/home.js'), /navigator\.onLine && isOld\([^)]*\(\), tz\)\) location\.reload\(\)/);
});

test('hostile data: only http(s) sign-up links, text stays text, no data block can be closed early', () => {
  for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//evil.example', '/x']) {
    const e = row('2027-01-01', '18:00', 'x', { signup_url: u }); assert.equal(outside(e), null, u); assert.ok(!joins(e) || !champLine(e).href.includes('alert'), u);
  }
  assert.equal(jsonBlock({ t: '</script><img src=x onerror=alert(1)>' }).includes('<'), false);
  assert.deepEqual(JSON.parse(jsonBlock({ t: '</script>' })), { t: '</script>' });
  for (const f of ['cards', 'hand', 'home', 'nights', 'shell', 'stage', 'week', 'art']) assert.doesNotMatch(read(`public/js/${f}.js`), /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, f);
  for (const f of ['src/layouts/Base.astro', 'src/pages/index.astro']) for (const m of read(f).matchAll(/set:html=\{(\w+)/g)) assert.equal(m[1], 'jsonBlock', f);
});

test('built Home: head, data blocks and the page that shows with scripts off', { skip: !fs.existsSync(path.join(root, 'dist/index.html')) }, () => {
  const h = read('dist/index.html'), block = (id) => JSON.parse(h.match(new RegExp(`id="${id}">(.*?)</script>`))[1]);
  assert.match(h, /<html lang="en" data-theme="dark" data-wait>/);
  assert.deepEqual([...h.matchAll(/<link rel="preload" href="([^"]+)"/g)].map((m) => m[1]), ['/fonts/protest-strike.woff2', '/fonts/familjen-grotesk.woff2']);
  assert.ok(fs.existsSync(path.join(root, 'public', LOGO.path)));
  assert.doesNotMatch(h.replace(/<script type="application\/(?:ld\+)?json"[^>]*>[\s\S]*?<\/script>/g, ''), /<script(?![^>]*\ssrc=)|<style\b|\sstyle="|\son[a-z]+="|\/design\/site|"\/public\//);
  assert.deepEqual(block('hours-data').hours, store.hours); assert.ok(block('hours-data').dated.every((e) => e.date && e.title));
  assert.ok(block('events-data').weekly.length && block('releases-data').length);
  assert.equal((h.slice(0, h.indexOf('<template')).match(/<li class="day/g) || []).length, 7); assert.match(h, /<span id="notice" data-from="2026-12-24" data-until="2027-01-01" hidden/);
});
