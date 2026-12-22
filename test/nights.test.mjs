// The words on a night, for Home, Events and the managers: Today or Tonight (D32), dates with their own or no hours (D33), sale line, sending a form.
import test from 'node:test';
import assert from 'node:assert/strict';
import games from '../src/data/games.json' with { type: 'json' };
import store from '../src/data/store.json' with { type: 'json' };
import { openState } from '../src/lib/hours.js';
import { send } from '../public/js/api.js';
import * as N from '../public/js/nights.js';
import { toWeek } from '../src/lib/hours.js';

const tz = store.timezone, hours = toWeek(store.hours), HOLIDAY = { from: '2026-12-24', until: '2027-01-01' };
const ev = (date, more) => ({ id: 'e' + date, date, time: '19:00', game: 'magic', title: 'Draft', fee_cents: 2000, seats: 8, seats_left: 8, signup_url: '', cancelled: 0, ...more });
const at = (z) => new Date(z), week = (z, { rows = [], holiday, typed, from } = {}) => N.sevenDays(rows, hours, tz, at(z), holiday, typed, from);
const FOUR59 = '2026-12-16T21:59:00Z', FIVE = '2026-12-16T22:00:00Z'; // Wednesday Dec 16 at the store

test('Today until 4:59pm, Tonight from 5pm: the one function, the hero and "Closed for"', () => {
  assert.deepEqual([N.dayWord(1019), N.dayWord(1020)], ['Today', 'Tonight']);
  assert.deepEqual([N.closedFor(1019), N.closedFor(1020)], ['Closed for today', 'Closed for tonight']);
  assert.deepEqual([N.tonight(week(FOUR59), 1019).say, N.tonight(week(FIVE), 1020).say], ['Open today', 'Open tonight']);
  assert.equal(N.tonight(week(FIVE), 1020).more, 'Nothing is booked. Come in anyway.');
  const typed = [{ date: '2026-12-16', open: '12:00', close: '16:00' }]; // over before 5pm
  assert.deepEqual([[FOUR59, 1019], [FIVE, 1020]].map(([z, min]) => N.tonight(week(z, { typed }), min).say), ['Closed for today', 'Closed for tonight']);
  assert.match(N.tonight(week(FOUR59, { rows: [ev('2026-12-16')] }), 1019).say, /^Draft tonight at/, 'an event goes by its own start');
});

test('a date with typed hours shows them, also when all is cancelled or nothing is booked; a usual date does not', () => {
  const typed = [{ date: '2026-12-17', open: '12:00', close: '17:00' }, { date: '2026-12-18', open: null, close: null }];
  for (const rows of [[], [ev('2026-12-17')], [ev('2026-12-17', { cancelled: 1 })]]) {
    const d = week(FIVE, { rows, typed }); assert.deepEqual(d.slice(0, 3).map(N.whenText), ['Dec\xa016', 'Dec\xa017, noon to 5pm', 'Dec\xa018']); assert.equal(d[1].shut, false); assert.equal(d[2].shut, true);
  }
});

test('an unconfirmed date is not said: championship line, teacher, "of the next 7 days"', () => {
  const none = { time: null, fee_cents: null, seats: null, seats_left: null }, check = (d) => N.unsure(d, HOLIDAY, [{ date: '2026-12-26', open: '12:00', close: '17:00' }]);
  assert.deepEqual(['2026-12-23', '2026-12-24', '2026-12-26', '2027-01-01', '2027-01-02'].map(check), [false, true, false, true, false]);
  assert.deepEqual([N.champLine(ev('2026-12-27', none), true).word, N.champLine(ev('2026-12-27'), true)], ['Check first', { facts: 'Starts at 7pm, $20', word: 'Check first', href: null }]);
  assert.equal(N.champLine(ev('2026-12-27', { ...none, signup_url: 'https://topdeck.gg/x' }), true).href, 'https://topdeck.gg/x');
  assert.equal(N.champLine(ev('2026-12-27', { cancelled: 1 }), true).word, 'Cancelled');
  const learn = [ev('2026-12-27', { title: 'Learn to Play' }), ev('2027-01-03', { title: 'Learn to Play' })], now = { date: '2026-12-22', min: 600 };
  assert.match(N.teacher(learn, now), /Dec\xa027/); assert.match(N.teacher(learn, now, check), /^Learn Magic on Sunday, Jan\xa03 at/);
  assert.equal(N.teacher(learn.slice(0, 1), now, check), 'Say so at the counter. Everybody started somewhere.');
  const on = ['23', '24', '25', '26', '27'].map((d) => ev('2026-12-' + d)), open = [3, 4, 5, 6, 0];
  assert.deepEqual([N.wayFoot(on, '2026-12-22', open), N.wayFoot(on, '2026-12-22', open, check)], ['5 of the next 7 days', '2 of the next 7 days']);
});

test('the header: closed for the day with an unconfirmed day next says only that; "check first" is for today', () => {
  const say = (z) => openState(hours, tz, at(z), [], HOLIDAY).text;
  assert.deepEqual(['2026-12-24T04:00:00Z', '2026-12-28T17:00:00Z', '2026-12-24T17:00:00Z'].map(say), ['Closed for tonight', 'Closed today', 'Holiday hours: check first']);
});

test('the three weeks after start on day 7, 14 and 21, also over the change to summer time', () => {
  for (const z of ['2027-03-10T04:30:00Z', '2026-12-16T22:00:00Z']) {
    const all = [0, 7, 14, 21].flatMap((from) => week(z, { from }).map((d) => d.date));
    assert.equal(new Set(all).size, 28); assert.deepEqual(all, [...all].sort()); assert.equal((Date.parse(all[27]) - Date.parse(all[0])) / 864e5, 27);
  }
});

test('sale line: details, a full stop if there is none, the last day', () => {
  const s = (details) => N.saleLine({ details, ends_on: '2027-01-02' });
  assert.deepEqual([s('10% off sleeves'), s('10% off sleeves.'), s('Today only!'), s(''), s(null), s('Dice, ')], ['10% off sleeves. Until Jan\xa02.', '10% off sleeves. Until Jan\xa02.', 'Today only! Until Jan\xa02.', 'Until Jan\xa02.', 'Until Jan\xa02.', 'Dice. Until Jan\xa02.']);
});

test('every game of games.json has its short name', () => assert.deepEqual(Object.keys(N.GAMES), games.map((g) => g.id).filter((id) => id !== 'other')));

test('send: the form as it is, URL-encoded; the answer is read from the address it comes back to; nothing typed goes into an address', async (t) => {
  let seen, answer; t.mock.method(globalThis, 'fetch', async (url, init) => { seen = [url, init]; return answer(); });
  const back = (q) => () => ({ ok: true, status: 200, url: 'https://x.example/events/' + q }), data = new FormData(); data.append('name', 'Ann & <b>'); data.append('cards', 'ア'.repeat(3));
  answer = back('?sent=signup#signup-ok'); assert.deepEqual(await send('signup', data), { ok: true, status: 200, data: { waitlist: false } });
  assert.equal(seen[0], '/api/signup'); assert.equal(seen[1].method, 'POST'); assert.equal(seen[1].body, data);
  answer = back('?sent=waitlist#signup-wait'); assert.deepEqual(await send('signup', data), { ok: true, status: 200, data: { waitlist: true } });
  answer = back('?signup=error#signup-err'); assert.equal((await send('signup', data)).ok, false);
  answer = back('?sent=buylist'); assert.equal((await send('signup', data)).ok, false, 'another form\'s answer');
  for (const status of [403, 429, 500]) { answer = () => ({ ok: false, status, url: 'https://x.example/api/signup' }); const r = await send('signup', data); assert.deepEqual([r.ok, r.status], [false, status]); }
  answer = () => { throw new TypeError('Failed to fetch'); }; assert.deepEqual([(await send('signup', data)).ok, (await send('signup', data)).status], [false, 0]);
});
