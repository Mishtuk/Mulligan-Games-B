// The words on a night, for Home, Events and the managers: Today or Tonight (D32), dates with their own or no hours (D33), sale line, sending a form.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import events from '../src/data/events.json' with { type: 'json' };
import games from '../src/data/games.json' with { type: 'json' };
import store from '../src/data/store.json' with { type: 'json' };
import { openState } from '../src/lib/hours.js';
import { send } from '../public/js/api.js';
import { siteWord } from '../public/js/admin/words.js';
import { SUITS } from '../public/js/art.js';
import * as N from '../public/js/nights.js';
import { wayFoot } from '../public/js/ways.js';
import { toWeek, zoned } from '../src/lib/hours.js';
import { gameId } from '../src/lib/events.js';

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

test('an unconfirmed date is not said: championship line, teacher', () => {
  const none = { time: null, fee_cents: null, seats: null, seats_left: null }, check = (d) => N.unsure(d, HOLIDAY, [{ date: '2026-12-26', open: '12:00', close: '17:00' }]);
  assert.deepEqual(['2026-12-23', '2026-12-24', '2026-12-26', '2027-01-01', '2027-01-02'].map(check), [false, true, false, true, false]);
  assert.deepEqual([N.champLine(ev('2026-12-27', none), true).word, N.champLine(ev('2026-12-27'), true)], ['Check first', { facts: 'Starts at 7pm, $20', word: 'Check first', href: null }]);
  assert.equal(N.champLine(ev('2026-12-27', { ...none, signup_url: 'https://topdeck.gg/x' }), true).href, 'https://topdeck.gg/x');
  assert.equal(N.champLine(ev('2026-12-27', { cancelled: 1 }), true).word, 'Cancelled');
  const learn = [ev('2026-12-27', { title: 'Learn to Play' }), ev('2027-01-03', { title: 'Learn to Play' })], now = { date: '2026-12-22', min: 600 };
  const sure = () => false; assert.deepEqual(N.teacher(learn, now, sure), ['Learn Magic on ', '2026-12-27', 'Sunday, Dec\xa027 at\xa07pm']); assert.deepEqual(N.teacher(learn, now, check), ['Learn Magic on ', '2027-01-03', 'Sunday, Jan\xa03 at\xa07pm']);
  assert.deepEqual(N.teacher(learn, { date: '2026-12-27', min: 600 }, sure), ['Learn Magic ', '2026-12-27', 'tonight at\xa07'], 'on the day itself');
  assert.deepEqual(N.teacher(learn.slice(0, 1), now, check), ['Say so at the counter. Everybody started somewhere.']);
});

const source = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// The store's own nights at one moment, as the pages have them: every weekly night and every date that is coming, however far.
const own = Object.fromEntries(['weekly', 'oneoffs'].map((k) => [k, events[k].map((e) => ({ ...e, game: gameId(e.game) }))]));
const site = (z, change = (rows) => rows) => {
  const { date, min } = zoned(tz, at(z)), cup = ev('2027-02-20', { id: 'cup', title: 'Not-So-Pauper Championship', time: '12:00', signup_url: 'https://topdeck.gg/x' });
  const rows = change([...N.builtIn(own, tz, at(z)).filter((e) => e.id !== cup.id && e.date < '2027-02-20'), cup]), days = N.sevenDays(rows, hours, tz, at(z), HOLIDAY), check = (d) => N.unsure(d, HOLIDAY, []);
  const word = (title) => { const e = days[0].events.find((x) => x.title === title), s = N.state(e, true, min, days[0].doors); return [s, N.stateWord(e, s, min)]; };
  return { rows, days, min, word, hero: N.tonight(days, min), foot: (re) => wayFoot(rows.filter((e) => re.test(e.title)), { date, min }, hours, check) };
};
const WED3 = '2026-12-23T20:00:00Z', WED630 = '2026-12-23T23:30:00Z', WED930 = '2026-12-24T02:30:00Z', SAT930 = '2027-01-03T02:30:00Z', SUN730 = '2027-01-11T00:30:00Z';

test('hero: a free table that is on comes first, with the next start below it; of two the later one', () => {
  const { hero } = site(WED3); assert.deepEqual([hero.say, hero.more, hero.event, hero.go], ['Commander Open Play is on now', 'Just come in. Avalon Hill Tabletop Open Play tonight at\xa05.', null, true]);
  assert.match(site('2026-12-23T22:30:00Z').hero.say, /^Avalon Hill .* is on now$/, 'Wednesday 5:30pm');
  assert.match(site('2026-12-23T18:00:00Z').hero.say, /^Commander Open Play today at\xa02pm$/, 'before it begins');
});

test('hero: every free table that is on is named; what has begun is named with its time, what is cancelled never as begun', () => {
  const rest = (...rows) => { const { say, more } = N.tonight(week('2026-12-17T01:00:00Z', { rows }), 1200); return [say, more]; }, off = ev('2026-12-16', { title: 'Cup', cancelled: 1 }), draft = ev('2026-12-16'); // Wednesday 8pm
  assert.equal(site('2026-12-23T22:30:00Z').hero.more, 'Just come in. Commander Open Play is on too. Pauper Night tonight at\xa07.', 'Wednesday 5:30pm');
  assert.deepEqual(rest(off, draft), ['Open until 10pm', 'Cup is cancelled. Draft started at 7pm.']); assert.deepEqual(rest(off), ['Open tonight', 'Cup is cancelled. Nothing else is booked. Come in anyway.']); assert.deepEqual(rest(), ['Open tonight', 'Nothing is booked. Come in anyway.']);
  const mon = [ev('2026-12-14', { time: '18:00' })]; assert.deepEqual([N.tonight(week('2026-12-15T00:30:00Z', { rows: mon }), 1170)].map((t) => [t.say, t.more])[0], ['Open tonight', 'Draft started at 6pm.'], 'a closed day opened for one night: nobody said until when');
});

test('hero: with a very long name "On now" stands first, so it is never the part that is cut', () => {
  const say = (title) => site(WED3, (rows) => [...rows, ev('2026-12-23', { title, time: '14:45', fee_cents: null, seats: null })].sort(N.inOrder)).hero.say, long = 'Sunday Commander for Everybody Here';
  assert.equal(say(long), 'On now: ' + long, '35 letters'); assert.equal(say(long.slice(0, 34)), long.slice(0, 34) + ' is on now', '34 letters');
});

test('managers, Today: a night that has begun has the word the website has', () => {
  const { rows, days, min } = site(WED930), word = (title) => siteWord(rows.find((e) => e.date === '2026-12-23' && e.title === title), true, min, days[0].doors);
  assert.deepEqual(['Commander Open Play', 'Pauper Night'].map(word), ['Started at 2pm', 'Started at 7pm']);
  assert.match(source('public/js/admin/night.js'), /\(on && !e\.cancelled && !e\.shut && !e\.hidden \? site \+ '\. ' : ''\)/);
});

test('Ways to play: the name up the side is one short word, and the card you hold up says it once, on the paper', () => {
  const js = source('public/js/home.js'), ways = [...js.match(/const WAYS = \[([\s\S]*?)\];/)[1].matchAll(/\['(\w+)'/g)].map((m) => SUITS[m[1]]);
  assert.deepEqual(ways, ['Commander', 'Draft', 'Standard', 'Pauper', 'Premodern', 'Tabletop', 'Academy']); assert.match(js, /cls: 'way', ink, top: '', big: SUITS\[suit\]/);
});

test('Events: a day asked for while the cards move is gone to when its list is there', () => {
  const js = source('public/js/events.js');  assert.match(js, /if \(busy\) \{ want = \[to, then\]; return; \}/); assert.match(js, /const \[next, go\] = want; want = null; deal\(next\); if \(go\) swap\(go\);/);
});

test('a night with a fee, with sign-up or a lesson invites nobody once it has begun', () => {
  for (const [z, title, began, say, more] of [[WED930, 'Pauper Night', '7pm', 'Open until 10pm', 'Commander Open Play started at 2pm, Avalon Hill Tabletop Open Play at 5pm, Pauper Night at 7pm, Standard Showdown at 7pm.'], [SAT930, 'Draft', '6pm', 'Open until midnight', 'Commander Open Play started at 2pm, Draft at 6pm.'], [SUN730, 'Magic Academy: Learn to Play', '4pm', 'Open until 10pm', 'Commander Open Play started at 2pm, Magic Academy: Learn to Play at 4pm.']]) {
    const s = site(z); assert.deepEqual(s.word(title), ['on', 'Started at ' + began], z);
    assert.deepEqual([s.hero.say, s.hero.more, s.hero.event, s.hero.go], [say, more, null, true], z);
  }
  for (const more of [{ fee_cents: 500 }, { fee_cents: null, seats: 8 }, { fee_cents: null, seats: null, signup_url: 'https://topdeck.gg/x' }, { title: 'Learn to Play', fee_cents: null, seats: null }]) assert.equal(N.freeTable(ev('2026-12-23', more)), false, JSON.stringify(more));
  const s = site('2026-12-24T00:30:00Z', (rows) => [...rows, ev('2026-12-23', { title: 'Late Cup', time: '20:00' })].sort(N.inOrder)); assert.match(s.hero.say, /^Avalon Hill .* is on now$/); assert.match(s.hero.more, /Late Cup tonight at\xa08\.$/, 'the next thing one can still join, not Pauper Night at 7');
});

test('a free table is not over while the store is open: after four hours it says when it started, and only closing ends it', () => {
  assert.deepEqual(site('2026-12-23T22:59:00Z').word('Commander Open Play'), ['on', 'On now']);
  for (const z of ['2026-12-23T23:00:00Z', WED630, WED930]) assert.deepEqual(site(z).word('Commander Open Play'), ['on', 'Started at 2pm'], z);
  assert.deepEqual(site('2026-12-24T03:00:00Z').word('Commander Open Play'), ['past', 'Started at 2pm'], 'Wednesday 10pm, closed');
  assert.equal(N.state(ev('2026-12-23', { time: '12:00' }), true, 1110, {}), 'past', 'a night with a fee is over after four hours');
});

test('Ways to play: no championship, no count, and "Check first" when the next date is not confirmed', () => {
  const s = site(WED3); assert.deepEqual([/commander|edh/i, /draft/i, /pauper/i, /pre-modern/i, /tabletop/i, /academy/i].map(s.foot),
    ['Every open day. Check first this week.', 'Fri\xa07pm and Sat\xa06pm. Check first.', 'Wed\xa07pm', 'Thu\xa07pm. Check first.', 'Wed\xa05pm', 'Thu\xa07pm and Sun\xa04pm. Check first.']);
  assert.equal(site(WED930).foot(/pauper/i), 'Wed\xa07pm. Check first.', 'today it has begun, so its next date is Dec 30');
  assert.equal(site('2027-01-06T20:00:00Z').foot(/commander|edh/i), 'Every open day', 'the holiday is over');
  assert.equal(site('2027-01-06T20:00:00Z', (rows) => rows.map((e) => (e.date === '2027-01-08' ? { ...e, cancelled: 1 } : e)).filter((e) => !e.cancelled)).foot(/commander|edh/i), 'Every open day. Check first this week.', 'one open day of the week without it');
  const no25 = site(WED3, (rows) => rows.filter((e) => e.date !== '2026-12-25')); // Friday, Dec 25 closed by a manager: its nights are cancelled
  assert.deepEqual([/commander|edh/i, /draft/i].map(no25.foot), ['Every open day. Check first this week.', 'Fri\xa07pm and Sat\xa06pm. Check first.'], 'the days keep the order of the week');
  assert.equal(site('2027-01-06T20:00:00Z', (rows) => rows.filter((e) => new Date(e.date).getUTCDay() !== 5)).foot(/commander|edh/i), 'Wed\xa02pm, Thu\xa05pm, Sat\xa02pm and Sun\xa02pm', 'no Friday in four weeks: the days one by one');
  assert.deepEqual([s.foot(/championship/i), s.foot(/nothing/)], ['No weekly night yet', 'No weekly night yet']);
});

test('Ways to play: when this week\'s night is closed or cancelled and the next one stands, every card says "Check first this week"', () => {
  const without = (...gone) => site('2027-01-06T20:00:00Z', (rows) => rows.filter((e) => !gone.includes(e.date))), week = '. Check first this week.';
  assert.deepEqual([/draft/i, /pauper/i, /academy/i].map(without('2027-01-08', '2027-01-06').foot), ['Fri\xa07pm and Sat\xa06pm' + week, 'Wed\xa07pm' + week, 'Thu\xa07pm and Sun\xa04pm'], 'Friday and today are off');
  assert.equal(without('2027-01-15').foot(/draft/i), 'Fri\xa07pm and Sat\xa06pm', 'next week is not this week');
  assert.equal(site('2027-01-07T02:30:00Z').foot(/pauper/i), 'Wed\xa07pm', 'a night that has begun was there this week');
});

test('the day of the lesson is a link on Home, Events and Visit; a kind of night leads to Events with it chosen', async (t) => {
  t.after(() => { delete globalThis.document; }); const node = (tag) => ({ tag }), box = { replaceChildren(...k) { this.kids = k; } };
  globalThis.document = { getElementById: () => null, createElement: node, querySelector: (s) => (s === '.teach' ? box : null) }; const { teach } = await import('../public/js/cards.js');
  teach(site(WED3).rows, { date: '2026-12-23', min: 900 }, (d) => N.unsure(d, HOLIDAY, []));
  assert.deepEqual([box.kids[0], box.kids[1].tag, box.kids[1].href, box.kids[1].textContent, box.kids[2]], ['Learn Magic on ', 'a', '/events/#day-2027-01-03', 'Sunday, Jan\xa03 at\xa04pm.', undefined], 'the full stop is part of the link, so the frame of the focus covers no neighbour on that side');
  teach([], { date: '2026-12-23', min: 900 }); assert.deepEqual(box.kids, ['Say so at the counter. Everybody started somewhere.', '']);
  for (const f of ['home', 'events', 'visit']) assert.match(source('public/js/' + f + '.js'), /\bteach\(rows, \{ date: today, min \}/, f);
  assert.doesNotMatch(source('src/pages/visit/index.astro'), /See Magic nights/);
  assert.match(source('public/js/home.js'), /link\('\/events\/\?game=' \+ suit, wayFoot\(/);
  const js = source('public/js/events.js'); assert.match(js, /only = game \|\| \(Object\.hasOwn\(SUITS, ask\) \? ask : ''\)/, 'only a kind of night the page knows');
  assert.match(js, /day\.closest\('\.teach'\)\) \{ const w = weekOf\(id\.slice\(4\)\); choose\(''\); if \(NAMES\[w\]\) deal\(w, w === wk \? null : go\); \}/, 'on Events itself: its week is dealt, and no filter hides it');
});

test('the card put down leans towards the mouse: leaning away, its links took no click', () => {
  assert.match(source('public/js/hand.js'), /'--ty', \(\.5 - px\) \* 16 .*'--tx', \(py - \.5\) \* 12 /);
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
