// One night as a calendar file, made in the page, because a night a manager adds is only in the live list. Times are the store's wall clock; no end
// time, because the store has not given one.
import { SUITS, suitOf, suitsOf } from './art.js';
import { joins, money } from './nights.js';

const TZID = 'America/New_York';
const ZONE = ['BEGIN:VTIMEZONE', 'TZID:' + TZID, 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE'];
// Typed text stays one line of text: a line break becomes a space, other control characters go, backslash, semicolon and comma are escaped.
export const icsText = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/\p{Cc}/gu, '').replace(/[\\;,]/g, '\\$&');
// A line holds 75 bytes, never cut inside a letter; the next one starts with a space, which counts.
export function fold(line) {
  const enc = new TextEncoder(), out = []; let cur = '', n = 0, max = 75;
  for (const ch of line) { const w = enc.encode(ch).length; if (n + w > max) { out.push(cur); cur = ''; n = 0; max = 74; } cur += ch; n += w; }
  return [...out, cur].join('\r\n ');
}
export function ics(e, stamp = new Date()) {
  const day = e.date.replaceAll('-', '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mulligan Games//Events//EN', ...ZONE, 'BEGIN:VEVENT', 'UID:' + icsText(e.id) + '@mulligan-games', 'DTSTAMP:' + stamp.toISOString().replace(/[-:]|\.\d+/g, ''),
    e.time ? 'DTSTART;TZID=' + TZID + ':' + day + 'T' + e.time.replace(':', '') + '00' : 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:' + icsText(e.title + ', Mulligan Games'), 'LOCATION:' + icsText('Mulligan Games, 445 York Road, Warminster, PA 18974'),
    'DESCRIPTION:' + icsText([e.time ? 'Nights can change.' : 'Start time to be announced.', e.fee_cents > 0 && 'Fee: ' + money(e.fee_cents) + '.', 'Check the site before you travel.'].filter(Boolean).join(' ')), 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export function save(e) {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([ics(e)], { type: 'text/calendar' }));
  a.href = url; a.download = 'mulligan-games-' + e.date + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// Here and not in art.js, because only Events and its build need it and Home has no byte to spare.
// The filter on Events: one button for each kind of night that is on, the most frequent first. The build writes the first ones (events.astro), so they stand from the first frame.
export function suitIds(rows) {
  const count = {}; for (const e of rows) if (!e.cancelled) count[suitOf(e)] = (count[suitOf(e)] ?? 0) + 1;
  return Object.keys(SUITS).filter((s) => count[s]).sort((a, b) => count[b] - count[a]);
}
// The two nights a day card names: the kind chosen before all others, then what takes seats. The kind chosen also stands first; the rest goes by time.
export function twoOf(events, fits) {
  const rank = (e) => !fits(e) * 2 + (e.cancelled || !joins(e)), two = events.toSorted((a, b) => rank(a) - rank(b)).slice(0, 2);
  return events.filter((e) => two.includes(e)).sort((a, b) => !fits(a) - !fits(b));
}
// The signs of a day, six at most: the kind chosen, then the crown, which Visit tells people to look for. Neither is the one left out.
export function signsOf(events, fits) {
  const rank = (s) => !events.some((e) => suitOf(e) === s && fits(e)) * 2 + (s !== 'crown');
  return suitsOf(events).sort((a, b) => rank(a) - rank(b)).slice(0, 6);
}
