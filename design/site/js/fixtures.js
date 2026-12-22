// The only place with test rows. The coder points home.js at api.js (live) and the real clock instead, and deletes this file.
// ?case=busy|long|empty|closed|cancelled|full|notime|sale|nolive|picture|few    ?text=200 doubles the root text size.   ?day=2027-09-01 is that afternoon.
import { eventsToday } from '/public/js/hours.js';

const q = new URLSearchParams(location.search), what = q.get('case');
if (q.get('text') === '200') document.documentElement.classList.add('text-200');
const block = (id) => document.getElementById(id);
const data = JSON.parse(block('events-data').textContent), tz = 'America/New_York';

export const now = () => new Date((q.get('day') ?? (what === 'closed' ? '2026-12-28' : '2026-12-26')) + 'T20:30:00Z');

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

if (what === 'busy') {
  add('16:00', 'pokemon', 'Pokemon League', { fee_cents: 500, seats: 24, seats_left: 11 }); add('17:00', 'one-piece', 'One Piece Store Tournament', { fee_cents: 1000, seats: 16, seats_left: 3 });
  add('19:00', 'riftbound', 'Riftbound Nexus Night', { fee_cents: 1000 }); add('19:30', 'dnd', 'D&D: new adventurers welcome', { fee_cents: 0, seats: 6, seats_left: 2 }); add('20:00', 'hololive', 'Hololive open play');
}
if (what === 'long') {
  draft().title = 'Star Trek and Nauctis Two-Set Chaos Draft with Prize Support for Every Player Who Finishes All Rounds';
  add('19:00', 'tabletop', '<img src=x onerror=alert(1)> Warhammer 40,000 Escalation League: Third Night'); add('20:30', 'magic', 'Donaudampfschifffahrtsgesellschaftskapitaen Commander Night');
}
if (what === 'empty') events = events.filter((e) => e.date !== sat);
if (what === 'cancelled') draft().cancelled = true;
if (what === 'full') draft().seats_left = 0;
if (what === 'notime') { events = events.filter((e) => e.date !== sat); add(null, 'magic', 'Monthly cEDH Championship', { signup_url: 'https://topdeck.gg/event/mulligan-championship-series-monthly-january' }); }
if (what === 'sale') sales.push({ id: 'test-sale', title: 'Sample: winter sale', details: '10% off sleeves, deck boxes and dice', starts_on: '2026-12-26', ends_on: '2026-12-31' });

const rel = block('releases-data');
if (what === 'picture') { // the proof that naming one approved picture in releases.json is the whole change
  const rows = JSON.parse(rel.textContent), n = rows.find((r) => r.id === 'mtg-nauctis'), other = rows.find((r) => r.id === 'riftbound-legacy');
  n.image = other.image; n.credit = 'Test picture, not from this set'; rel.textContent = JSON.stringify(rows);
}
if (what === 'few') rel.textContent = JSON.stringify(JSON.parse(rel.textContent).filter((r) => ['mtg-star-trek', 'mtg-nauctis'].includes(r.id)));

export const live = async () => (what === 'nolive' ? { ok: false, status: 0, data: {} } : { ok: true, status: 200, data: { events, sales } });
