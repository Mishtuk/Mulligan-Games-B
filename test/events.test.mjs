import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import store from '../src/data/store.json' with { type: 'json' };
import { upcomingOneoffs, gameId } from '../src/lib/events.js';
import { asRow, builtIn } from '../src/lib/nights.js';
import { fold, ics, icsText } from '../public/js/calendar.js';

import { seedEvents } from '../src/lib/seed-events.js';
import { seedSql } from '../tools/seed-d1.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const events = JSON.parse(read('src/data/events.json'));
const unfold = (s) => s.replace(/\r\n /g, '');
// 2026-11-19 20:00 New York (Thursday, EST) = 2026-11-20 01:00 UTC. Fixed "now" so no test depends on the machine clock or zone.
const NOW = new Date(Date.UTC(2026, 10, 20, 1, 0, 0));

test('ics text escaping: backslash, semicolon, comma; a line break is a space; other control characters dropped', () => {
  assert.equal(icsText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d e'); assert.equal(icsText('a\r\nb\rc'), 'a b c');
  assert.equal(icsText('x\u0000y\u0007z'), 'xyz');
});

test('ics folding: 75 octets, UTF-8 never split, unfold restores', () => {
  const long = 'SUMMARY:' + 'café ☃ '.repeat(30);
  const out = fold(long);
  for (const l of out.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75, l);
  assert.ok(out.includes('\r\n '));
  assert.equal(unfold(out), long);
  assert.equal(fold('SHORT:line'), 'SHORT:line');
});

test('.ics of a weekly night: CRLF only, final CRLF, 75 octets, TZID + VTIMEZONE, that one date, balanced', () => {
  const e = builtIn(events, store.timezone, NOW).find((x) => x.id === 'fri-1900-draft-fnm-2026-11-20');
  const s = ics(e, NOW);
  assert.ok(s.endsWith('\r\n'));
  assert.doesNotMatch(s.replace(/\r\n/g, ''), /[\r\n]/);
  for (const l of s.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75);
  const u = unfold(s);
  assert.match(u, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(u, /BEGIN:VTIMEZONE\r\nTZID:America\/New_York\r\n/); assert.equal(store.timezone, 'America/New_York');
  assert.match(u, /DTSTAMP:20261120T010000Z\r\n/);
  assert.match(u, /DTSTART;TZID=America\/New_York:20261120T190000\r\n/);
  assert.doesNotMatch(u.slice(u.indexOf('BEGIN:VEVENT')), /RRULE/); // every night is its own entry: one can be cancelled
  const a = store.address; assert.ok(u.includes(`LOCATION:Mulligan Games\\, ${a.street}\\, ${a.city}\\, ${a.state} ${a.zip}\r\n`));
  assert.match(u, /SUMMARY:Draft FNM\\, Mulligan Games\r\n/);
  assert.doesNotMatch(u, /DTEND/);
  const n = (re) => (u.match(re) ?? []).length;
  assert.equal(n(/^BEGIN:/gm), n(/^END:/gm));
});

test('one-off .ics: fixed date, no RRULE in the event', () => {
  const e = events.oneoffs.find((x) => x.date === '2027-02-20');
  const u = unfold(ics(asRow(e, e.date), NOW));
  assert.match(u, /DTSTART;TZID=America\/New_York:20270220T120000/);
  const ev = u.slice(u.indexOf('BEGIN:VEVENT'));
  assert.doesNotMatch(ev, /RRULE/);
});

test('no announced time: the .ics is an all-day entry that says so, next to a timed event', () => {
  const e = events.oneoffs.find((x) => x.date === '2027-01-03'), timed = { ...e, id: 'b', title: 'B', time: '19:00' };
  const u = unfold(ics(asRow(e, e.date), NOW)), ev = u.slice(u.indexOf('BEGIN:VEVENT'));
  assert.match(ev, /\r\nDTSTART;VALUE=DATE:20270103\r\n/);
  assert.match(ev, /\r\nDESCRIPTION:Start time to be announced\. Check the site before you travel\.\r\n/);
  assert.doesNotMatch(u, /null|NaN|undefined/);
  assert.match(unfold(ics(asRow(timed, timed.date), NOW)), /DTSTART;TZID=America\/New_York:20270103T190000\r\n/);
  assert.deepEqual(upcomingOneoffs([e, timed], '2027-01-03').map((x) => x.time), ['19:00', null]);
});

test('hostile title and id cannot add properties; a note never gets in', () => {
  const bad = 'A\r\nATTENDEE:mailto:x@y.z\r\nEND:VEVENT', u = unfold(ics({ id: bad, date: '2026-12-01', time: '19:00', title: bad, notes: 'NOTE', game: 'magic', fee_cents: 500 }, NOW));
  assert.doesNotMatch(u, /^ATTENDEE:/m);
  assert.equal((u.match(/^END:VEVENT/gm) ?? []).length, 1);
  assert.match(u, /SUMMARY:A ATTENDEE:mailto:x@y\.z END:VEVENT\\, Mulligan Games\r\n/); assert.doesNotMatch(u, /NOTE/);
});

test('the built nights start on the store\'s own day', () => {
  const rows = builtIn(events, store.timezone, NOW);
  assert.equal(rows[0].date, '2026-11-19'); // Thursday evening in NY is still Thursday, though UTC says Friday
  assert.ok(!rows.some((e) => e.date === '2026-11-23')); // Monday
});

test('every shown event has an .ics route id, ids are url-safe', () => {
  for (const e of [...events.weekly, ...events.oneoffs.filter((x) => x.date)]) assert.match(e.id, /^[a-z0-9-]+$/);
});

test('special nights: past and undated dropped, Unverified hidden', () => {
  assert.deepEqual(upcomingOneoffs(events.oneoffs, '2027-03-08').map((e) => e.date), ['2027-03-14', '2027-05-02']);
  assert.equal(upcomingOneoffs(events.oneoffs, '2026-12-22').length, 6);
  const row = events.oneoffs[0];
  assert.deepEqual(upcomingOneoffs([{ ...row, date: null }, { ...row, certainty: 'Unverified date' }], '2026-12-22'), []);
  assert.equal(upcomingOneoffs(events.oneoffs, '2030-01-01').length, 0);
});

test('game ids match games.json', () => {
  const ids = JSON.parse(read('src/data/games.json')).map((g) => g.id);
  for (const e of [...events.weekly, ...events.oneoffs]) assert.ok(ids.includes(gameId(e.game)), e.game);
});

test('four weeks of nights: every shown weekly night once per week, id = weekly id + date, the same night keeps its id on another day', () => {
  const fixed = seedEvents(events.weekly, '2026-11-19');
  assert.equal(fixed.length, events.weekly.length * 4);
  assert.deepEqual(fixed[0], { id: 'thu-1700-edh-open-play-2026-11-19', weekly_id: 'thu-1700-edh-open-play', date: '2026-11-19', time: '17:00', game: 'magic', title: 'EDH Open Play', fee_cents: null, seats: null });
  assert.ok(fixed.every((r) => r.id === `${r.weekly_id}-${r.date}`));
  assert.equal(new Set(fixed.map((r) => r.id)).size, fixed.length);
  const reversed = seedEvents([...events.weekly].reverse(), '2026-11-26').map((r) => r.id);
  for (const r of fixed.filter((x) => x.date >= '2026-11-26')) assert.ok(reversed.includes(r.id), r.id); // list order and start day do not matter
  const e = fixed.find((r) => r.weekly_id === 'fri-1900-draft-fnm');
  assert.equal([e.title, e.date, e.time].join(), 'Draft FNM,2026-11-20,19:00');
  assert.equal(e.fee_cents, 2000);
  assert.deepEqual(seedEvents([{ ...events.weekly[0], certainty: 'Unverified' }], '2026-11-19'), []);
});

test('the build writes no tracked files', () => {
  assert.equal(JSON.parse(read('package.json')).scripts.prebuild, undefined, 'build writes no tracked files');
});

test('seed generator is deterministic for a date', () => {
  const a = seedEvents(events.weekly, '2026-11-19'), b = seedEvents(events.weekly, '2026-11-19');
  assert.deepEqual(a, b);
  assert.equal(seedSql(events, '2026-11-19'), seedSql(events, '2026-11-19'));
  assert.notDeepEqual(a.map((r) => r.date), seedEvents(events.weekly, '2026-12-03').map((r) => r.date));
});

test('.ics for an unknown fee has no fee line; a known fee keeps "Fee: $N."', () => {
  const base = { id: 'x', date: '2026-12-01', time: '19:00', title: 'A', game: 'magic' };
  assert.doesNotMatch(unfold(ics({ ...base, fee_cents: null }, NOW)), /Fee/);
  assert.match(unfold(ics({ ...base, fee_cents: 500 }, NOW)), /DESCRIPTION:Nights can change\. Fee: \$5\. Check/);
});

test('special nights link to a release by id that exists in releases.json (data-driven)', () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const ev = JSON.parse(fs.readFileSync(path.join(root, 'src/data/events.json'), 'utf8'));
  const rel = JSON.parse(fs.readFileSync(path.join(root, 'src/data/releases.json'), 'utf8'));
  const linked = ev.oneoffs.filter((e) => e.release);
  for (const e of linked) assert.ok(rel.some((r) => r.id === e.release), e.id);
});
