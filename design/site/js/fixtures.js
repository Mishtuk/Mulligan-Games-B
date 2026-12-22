// The only place with test rows. The coder points the pages at api.js (live, stock, send) and the real clock instead, and deletes this file.
// ?case=busy|long|empty|closed|cancelled|full|two|notime|sale|nolive|days|picture|few    ?text=200 doubles the root text size.   ?day=2027-09-01 is that afternoon.
// Stock and singles: ?case=stock|many|loading|failed    A night for a set: event    Forms: sending|refused|slow|offline|waitlist|robot|blocked    Two at once: ?case=full,offline
import { eventsToday } from '/public/js/hours.js';

const q = new URLSearchParams(location.search), cases = (q.get('case') ?? '').split(','), is = (k) => cases.includes(k);
if (q.get('text') === '200') document.documentElement.classList.add('text-200');
const block = (id) => document.getElementById(id);
const data = JSON.parse(block('events-data')?.textContent ?? '{"weekly":[],"oneoffs":[]}'), tz = 'America/New_York';

export const now = () => new Date((q.get('day') ?? (is('closed') ? '2026-12-28' : '2026-12-26')) + 'T20:30:00Z');

// Rows in the shape of /api/live: 28 days from today.
const start = Date.parse(now().toLocaleDateString('en-CA', { timeZone: tz }) + 'T17:00:00Z');
let events = Array.from({ length: 28 }, (_, i) => {
  const at = new Date(start + i * 864e5), date = at.toISOString().slice(0, 10);
  return eventsToday(data, tz, at).map((e) => ({ id: e.date ? e.id : e.id + '-' + date, date, time: e.time, game: { Magic: 'magic', Tabletop: 'tabletop' }[e.game] ?? 'other', title: e.label,
    fee_cents: e.fee === null ? null : e.fee * 100, seats: e.cap, seats_left: e.cap, notes: '', signup_url: e.signup ?? '', cancelled: false }));
}).flat().filter((e) => e.id !== 'wed-1900-standard-showdown-2026-12-30'); // not running that week
const sat = '2026-12-26';
const add = (time, game, title, more = {}) => events.push({ id: 'test-' + events.length, date: sat, time, game, title, fee_cents: null, seats: null, seats_left: null, notes: '', signup_url: '', cancelled: false, ...more });
const draft = () => events.find((e) => e.id === 'sat-1800-draft-' + sat);
const sales = [];

if (is('busy')) {
  add('16:00', 'pokemon', 'Pokemon League', { fee_cents: 500, seats: 24, seats_left: 11 }); add('17:00', 'one-piece', 'One Piece Store Tournament', { fee_cents: 1000, seats: 16, seats_left: 3 });
  add('19:00', 'riftbound', 'Riftbound Nexus Night', { fee_cents: 1000 }); add('19:30', 'dnd', 'D&D: new adventurers welcome', { fee_cents: 0, seats: 6, seats_left: 2 }); add('20:00', 'hololive', 'Hololive open play');
}
if (is('long')) {
  draft().title = 'Star Trek and Nauctis Two-Set Chaos Draft with Prize Support for Every Player Who Finishes All Rounds';
  add('19:00', 'tabletop', '<img src=x onerror=alert(1)> Warhammer 40,000 Escalation League: Third Night'); add('20:30', 'magic', 'Donaudampfschifffahrtsgesellschaftskapitaen Commander Night');
}
if (is('empty')) events = events.filter((e) => e.date !== sat);
if (is('cancelled')) draft().cancelled = true;
if (is('full')) draft().seats_left = 0;
if (is('two')) draft().seats_left = 2;
if (is('notime')) { events = events.filter((e) => e.date !== sat); add(null, 'magic', 'Monthly cEDH Championship', { signup_url: 'https://topdeck.gg/event/mulligan-championship-series-monthly-january' }); }
if (is('sale')) sales.push({ id: 'test-sale', title: 'Sample: winter sale', details: '10% off sleeves, deck boxes and dice', starts_on: '2026-12-26', ends_on: '2026-12-31' });

const rel = block('releases-data');
if (rel && is('picture')) { // the proof that naming one approved picture in releases.json is the whole change
  const rows = JSON.parse(rel.textContent), n = rows.find((r) => r.id === 'mtg-nauctis'), other = rows.find((r) => r.id === 'riftbound-legacy');
  n.image = other.image; n.credit = 'Test picture, not from this set'; rel.textContent = JSON.stringify(rows);
}
if (rel && is('few')) rel.textContent = JSON.stringify(JSON.parse(rel.textContent).filter((r) => ['mtg-star-trek', 'mtg-nauctis'].includes(r.id)));

if (is('event')) add('14:00', 'magic', 'Star Trek Commander Party', { date: '2027-01-09', fee_cents: 500, seats: 32, seats_left: 20 });

// Dates with their own hours, both times empty = closed. The Worker sends a night outside them as cancelled; its own row does not change.
const days = is('days') ? [{ date: '2026-12-27', open: '12:00', close: '17:00' }, { date: '2026-12-30', open: null, close: null }, { date: '2027-01-07', open: '12:00', close: '17:00' }] : [];
for (const e of events) { const d = days.find((x) => x.date === e.date); if (d && (!d.open || (e.time && (e.time < d.open || e.time >= d.close)))) e.cancelled = true; }

export const live = async () => (is('nolive') ? { ok: false, status: 0, data: {} } : { ok: true, status: 200, data: { events, sales, days } });

// Rows in the shape of /api/stock. Plain view: nothing typed in yet, as on the first day.
const item = (kind, game, name, more = {}) => ({ id: 'test-' + name, kind, game, name: 'Sample: ' + name, set_name: '', cond: '', foil: 0, price_cents: null, qty: 1, release_id: '', ...more });
const single = (game, name, more) => item('single', game, name, { set_name: 'Sample set', cond: 'NM', ...more });
const SIX = [single('magic', 'blue dragon', { foil: 1, price_cents: 1200 }), single('magic', 'green elf', { cond: 'LP', price_cents: 150, qty: 4 }), single('pokemon', 'electric mouse', { qty: 2 }), single('one-piece', 'pirate captain', { cond: 'MP', price_cents: 2525 }),
  single('magic', '<img src=x onerror=alert(1)>', { set_name: '"><script>alert(1)</script>', cond: 'HP', price_cents: 0 }), single('riftbound', 'very long name of a legendary creature, queen of the seven sunken cities and their tides', { set_name: 'Sample set with a long name of its own', cond: 'DMG', foil: 1, price_cents: 99999, qty: 12 })];
const SHELF = [item('sealed', 'magic', 'Star Trek Bundle', { release_id: 'mtg-star-trek', price_cents: 7499, qty: 3 }), item('sealed', 'magic', 'Star Trek Play Booster', { release_id: 'mtg-star-trek', qty: 24 }), item('sealed', 'magic', 'Star Trek Scene Box', { release_id: 'mtg-star-trek', price_cents: 4199, qty: 0 }),
  item('sealed', 'pokemon', 'Delta Reign Elite Trainer Box', { release_id: 'pokemon-delta-reign', price_cents: 5999, qty: 1 }), item('other', 'other', 'card sleeves, pack of 100', { price_cents: 1000, qty: 12 }), item('other', 'tabletop', 'brush set', { price_cents: 1850, qty: 2 })];
const COLOURS = ['amber', 'blue', 'crimson', 'dusty', 'emerald', 'frozen', 'golden', 'hollow', 'iron', 'jagged'], THINGS = ['knight', 'dragon', 'elf', 'pirate', 'mouse', 'wizard', 'golem', 'serpent'], G = ['magic', 'pokemon', 'one-piece', 'riftbound', 'hololive'];
const MANY = Array.from({ length: 400 }, (_, i) => single(G[i % 7 % 5], COLOURS[i % 10] + ' ' + THINGS[i % 8] + ' ' + (i + 1), { cond: ['NM', 'LP', 'MP', 'HP', 'DMG'][i % 5], foil: +(i % 6 === 0), price_cents: i % 4 ? 25 + (i * 137) % 9000 : null, qty: 1 + i % 4 }));
export const stock = async () => (is('loading') ? new Promise(() => {}) : is('failed') ? { ok: false, status: 500, data: {} } : { ok: true, status: 200, data: { items: is('many') ? [...MANY, ...SHELF] : is('stock') ? [...SIX, ...SHELF] : [] } });

// One form sent. The answer is { ok, status, waitlist }: status 0 no connection, 429 too many tries, any other failure refused.
// The coder's version: fetch('/api/' + form, { method: 'POST', body }), then read "sent" from the address the Worker sends you back to.
export const send = async (form, data) => { if (is('sending')) return new Promise(() => {}); await new Promise((r) => setTimeout(r, 400)); return is('refused') ? { ok: false, status: 200 } : is('slow') ? { ok: false, status: 429 } : is('offline') ? { ok: false, status: 0 } : { ok: true, status: 200, waitlist: is('waitlist') || tooMany(data) }; };
// A party sits together or waits together.
const tooMany = (data) => { const e = events.find((x) => x.id === data.get('event_id')); return !!e && e.seats_left !== null && +data.get('people') > e.seats_left; };
// The spam check: 'quiet' as usual, 'ask' when it wants a tap, 'blocked' when it did not load.
export const spam = is('blocked') ? 'blocked' : is('robot') ? 'ask' : 'quiet';
