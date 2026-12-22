// Seven days from today as plain data, and tonight in words. No DOM. Hours, dates and times come from the store modules.
import { DAYS, DAY_SHORT, byTime, eventsToday, fmtTime, hoursText, zoned } from '/public/js/hours.js';

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const mins = (t) => (t ? +t.slice(0, 2) * 60 + +t.slice(3) : 1440);
export const dayParts = (date) => ({ mon: MON[+date.slice(5, 7) - 1], dom: String(+date.slice(8)) });
export const money = (c) => (c === null || c === undefined ? '' : c === 0 ? 'Free' : '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100));

// From the page's own weekly list, for when live data has not arrived or cannot.
export function builtIn(data, tz, now, days = 28) {
  const start = Date.parse(zoned(tz, now).date + 'T17:00:00Z');
  return Array.from({ length: days }, (_, i) => { const at = new Date(start + i * 864e5), date = at.toISOString().slice(0, 10);
    return eventsToday(data, tz, at).map((e) => ({ id: e.date ? e.id : e.id + '-' + date, date, time: e.time, game: e.gameId ?? { Magic: 'magic', Pokemon: 'pokemon', Tabletop: 'tabletop' }[e.game] ?? 'other', title: e.label,
      fee_cents: e.fee === null || e.fee === undefined ? null : Math.round(e.fee * 100), seats: e.cap ?? null, seats_left: null, signup_url: e.signup ?? '', cancelled: false })); }).flat();
}

export const nextDates = (from, n) => Array.from({ length: n }, (_, i) => { const t = new Date(Date.parse(from + 'T12:00:00Z') + i * 864e5); return { date: t.toISOString().slice(0, 10), day: t.getUTCDay() }; });
// The hours of one date. days = dates with their own hours, { date, open, close }, both empty = closed. Such a date wins over the usual hours.
export const dayHours = (hours, days, date) => { const d = days.find((x) => x.date === date); return d ? (d.open ? { open: d.open, close: d.close } : null) : hours[new Date(date + 'T12:00:00Z').getUTCDay()]; };

// shut = nobody is there that day. typed = the date has its own hours.
export function sevenDays(rows, hours, tz, now, days = []) {
  const today = zoned(tz, now).date, start = Date.parse(today + 'T17:00:00Z');
  return Array.from({ length: 7 }, (_, i) => { const at = new Date(start + i * 864e5), date = at.toISOString().slice(0, 10), day = at.getUTCDay(), h = dayHours(hours, days, date), events = rows.filter((e) => e.date === date).sort(byTime);
    return { date, day, i, name: DAYS[day], short: DAY_SHORT[day], ...dayParts(date), hours: h, open: hoursText(h), events, typed: days.some((x) => x.date === date), shut: !h && events.every((e) => e.cancelled) }; });
}

// Which stage is this night at? 'off' cancelled, 'on' started in the last four hours, 'past' before that, 'full', or 'free' to join.
export function state(e, isToday, min) {
  if (e.cancelled) return 'off';
  if (isToday && e.time && mins(e.time) <= min) return min - mins(e.time) < 240 ? 'on' : 'past';
  return e.seats_left === 0 ? 'full' : 'free';
}
export const seatText = (e) => (e.seats_left === 0 ? 'full' : e.seats_left !== null && e.seats_left !== undefined && e.seats_left < e.seats ? e.seats_left + (e.seats_left === 1 ? ' seat left' : ' seats left') : e.seats ? e.seats + ' seats' : '');
// Only http(s) links, whatever was typed.
const outside = (e) => { try { const u = new URL(e.signup_url); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
// The one test for "can you sign up here": a seat count or a fee (D26). An outside link signs up elsewhere. Any other night is a walk-in.
export const takesSeats = (e) => !outside(e) && (e.seats > 0 || e.fee_cents > 0);
export const joins = (e) => !!outside(e) || takesSeats(e);
export const seatHref = (e) => outside(e)?.href ?? '/events/?night=' + encodeURIComponent(e.id) + '#seat';
export const seatWord = (e) => { const u = outside(e); return u ? (/(^|\.)topdeck\.gg$/.test(u.hostname) ? 'Register on TopDeck' : 'Register online') : !takesSeats(e) ? 'Just come in' : e.seats_left === 0 ? 'Join the waitlist' : 'Hold a seat'; };

const NB = String.fromCharCode(160); // keeps "at 6" on one line
const clock = (t) => (mins(t) >= 1020 ? 'tonight at' + NB + fmtTime(t).replace('pm', '') : 'today at' + NB + fmtTime(t));
// "Mondays we rest" is a habit. A date that is typed as closed is only that date.
export const rest = (d) => (!d.typed ? d.name + 's we rest' : d.i ? 'Closed' : 'Closed today');
// { say, more, event, go } for the hero: the next thing you can still join, then what is already going. With no event left, go says the shop is open.
export function tonight(week, min) {
  const [day] = week, on = day.events.filter((e) => state(e, true, min) === 'on'), next = day.events.find((e) => ['free', 'full'].includes(state(e, true, min)));
  const off = day.events.filter((e) => e.cancelled).map((e) => e.title + ' is cancelled.');
  const going = on.length ? [on.map((e) => e.title).join(' and ') + (on.length > 1 ? ' are on now.' : ' is on now.')] : [];
  if (next?.time) { const seats = seatText(next), facts = [money(next.fee_cents), seats === 'full' ? '' : seats].filter(Boolean).join(', ');
    const when = clock(next.time); // a very long name goes after the time, so the time is never the part that is cut
    return { event: next, say: next.title.length > 34 ? when[0].toUpperCase() + when.slice(1) + ': ' + next.title : next.title + ' ' + when, more: [facts && facts + '.', !joins(next) && 'Just come in.', seats === 'full' && 'Full, with a waitlist.', ...going, ...off].filter(Boolean).join(' ') }; }
  if (next) return { event: next, say: next.title + ' today', more: ['Start time to be announced.', !joins(next) && 'Just come in.', ...going, ...off].filter(Boolean).join(' ') };
  if (!day.hours) { const back = week.find((d) => d.i && d.hours), first = back?.events.find((e) => !e.cancelled);
    return { event: null, say: rest(day), more: back ? 'Back on ' + back.name + ' at ' + fmtTime(back.hours.open) + (first ? ' with ' + first.title + '.' : '.') : '' }; }
  if (on.length) return { event: null, go: true, say: on[0].title + ' is on now', more: ['Come in and join.', ...off].join(' ') };
  return { event: null, go: true, say: 'Free play tonight', more: [...off, 'Nothing is booked, so the tables are yours until ' + fmtTime(day.hours.close) + '.'].join(' ') };
}
// Who teaches, and when: the next night with a beginner's title.
export function teacher(rows, today) { const e = rows.find((x) => !x.cancelled && x.date >= today && x.time && /learn to play|beginner/i.test(x.title)); return e ? 'Magic Academy teaches Magic on ' + DAYS[new Date(e.date + 'T12:00:00Z').getUTCDay()] + 's at ' + fmtTime(e.time).replace(/pm$/, '') + '.' : 'Tell us at the counter and we will show you how.'; }
// "Fri 7pm and Sat 6pm": when a kind of night happens, from the next four weeks.
export const fold = (rows) => [...new Set(rows.map((e) => DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + (e.time ? ' ' + fmtTime(e.time) : '')))].slice(0, 3).join(' and ');
