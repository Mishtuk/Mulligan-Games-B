// Home: the eight faults of order 08 and the six fixes of 08b, one test each (the theme key and the js class are in theme.test.mjs), and what hostile data may not do.
// The stage's fixed lists read sets-2026-12.json, the ten sets of December 2026, frozen so that a set added to releases.json or taken out changes no list here. Do not update it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import store from '../src/data/store.json' with { type: 'json' };
import eventsData from '../src/data/events.json' with { type: 'json' };
import games from '../src/data/games.json' with { type: 'json' };
import releases from '../src/data/releases.json' with { type: 'json' };
import ten from './sets-2026-12.json' with { type: 'json' };
import { gameId } from '../src/lib/events.js';
import { addDays, doors, inDates, openState, toWeek, zoned } from '../src/lib/hours.js';
import { jsonBlock, LOGO } from '../src/lib/site.js';
import { asRow, backOn, builtIn, champLine, champRows, isOld, joins, outside, seatWord, sevenDays, state, stateWord, tonight } from '../src/lib/nights.js';
import { suitOf } from '../public/js/art.js';
import { needsBuild, walk } from './built.mjs';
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
  for (const none of [null, undefined, false]) assert.deepEqual(champRows(list, today, none).map((e) => e.id), ['near', 'hidden', 'far'], 'no live data: the built list'); // false = it failed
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
  for (const f of ['404', 'api', 'art', 'calendar', 'cards', 'events', 'form-state', 'forms', 'hand', 'home', 'items', 'outcome', 'product', 'sell', 'shop', 'singles', 'visit', 'rules', 'hours', 'nights', 'releases', 'shell', 'stage', 'theme', 'theme-init', 'week']) {
    assert.doesNotMatch(read(`public/js/${f}.js`), /\bgroupBy\(|withResolvers|Promise\.try|\.(?:union|intersection|difference|isSubsetOf)\(|RegExp\.escape|\burl\.size|Iterator\./, f); if (f !== 'theme') assert.doesNotMatch(read(`public/js/${f}.js`), /startViewTransition/, f);
  }
  assert.match(read('public/js/theme.js'), /const can = !!document\.startViewTransition && CSS\.supports\('selector\(:active-view-transition\)'\);.*\n(?:.*\n){2}.*if \(mid \|\| calm\.matches \|\| !can\) return f\(\);/, 'an older browser changes at once');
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

test('fault 6 and fix 3: holiday line, and no page prints usual hours for a date inside it', () => {
  assert.deepEqual(store.notice, { text: 'Hours from Dec 24 to Jan 1 are not confirmed. Check our Instagram before you travel.', from: '2026-12-24', until: '2027-01-01' });
  assert.deepEqual(['2026-12-23', '2026-12-24', '2027-01-01', '2027-01-02'].map((d) => inDates(store.notice, d)), [false, true, true, false]);
  const H = 'Holiday hours: check first', LINE = 'Hours not confirmed', v = (z) => home(z, undefined, store.notice);
  const wed = v('2026-12-23T16:00:00Z'); assert.deepEqual([wed.header, wed.days[0].doors.line, wed.days[1].doors.line, wed.days[5].doors.line], [[false, 'Opens today 2pm'], 'Open 2pm to 10pm', LINE, 'Closed'], 'a usual closed day stays Closed');
  const late = v('2026-12-24T03:30:00Z'); assert.deepEqual([late.header, late.say, late.more], [[false, 'Closed for tonight'], 'Closed for tonight', 'Thursday’s hours are not confirmed. Check first.'], 'the night before does not promise 2pm');
  for (const z of ['2026-12-25T22:30:00Z', '2026-12-26T03:30:00Z']) { const d = v(z); assert.deepEqual([d.header, d.say, d.go], [[false, H], 'Check today’s hours first', undefined], z); assert.ok(d.days[0].events.every((e) => state(e, true, d.min, d.days[0].doors) !== 'on')); }
  assert.deepEqual(v('2026-12-28T17:00:00Z').header, [false, 'Closed today']); assert.deepEqual(v('2027-01-02T20:00:00Z').header, [true, 'Open now, until midnight']);
  for (const z of ['2026-12-20T18:00:00Z', '2026-12-23T16:00:00Z', '2026-12-25T22:30:00Z', '2026-12-28T17:00:00Z']) assert.ok(v(z).days.every((d) => !inDates(store.notice, d.date) || !/\d(am|pm)|noon|midnight/.test(d.doors.line + d.doors.text + backOn({ back: d }))), z);
});

// What header and hero say at a moment. rows: the built list, or those given. typed: dates with their own hours.
function home(z, rows = builtIn(built, TZ, at(z)), holiday = null, typed = []) {
  const s = openState(week, TZ, at(z), rows, holiday, typed), days = sevenDays(rows, week, TZ, at(z), holiday, typed), { min } = zoned(TZ, at(z)), t = tonight(days, min);
  return { header: [s.open, s.text], days, min, say: t.say.replace(/\s/g, ' '), more: t.more, go: t.go, event: t.event };
}

// The built rows as /api/live sends them when these dates are typed.
const shutRows = (z, typed) => builtIn(built, TZ, at(z)).map((e) => { const d = typed.find((x) => x.date === e.date); return { ...e, cancelled: d && (!d.open || (e.time && (e.time < d.open || e.time >= d.close))) ? 1 : 0 }; });

test('a typed day wins over the weekly hours and the holiday dates: header, hero, card, list and table', () => {
  const xmas = { date: '2026-12-25', open: null, close: null }, eve = { date: '2026-12-24', open: '12:00', close: '17:00' }, v = (z, typed) => home(z, shutRows(z, typed), store.notice, typed);
  const shut = v('2026-12-25T17:00:00Z', [xmas, { date: '2026-12-26', open: '10:00', close: '24:00' }]), [d] = shut.days; // Friday, usually open
  assert.deepEqual([shut.header, shut.say, shut.go, d.shut, d.rest, d.doors.line, d.hours], [[false, 'Opens Sat 10am'], 'Closed today', undefined, true, 'Closed today', 'Closed', null]);
  assert.deepEqual(v('2026-12-25T17:00:00Z', [xmas]).header, [false, 'Closed today'], 'the next day is not confirmed');
  assert.match(shut.more, /^Back on Saturday at 10am\. .*Both nights are cancelled\.$/); assert.ok(d.events.length && d.events.every((e) => state(e, true, shut.min, d.doors) === 'off'));
  assert.equal(v('2026-12-24T01:00:00Z', [xmas]).days[2].rest, 'Closed', 'seen from two days before');
  const noon = (z) => v(z, [eve]); // Thursday, usually 2pm to 10pm
  assert.deepEqual([noon('2026-12-24T16:00:00Z').header, noon('2026-12-24T17:00:00Z').header, noon('2026-12-24T21:59:00Z').header], [[false, 'Opens today noon'], [true, 'Open now, until 5pm'], [true, 'Open now, until 5pm']]);
  const day = noon('2026-12-24T18:00:00Z'); assert.deepEqual([day.say, day.days[0].doors.text, day.days[0].hours.close, day.days[0].shut], ['Open today', 'noon to 5pm', '17:00', false]); assert.match(day.more, /Nothing else is booked\. Come in anyway\.$/);
  for (const z of ['2026-12-24T22:00:00Z', '2026-12-25T00:30:00Z']) { const h = noon(z); assert.deepEqual([h.header, h.say, h.days[0].doors.line], [[false, 'Closed for tonight'], 'Closed for tonight', 'Closed for tonight'], z); }
  const late = [row('2026-12-24', '19:00', 'Not cancelled')]; // rows older than the typed day still never stretch it
  assert.deepEqual([openState(week, TZ, at('2026-12-25T00:30:00Z'), late, null, [eve]).text, sevenDays([row('2026-12-24', '10:00', 'Early')], week, TZ, at('2026-12-24T13:00:00Z'), null, [eve])[0].doors.open], ['Opens Fri 2pm', '12:00']);
  const mon = home('2027-01-11T18:00:00Z', [], null, [{ date: '2027-01-11', open: '12:00', close: '24:00' }]); assert.deepEqual([mon.header, mon.days[0].shut, mon.say], [[true, 'Open now, until midnight'], false, 'Open today'], 'a usual closed day can be opened');
  const away = Array.from({ length: 8 }, (_, i) => ({ date: '2027-01-' + (11 + i), open: null, close: null })), gone = home('2027-01-11T18:00:00Z', [], null, away); assert.deepEqual([gone.header, gone.more], [[false, 'Closed'], 'Back on Wednesday at 2pm.']);
});

test('the holiday line stays while a listed day in its range is not typed; usual closed days need no typing', () => {
  const z = '2026-12-28T17:00:00Z', open = (date) => ({ date, open: '14:00', close: '22:00' }), left = (typed) => home(z, undefined, store.notice, typed).days.filter((d) => d.doors.holiday).map((d) => d.date); // a Monday
  assert.deepEqual(left([]), ['2026-12-30', '2026-12-31', '2027-01-01']); assert.deepEqual(left(['2026-12-30', '2027-01-01'].map(open)), ['2026-12-31']); assert.deepEqual(left(['2026-12-30', '2026-12-31', '2027-01-01'].map(open)), []);
  assert.match(read('public/js/shell.js'), /#notice'\)\?\.toggleAttribute\('hidden', !next\.some\(\(d\) => d\.doors\.holiday\)\)/);
});

test('a night on a date with unconfirmed hours says "Check first"; Cancelled and an outside sign-up link stay', () => {
  const rows = [row('2026-12-25', '19:00', 'Draft', { seats: 8, fee_cents: 2000 }), row('2026-12-25', '18:00', 'Walk-in'), row('2026-12-25', '19:00', 'Cup', { signup_url: 'https://topdeck.gg/x' }), row('2026-12-25', '19:00', 'Off', { cancelled: 1 })];
  const words = (z, typed) => { const h = home(z, rows, store.notice, typed), d = h.days.find((x) => x.date === '2026-12-25'); return Object.fromEntries(d.events.map((e) => { const s = state(e, !d.i, h.min, d.doors); return [e.title, stateWord(e, s) ?? seatWord(e)]; })); };
  for (const z of ['2026-12-23T17:00:00Z', '2026-12-25T17:00:00Z']) assert.deepEqual(words(z), { 'Walk-in': 'Check first', Cup: 'Register on TopDeck', Draft: 'Check first', Off: 'Cancelled' }, z);
  assert.deepEqual(words('2026-12-26T00:30:00Z'), { 'Walk-in': 'Check first', Cup: 'Check first', Draft: 'Check first', Off: 'Cancelled' }, 'started: never "Started earlier"');
  assert.deepEqual(words('2026-12-25T17:00:00Z', [{ date: '2026-12-25', open: '14:00', close: '24:00' }]), { 'Walk-in': 'Just come in', Cup: 'Register on TopDeck', Draft: 'Hold a seat', Off: 'Cancelled' }, 'typed hours are confirmed hours');
});

test('weeks are counted in dates: four calls list 28 different days in a row across both clock changes', () => {
  for (const [z, first, lost] of [['2027-03-06T04:30:00Z', '2027-03-05', '2027-03-19'], ['2027-10-30T04:20:00Z', '2027-10-30', '2027-11-07']]) {
    const now = at(z), rows = builtIn(built, TZ, now), days = [0, 7, 14, 21].flatMap((from) => sevenDays(rows, week, TZ, now, null, [], from));
    assert.deepEqual(days.map((d) => d.date), Array.from({ length: 28 }, (_, i) => addDays(first, i).date)); assert.deepEqual(days.map((d) => d.i), days.map((_, i) => i));
    const day = days.find((d) => d.date === lost); assert.ok(day.events.length && day.events.every((e) => e.date === lost)); assert.ok(days.every((d) => d.back?.date > d.date));
  }
});

test('stage: sets with a picture first, then the nearest date; six at most (D24)', async () => {
  globalThis.document ??= { getElementById: () => null }; const { pickStage } = await import('../public/js/stage.js');
  const on = (today) => pickStage(ten, today).sets.map((r) => r.id);
  assert.deepEqual(on('2026-12-22'), ['one-piece-st37-38', 'hololive-diva-fever', 'mtg-star-trek', 'pokemon-delta-reign', 'riftbound-legacy', 'hololive-volume-vortex']);
  assert.deepEqual(on('2026-12-25'), ['one-piece-st37-38', 'mtg-star-trek', 'pokemon-delta-reign', 'riftbound-legacy', 'mtg-nauctis', 'hololive-volume-vortex']);
  for (const d of ['2027-01-28', '2027-01-29', '2027-02-01', '2027-02-04']) assert.ok(on(d).includes('mtg-nauctis'), d + ': on the stage from its prerelease until it is out');
  assert.deepEqual(on('2027-02-05'), ['mtg-nauctis', 'riftbound-legacy', 'hololive-bouncer-bound', 'one-piece-st37-38', 'mtg-star-trek', 'hololive-volume-vortex']);
  assert.deepEqual(on('2027-02-12'), ['mtg-nauctis', 'riftbound-legacy', 'hololive-bouncer-bound', 'one-piece-eb06', 'one-piece-st37-38', 'hololive-volume-vortex']);
});

test('fix 1: from closing time nothing is on or open to join, but for what starts after it', () => {
  for (const z of ['2026-12-17T03:00:00Z', '2026-12-17T03:30:00Z', '2026-12-17T04:30:00Z']) { // Wednesday 10pm, 10:30pm, 11:30pm
    const h = home(z); assert.deepEqual([h.header, h.say, h.more, h.go, h.event], [[false, 'Opens Thu 2pm'], 'Closed for tonight', 'Back on Thursday at 2pm. EDH Open Play at 5pm.', undefined, null], z);
    assert.ok(h.days[0].events.every((e) => state(e, true, h.min, h.days[0].doors) === 'past')); assert.equal(h.days[0].doors.line, 'Closed for tonight');
  }
  assert.equal(home('2026-12-17T02:59:00Z').say, 'Open until 10pm', 'the night with a fee began at 7pm');
  const jan = home('2027-01-04T03:30:00Z'), cup = jan.days[0].events.find((e) => !e.time); assert.ok(cup); assert.equal(state(cup, true, jan.min, jan.days[0].doors), 'past', 'no time: it ends at closing');
  assert.equal(jan.more, 'Back on Wednesday at 2pm with Commander Open Play.', '"with" only when both times match');
  const late = home('2027-01-14T03:30:00Z', [row('2027-01-13', '19:00', 'Early'), row('2027-01-13', '23:00', 'Midnight Release')]); // open till 10pm, one starts at 11pm
  assert.match(late.say, /^Midnight Release tonight at 11$/); assert.deepEqual(late.days[0].events.map((e) => state(e, true, late.min, late.days[0].doors)), ['past', 'free']);
  const two = [row('2027-01-11', '12:00', 'Cup'), row('2027-01-11', '15:00', 'Draft'), row('2027-01-11', '20:00', 'Gone', { cancelled: 1 })]; // a Monday: over four hours after 3pm
  assert.deepEqual([home('2027-01-11T23:59:00Z', two).header[0], home('2027-01-11T23:59:00Z', two).say], [true, 'Draft is on now']);
  assert.deepEqual([home('2027-01-12T00:00:00Z', two).header, home('2027-01-12T00:00:00Z', two).say], [[false, 'Opens Wed 2pm'], 'Closed for tonight']);
});

test('fix 2: closed days, the day after them that opens, and a Monday whose only event is cancelled', () => {
  const mon = home('2026-12-14T17:00:00Z'); assert.deepEqual(mon.days.map((d) => d.shut), [true, true, false, false, false, false, false]); assert.equal(mon.days.find((d) => !d.shut).name, 'Wednesday');
  const off = home('2027-01-11T15:00:00Z', [row('2027-01-11', '12:00', 'Cup', { cancelled: 1 })]);
  assert.deepEqual([off.days[0].shut, off.header, off.say, off.more], [true, [false, 'Opens Wed 2pm'], 'Mondays we rest', 'Back on Wednesday at 2pm. Cup is cancelled.']); assert.deepEqual(off.days[0].off, ['Cup is cancelled.']);
  const wed = home('2027-01-13T15:00:00Z', [row('2027-01-13', '19:00', 'Cup', { cancelled: 1 })]); assert.equal(wed.days[0].shut, false, 'a usual open day stays open'); assert.deepEqual(wed.header, [false, 'Opens today 2pm']); assert.equal(wed.go, true);
  const js = read('public/js/events.js'); assert.match(js, /week\.find\(\(d\) => !d\.shut\)/); assert.match(js, /'Tomorrow'/); assert.match(js, /'Closed too' : d\.i \? 'Closed' : 'Closed today'/);
});

test('fix 4: the hand has its own hidden h2, before the first card heading', () => {
  const s = read('src/pages/index.astro'), i = s.indexOf('<h2 class="vh needs-js">Your hand</h2>');
  assert.ok(i > s.indexOf('<h1') && i < s.indexOf('class="hand-wrap')); assert.match(read('tools/a11y-check.mjs'), /drawnProbe/);
});

test('fix 5: every picture a script adds gets its width and height from the data', async () => {
  globalThis.document ??= { getElementById: () => null }; const { pic } = await import('../public/js/cards.js');
  for (const p of releases.flatMap((r) => [r.image, r.product]).filter(Boolean)) { const a = pic(p); assert.ok(a.width > 0 && a.height > 0); assert.deepEqual([a.width, a.height], [p.width, p.height]); }
});

test('fix 6: the contrast check reads header and footer too', () => {
  assert.equal(read('tools/a11y-check.mjs').split("querySelectorAll('header *, main *, footer *')").length, 4, 'made transparent, put back, measured');
});

test('fault 7: the aside is data; Home starts over on a new store date or after an hour', () => {
  assert.equal(releases.find((r) => r.id === 'riftbound-legacy').aside, 'The cat can’t wait either.'); assert.doesNotMatch(read('public/js/stage.js'), /The cat|ASIDE/);
  assert.equal(isOld(at('2026-12-26T20:00:00Z'), at('2026-12-26T20:59:00Z'), TZ), false);
  assert.equal(isOld(at('2026-12-26T20:00:00Z'), at('2026-12-26T21:00:00Z'), TZ), true);
  assert.equal(isOld(at('2026-12-27T04:50:00Z'), at('2026-12-27T05:01:00Z'), TZ), true, 'midnight in Warminster');
  assert.equal(isOld(at('2026-12-26T23:50:00Z'), at('2026-12-27T00:10:00Z'), TZ), false, 'midnight in UTC is not a new day');
  for (const f of fs.readdirSync(path.join(root, 'public/js')).filter((x) => x.endsWith('.js'))) if (f !== 'home.js') assert.doesNotMatch(read('public/js/' + f), /isOld\(at|location\.reload\(\).*onLine/, f);
  assert.match(read('public/js/home.js'), /navigator\.onLine && isOld\([^)]*\(\), tz\)\) location\.reload\(\)/);
});

test('hostile data: only http(s) sign-up links, text stays text, no data block can be closed early', () => {
  for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//evil.example', '/x']) {
    const e = row('2027-01-01', '18:00', 'x', { signup_url: u }); assert.equal(outside(e), null, u); assert.ok(!joins(e) || !champLine(e).href.includes('alert'), u);
  }
  assert.equal(jsonBlock({ t: '</script><img src=x onerror=alert(1)>' }).includes('<'), false);
  assert.deepEqual(JSON.parse(jsonBlock({ t: '</script>' })), { t: '</script>' });
  const code = ['public/js', 'src'].flatMap((d) => walk(path.join(root, d))).filter((f) => /\.(?:js|astro)$/.test(f)); assert.ok(code.length > 60);
  for (const f of code) {
    const s = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(s, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|setHTML|DOMParser|\beval\(|new Function/, f);
    for (const m of s.matchAll(/set:html\s*=\s*(.{11})/g)) assert.equal(m[1], '{jsonBlock(', f);
  }
});

test('built Home: head, data blocks and the page that shows with scripts off', { skip: !fs.existsSync(path.join(root, 'dist/index.html')) }, () => {
  const h = read('dist/index.html'), block = (id) => JSON.parse(h.match(new RegExp(`id="${id}">(.*?)</script>`))[1]);
  assert.match(h, /<html lang="en" data-theme="dark" data-wait>/);
  assert.deepEqual([...h.matchAll(/<link rel="preload" href="([^"]+)"/g)].map((m) => m[1]), ['/fonts/protest-strike.woff2', '/fonts/familjen-grotesk.woff2']);
  assert.ok(fs.existsSync(path.join(root, 'public', LOGO.path)));
  assert.doesNotMatch(h.replace(/<script type="application\/(?:ld\+)?json"[^>]*>[\s\S]*?<\/script>/g, ''), /<script(?![^>]*\ssrc=)|<style\b|\sstyle="|\son[a-z]+="|\/design\/site|"\/public\//);
  assert.deepEqual(block('hours-data').hours, store.hours); assert.ok(block('hours-data').dated.every((e) => e.date && e.title));
  assert.ok(block('events-data').weekly.length && block('releases-data').length);
  assert.equal((h.slice(0, h.indexOf('<template')).match(/<li class="day/g) || []).length, 7); assert.equal(h.includes('id="notice"'), zoned(TZ).date <= store.notice.until); assert.deepEqual(block('hours-data').holiday, { from: '2026-12-24', until: '2027-01-01' });
});

test('D36: one Instagram line on Home and Events, each of its first two sentences on its own, and no line without them', needsBuild, () => {
  for (const f of ['index.html', 'events/index.html']) {
    const h = fs.readFileSync(path.join(root, 'dist', f), 'utf8'), all = [...h.matchAll(/<p class="check">([\s\S]*?)<\/p>/g)]; assert.equal(all.length, 1, f);
    const words = all[0][1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(), notice = zoned(TZ).date <= store.notice.until ? 'Hours from Dec 24 to Jan 1 are not confirmed. ' : '';
    assert.equal(words, 'Nights can change. ' + notice + 'Check our Instagram before you travel.', f); assert.match(all[0][1], /<span id="check">Nights can change\. <\/span>/);
  }
  assert.match(read('src/styles/site.css'), /\.check:not\(:has\(> span:not\(\[hidden\]\)\)\) \{ display: none; \}/);
});

test('15c: words on a day card are 16px or more; a back is orange without its drawing; a closed card has its number clear of the next one; today does not repeat the hours', () => {
  const site = read('src/styles/site.css'), home = read('src/styles/home.css');
  assert.match(site, /\.note, \.ev \{[^}]*font-size: max\([\d.]+em, 1rem\)/); assert.match(site, /\n?\.foot \{[^}]*font-size: max\([\d.]+em, 1rem\)/);
  for (const css of [site, home]) assert.doesNotMatch(css, /\.(?:note|ev|foot)\b[^{}]*\{[^}]*font-size: max\([^)]*, *\.\d+rem\)/);
  assert.match(site, /\n\.back \{[^}]*background: repeating-conic-gradient\(#f58b4c /); assert.match(site, /\.face, \.back \{[^}]*background: var\(--g\) padding-box/);
  assert.match(site, /\.tag b \{[^}]*width: min-content/); assert.match(home, /\.hand \.night:first-child \.foot:not\(:has\(a\)\) \{ display: none; \}/);
});

test('S1: under a sliding thumb the other cards go down, no card goes up over the words; the hero\'s small line is a box, so no button stands in its second line', () => {
  const home = read('src/styles/home.css'); assert.match(home, /\.hand:has\(\.thumb\) \.card:not\(\.up, \.thumb\) \{ --lift: 3\.5em; \}/); assert.doesNotMatch(home, /--lift: -/);
  assert.match(home, /\.say-more \{ [^}]*display: inline-block; margin-right: 2rem; \}/);
});

test('D45: a card comes up only under a real pointer, and under reduced motion it stays where it is', () => {
  for (const f of fs.readdirSync('src/styles')) { // taken out of every (hover: hover), nothing is left that lifts a card
    let css = read('src/styles/' + f).replace(/\/\*[\s\S]*?\*\//g, ''), m; const lifts = /--pop: 1|:hover[^{}]*\{[^}]*(?:--lift|translate|rotate)/;
    while ((m = /@media \(hover: hover\)[^{]*\{/.exec(css))) { let end = m.index + m[0].length, open = 1; for (; open; end++) open += { '{': 1, '}': -1 }[css[end]] ?? 0; css = css.slice(0, m.index) + css.slice(end); }
    assert.doesNotMatch(css, lifts, f); if (f !== 'site.css') assert.doesNotMatch(css, /\.turn[^{},]*\{[^}]*\b(?:translate|rotate|scale):/, f + ': only site.css moves .turn, or the line under reduced motion does not reach it');
  }
  const site = read('src/styles/site.css'), up = site.indexOf('@media (hover: hover) { .card.card:is(:hover'), still = site.indexOf('@media (prefers-reduced-motion: reduce) { .turn, .jump::before { translate: none; rotate: none; scale: none; }');
  assert.ok(up > 0 && still > up, 'the pop-up, and after it the line that stops it');
});

test('15c: the stage keeps rays under the key art, and the card that travels is no second link to a screen reader', () => {
  const js = read('public/js/stage.js'); assert.match(js, /stand\.setAttribute\('aria-hidden', true\)/); assert.doesNotMatch(js, /window svg'\)\.remove/); assert.match(js, /draw\(q\('\.window svg'\), \[\['g-rays'\]\]\)/);
});

test('R1: the words above the hand answer at once, Mulligan riffles once, and a press during a deal ends it', () => {
  const js = read('public/js/hand.js'), deal = js.slice(js.indexOf('async function deal('), js.indexOf('// Fresh cards'));
  assert.ok(deal.indexOf('name();') > 0 && deal.indexOf('name();') < deal.indexOf('await'), 'the line moves before the first wait');
  assert.match(js, /'click', \(\) => deal\(i\)\)/, 'a word deals without a riffle'); assert.match(js, /deal\(\(now \+ 1\) % hands\.length, !busy\)/); assert.match(deal, /if \(riffle\) \{ pile\(from, \.36/); assert.equal(deal.match(/\.36/g).length, 1); assert.doesNotMatch(deal, /\bfor \(|\bwhile \(/);
  assert.equal(deal.match(/await late\([^;]*\)\) return;/g).length, deal.match(/await /g).length, 'after every wait it looks whether a newer press has taken over');
});

test('R1: quiet links answer the pointer, the focus and a press; under reduced motion only their line or colour changes', () => {
  const site = read('src/styles/site.css'), shared = read('src/styles/shared.css');
  assert.match(site, /\n@media \(hover: hover\) \{ :root :is\(a, button\):is\(:hover, :focus-visible\) \{ text-decoration-thickness: \.16em; \}/); assert.match(site, /\.theme:hover \{ outline:/); assert.match(read('src/styles/home.css'), /\.pause:is\(:hover, :focus-visible\) \{ text-decoration-line: underline; text-decoration-color: currentColor; \}/);
  assert.match(shared, /\.cal:is\(:hover, :focus-visible\) svg \{ fill:/); assert.ok(shared.indexOf('.tick label:hover span { background:') > 0 && shared.indexOf('.tick label:hover span {') < shared.indexOf('.tick input:checked + span {'), 'the tint gives way to the answer that is ticked');
  const still = '@media (prefers-reduced-motion: no-preference) {';
  for (const [css, press] of [[site, '.seat:active {'], [site, ':is(.all, .more, .foot-bar a, .pause, .cal, .theme):active {'], [shared, '.tick label:active span {']]) { const i = css.indexOf(press), line = css.slice(css.lastIndexOf('\n', i), i); assert.ok(i > 0 && line.includes(still), press); }
  for (const f of fs.readdirSync('src/styles')) for (const [rule, sel] of read('src/styles/' + f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*:active[^{}]*)\{[^}]*\}/g)) if (/\.seat\b/.test(sel)) assert.doesNotMatch(rule, /translate|transform|rotate|scale|position|filter/, f + ': its ::after is as large as the row only while .seat itself is no frame for it; else the press is lost');
});

test('R3: the set beside the hand is the newest one that is out and has a picture of its box', async () => {
  const { newest, shownReleases } = await import('../public/js/releases.js'), on = (t, rows = ten) => newest(shownReleases(rows, t), t)?.id;
  assert.deepEqual(['2026-11-12', '2026-11-13', '2026-11-20', '2026-12-17', '2026-12-18', '2027-02-05'].map((t) => on(t)), ['pokemon-delta-reign', ...Array(3).fill('mtg-star-trek'), 'one-piece-st37-38', 'one-piece-st37-38'], 'a set without a picture never takes the place');
  assert.equal(on('2027-06-01'), undefined, 'too old: no card'); assert.match(read('public/js/home.js'), /if \(hot\) \{/);
});

test('R3: tonight in full stands on Home once, on its card; the code for full days is on Events alone', needsBuild, () => {
  const h = read('dist/index.html'), e = read('dist/events/index.html');
  for (const id of ['day-t', 'row-t']) { assert.ok(!h.includes(`id="${id}"`), id); assert.ok(e.includes(`id="${id}"`), id); }
  assert.doesNotMatch(read('public/js/week.js') + read('public/js/home.js'), /drawWeek|row-t/); assert.match(read('public/js/events.js'), /function drawWeek\(week\)/);
});

test('R1, R3, after the testers: what stands beside the words and the cards on Home', () => {
  const site = read('src/styles/site.css'), home = read('src/styles/home.css');
  assert.match(site, /\n\.tag \{[^}]*clip-path: polygon\(0 [^,]+,.*, 0 100%\); \}/, 'the tag is straight along the frame, or the dark back shows as a stroke before "Closed"');
  assert.match(home, /--room: min\(.*, var\(--cw\)\); display: block;/, 'the newest set is never as tall as the card beside it, or it lies on the dates in a low window');
  assert.match(home, /\.newest \.face \{ overflow: clip; \}/, 'the link reaches a few pixels below the card: hidden would scroll them in on focus, and the paper stays up');
  assert.match(read('public/js/home.js'), /\.querySelector\('\.lead a'\)\.className = 'jump'/, 'its focus ring goes round the card, not through "Out now"');
  assert.match(read('src/styles/sell.css'), /@media \(hover: hover\) \{ \.guide summary:is\(:hover, :focus-visible\) h2 \{ text-decoration-color: currentColor;.*@media \(prefers-reduced-motion: no-preference\) \{ \.guide summary:active h2 \{ translate:/, 'a line that opens answers like a quiet link');
});
