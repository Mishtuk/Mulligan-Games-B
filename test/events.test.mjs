import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fold, icsText, eventIcs, nextWeekday, upcomingOneoffs, gameId, signupLabel, dateParts, upcomingSignup } from '../src/lib/events.js';

import { seedEvents } from '../src/lib/seed-events.js';
import { seedSql } from '../tools/seed-d1.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const events = JSON.parse(read('src/data/events.json'));
const unfold = (s) => s.replace(/\r\n /g, '');
// 2026-11-19 20:00 New York (Thursday, EST) = 2026-11-20 01:00 UTC. Fixed "now" so no test depends on the machine clock or zone.
const NOW = Date.UTC(2026, 10, 20, 1, 0, 0);

test('ics text escaping: backslash, semicolon, comma, newline; control characters dropped', () => {
  assert.equal(icsText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\n' + 'e');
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

test('weekly .ics: CRLF only, final CRLF, 75 octets, TZID + VTIMEZONE, RRULE weekly, balanced', () => {
  const e = events.weekly.find((x) => x.id === 'fri-1900-draft-fnm');
  const s = eventIcs(e, { now: NOW, place: '445 York Road, Warminster, PA 18974' });
  assert.ok(s.endsWith('\r\n'));
  assert.doesNotMatch(s.replace(/\r\n/g, ''), /[\r\n]/);
  for (const l of s.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75);
  const u = unfold(s);
  assert.match(u, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(u, /BEGIN:VTIMEZONE\r\nTZID:America\/New_York\r\n/);
  assert.match(u, /DTSTART;TZID=America\/New_York:20261120T190000\r\n/); // next Friday after Thu 19 Nov
  assert.match(u, /RRULE:FREQ=WEEKLY\r\n/);
  assert.ok(u.includes('LOCATION:445 York Road\\, Warminster\\, PA 18974\r\n'));
  assert.match(u, /SUMMARY:Draft FNM \(Magic\)\r\n/);
  assert.doesNotMatch(u, /DTEND/);
  const n = (re) => (u.match(re) ?? []).length;
  assert.equal(n(/^BEGIN:/gm), n(/^END:/gm));
});

test('one-off .ics: fixed date, no RRULE in the event', () => {
  const e = events.oneoffs.find((x) => x.date === '2027-02-20');
  const u = unfold(eventIcs(e, { now: NOW }));
  assert.match(u, /DTSTART;TZID=America\/New_York:20270220T120000/);
  const ev = u.slice(u.indexOf('BEGIN:VEVENT'));
  assert.doesNotMatch(ev, /RRULE/);
});

test('no announced time: the .ics is an all-day entry that says so, the label says so, next to a timed event', () => {
  const e = events.oneoffs.find((x) => x.date === '2027-01-03'), timed = { ...e, id: 'b', title: 'B', time: '19:00' };
  const u = unfold(eventIcs(e, { now: NOW })), ev = u.slice(u.indexOf('BEGIN:VEVENT'));
  assert.match(ev, /\r\nDTSTART;VALUE=DATE:20270103\r\n/);
  assert.match(ev, /\r\nDESCRIPTION:Start time not announced yet\.\r\n/);
  assert.doesNotMatch(u, /null|NaN|undefined/);
  assert.match(unfold(eventIcs(timed, { now: NOW })), /DTSTART;TZID=America\/New_York:20270103T190000\r\n/);
  assert.equal(signupLabel(e), 'Monthly cEDH Championship, Sun Jan 3, time to be announced');
  assert.equal(signupLabel(timed), 'B, Sun Jan 3, 7pm');
  assert.deepEqual(upcomingOneoffs([e, timed], '2027-01-03').map((x) => x.time), ['19:00', null]);
});

test('hostile title cannot add properties', () => {
  const u = unfold(eventIcs({ id: 'x', date: '2026-12-01', time: '19:00', title: 'A\r\nATTENDEE:mailto:x@y.z\r\nEND:VEVENT', game: 'Magic', fee: 5, certainty: 'Confirmed' }, { now: NOW }));
  assert.doesNotMatch(u, /^ATTENDEE:/m);
  assert.equal((u.match(/^END:VEVENT/gm) ?? []).length, 1);
});

test('next weekday is computed in the store zone', () => {
  assert.equal(nextWeekday(4, 'America/New_York', NOW), '2026-11-19'); // Thursday evening in NY is still Thursday, though UTC says Friday
  assert.equal(nextWeekday(1, 'America/New_York', NOW), '2026-11-23');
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

test('game ids match games.json; dateParts', () => {
  const ids = JSON.parse(read('src/data/games.json')).map((g) => g.id);
  for (const e of [...events.weekly, ...events.oneoffs]) assert.ok(ids.includes(gameId(e.game)), e.game);
  assert.deepEqual(dateParts('2026-11-21'), { dom: '21', mon: 'Nov', dow: 'Sat' });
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
  assert.equal(signupLabel(e), 'Draft FNM, Fri Nov 20, 7pm');
  assert.equal(e.fee_cents, 2000);
  assert.deepEqual(seedEvents([{ ...events.weekly[0], certainty: 'Unverified' }], '2026-11-19'), []);
});

test('the build writes no tracked files', () => {
  assert.equal(JSON.parse(read('package.json')).scripts.prebuild, undefined, 'build writes no tracked files');
});

test('sign-up never offers past nights: the night itself is the last one offered', () => {
  const nights = seedEvents(events.weekly, '2026-11-19');
  const first = nights[0].date, last = nights.at(-1).date;
  assert.equal(upcomingSignup(nights, first).length, nights.length);
  assert.equal(upcomingSignup(nights, '2026-11-21').every((e) => e.date >= '2026-11-21'), true);
  assert.ok(upcomingSignup(nights, '2026-11-21').length < nights.length);
  assert.deepEqual([...new Set(upcomingSignup(nights, last).map((e) => e.date))], [last]); // the night itself is still offered
  assert.deepEqual(upcomingSignup(nights, '2099-01-01'), []); // every seeded night stale: nothing offered
});

test('seed generator is deterministic for a date', () => {
  const a = seedEvents(events.weekly, '2026-11-19'), b = seedEvents(events.weekly, '2026-11-19');
  assert.deepEqual(a, b);
  assert.equal(seedSql(events, '2026-11-19'), seedSql(events, '2026-11-19'));
  assert.notDeepEqual(a.map((r) => r.date), seedEvents(events.weekly, '2026-12-03').map((r) => r.date));
});

test('.ics for an unknown fee has no fee line; a known fee keeps "Fee: $N."', () => {
  const base = { id: 'x', date: '2026-12-01', time: '19:00', title: 'A', game: 'Magic', certainty: 'Confirmed' };
  assert.doesNotMatch(unfold(eventIcs({ ...base, fee: null }, { now: NOW })), /Fee/);
  assert.match(unfold(eventIcs({ ...base, fee: 5 }, { now: NOW })), /DESCRIPTION:Fee: \$5\./);
});

test('special nights link to a release by id that exists in releases.json (data-driven)', () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const ev = JSON.parse(fs.readFileSync(path.join(root, 'src/data/events.json'), 'utf8'));
  const rel = JSON.parse(fs.readFileSync(path.join(root, 'src/data/releases.json'), 'utf8'));
  const linked = ev.oneoffs.filter((e) => e.release);
  for (const e of linked) assert.ok(rel.some((r) => r.id === e.release), e.id);
});
