// Seven days from today as plain data, and tonight in words. No DOM. Hours, dates and times come from the store modules.
import { DAYS, DAY_SHORT, HOLIDAY, addDays, byTime, doorsOn, eventsToday, fmtTime, mins, zoned } from './hours.js';

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayParts = (date) => ({ mon: MON[+date.slice(5, 7) - 1], dom: String(+date.slice(8)) });
export const money = (c) => (c === null || c === undefined ? '' : c === 0 ? 'Free' : '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100));

// By time, then by name: the page's own list and live data then never swap two events that start together.
export const inOrder = (a, b) => byTime(a, b) || a.title.localeCompare(b.title);
// A row of the page's own data in the shape of /api/live.
export const asRow = (e, date) => ({ id: e.date ? e.id : e.id + '-' + date, date, time: e.time, game: e.game, title: e.label ?? e.title,
  fee_cents: e.fee === null || e.fee === undefined ? null : Math.round(e.fee * 100), seats: e.cap ?? null, seats_left: null, signup_url: e.signup ?? '', cancelled: false });
// From the page's own weekly list, for when live data has not arrived or cannot.
export function builtIn(data, tz, now, days = 28) {
  const start = Date.parse(zoned(tz, now).date + 'T17:00:00Z');
  return Array.from({ length: days }, (_, i) => { const at = new Date(start + i * 864e5), date = at.toISOString().slice(0, 10);
    return eventsToday(data, tz, at).map((e) => asRow(e, date)); }).flat();
}
// Championship dates: the built ones, each following its live row. Live data is complete for 28 days, so a nearer one missing there is hidden.
export function champRows(oneoffs, today, live) {
  const end = addDays(today, 28).date, by = new Map(live?.map((e) => [e.id, e]));
  return oneoffs.map((e) => by.get(e.id) ?? (live && e.date < end ? null : asRow(e, e.date))).filter((e) => e && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}
// One date on a championship card: what it costs and when, then the word at the end, a link only when there is something to join.
export const champLine = (e) => ({ facts: [e.time ? 'Starts at ' + fmtTime(e.time) : '', e.fee_cents ? money(e.fee_cents) : ''].filter(Boolean).join(', '),
  word: e.cancelled ? 'Cancelled' : seatWord(e), href: !e.cancelled && joins(e) ? seatHref(e) : null });

// Seven days from day `from` (0, 7, 14 or 21; i = days from today). holiday = { from, until } or nothing; typed = the dates a manager gave their own hours, as in
// /api/live. shut = nobody is there that day; rest = how that is said; back = the next day the doors open, also past the seven.
export function sevenDays(rows, hours, tz, now, holiday, typed = [], from = 0) {
  const { date: today, min } = zoned(tz, now);
  const days = Array.from({ length: 14 }, (_, n) => { const i = from + n, { date, day } = addDays(today, i), events = rows.filter((e) => e.date === date).sort(inOrder), own = typed.find((x) => x.date === date), h = own ? own.open && own : hours[day];
    return { date, day, i, name: DAYS[day], short: DAY_SHORT[day], ...dayParts(date), hours: h, doors: doorsOn(hours, { date, day }, rows, holiday, i ? -1 : min, typed), events,
      shut: !h && (!!own || events.every((e) => e.cancelled)), rest: !own ? DAYS[day] + 's we rest' : i ? 'Closed' : 'Closed today', off: events.filter((e) => e.cancelled).map((e) => e.title + ' is cancelled.') }; });
  return days.slice(0, 7).map((d, n) => ({ ...d, back: days.slice(n + 1).find((x) => x.doors.open || x.doors.holiday) }));
}
// "Back on Thursday at 2pm. EDH Open Play at 5pm."
export function backOn({ back }) {
  if (!back) return ''; if (back.doors.holiday) return HOLIDAY + '.';
  const e = back.events.find((x) => !x.cancelled), day = 'Back on ' + back.name + ' at ' + fmtTime(back.doors.open);
  return !e ? day + '.' : e.time === back.doors.open ? day + ' with ' + e.title + '.' : day + '. ' + e.title + (e.time ? ' at ' : ', ') + fmtTime(e.time) + '.';
}

// Which stage is this night at? 'off' cancelled, 'on' started in the last four hours, 'past' before that or after closing, 'full', 'free' to join, or 'check'.
// doors = that day's: from closing time only what starts after it still counts. Nobody confirmed the hours of a holiday, so a night there is 'check', unless you can still sign up for it elsewhere.
export function state(e, isToday, min, doors) {
  if (e.cancelled) return 'off';
  const over = doors && min >= doors.ends && !(e.time && mins(e.time) >= doors.ends);
  const gone = isToday && (over || (e.time && mins(e.time) <= min));
  if (doors?.holiday && (gone || !outside(e))) return 'check';
  if (gone) return !over && min - mins(e.time) < 240 ? 'on' : 'past';
  return e.seats_left === 0 ? 'full' : 'free';
}
export const stateWord = (e, s) => ({ off: 'Cancelled', check: 'Check first', on: 'On now', past: e.time ? 'Started earlier' : 'Closed for tonight' })[s];
export const seatText = (e) => (e.seats_left === 0 ? 'full' : e.seats_left !== null && e.seats_left !== undefined && e.seats_left < e.seats ? e.seats_left + (e.seats_left === 1 ? ' seat left' : ' seats left') : e.seats ? e.seats + ' seats' : '');
// Only http(s) links, whatever was typed.
export const outside = (e) => { try { const u = new URL(e.signup_url); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
// The one test for "can you sign up here": a seat count or a fee (D26). An outside link signs up elsewhere. Any other night is a walk-in.
export const takesSeats = (e) => !outside(e) && (e.seats > 0 || e.fee_cents > 0);
export const joins = (e) => !!outside(e) || takesSeats(e);
export const seatHref = (e) => outside(e)?.href ?? '/events/?night=' + encodeURIComponent(e.id) + '#seat';
export const seatWord = (e) => { const u = outside(e); return u ? (/(^|\.)topdeck\.gg$/.test(u.hostname) ? 'Register on TopDeck' : 'Register online') : !takesSeats(e) ? 'Just come in' : e.seats_left === 0 ? 'Join the waitlist' : 'Hold a seat'; };

const NB = String.fromCharCode(160); // keeps "at 6" on one line
const clock = (t) => (mins(t) >= 1020 ? 'tonight at' + NB + fmtTime(t).replace('pm', '') : 'today at' + NB + fmtTime(t));
// { say, more, event, go } for the hero: the next thing you can still join, then what is already going. With no event left, go says the shop is open; after closing and on a closed day neither is there.
export function tonight(week, min) {
  const [day] = week, { doors, off } = day, stage = (e) => state(e, true, min, { ...doors, holiday: false }), on = day.events.filter((e) => stage(e) === 'on'), next = day.events.find((e) => ['free', 'full'].includes(stage(e)));
  if (doors.holiday) return { event: null, say: HOLIDAY, more: [next && next.title + ' ' + (next.time ? clock(next.time) : 'today') + '.', ...off].filter(Boolean).join(' ') };
  const going = on.length ? [on.map((e) => e.title).join(' and ') + (on.length > 1 ? ' are on now.' : ' is on now.')] : [];
  if (next?.time) { const seats = seatText(next), facts = [money(next.fee_cents), seats === 'full' ? '' : seats].filter(Boolean).join(', ');
    const when = clock(next.time); // a very long name goes after the time, so the time is never the part that is cut
    return { event: next, say: next.title.length > 34 ? when[0].toUpperCase() + when.slice(1) + ': ' + next.title : next.title + ' ' + when, more: [facts && facts + '.', !joins(next) && 'Just come in.', seats === 'full' && 'Full, with a waitlist.', ...going, ...off].filter(Boolean).join(' ') }; }
  if (next) return { event: next, say: next.title + ' today', more: ['Start time to be announced.', !joins(next) && 'Just come in.', ...going, ...off].filter(Boolean).join(' ') };
  if (on.length) return { event: null, go: true, say: on[0].title + ' is on now', more: ['Come in and join.', ...off].join(' ') };
  if (doors.over) return { event: null, say: 'Closed for tonight', more: backOn(day) };
  if (day.shut) return { event: null, say: day.rest, more: [backOn(day), ...off].join(' ') };
  return { event: null, go: true, say: mins(day.hours.close) > 1020 ? 'Free play tonight' : 'Free play today', more: [...off, 'Nothing is booked, so the tables are yours until ' + fmtTime(day.hours.close) + '.'].join(' ') };
}
// Who teaches, and when: the next night with a beginner's title.
export function teacher(rows, today) { const e = rows.find((x) => !x.cancelled && x.date >= today && x.time && /learn to play|beginner/i.test(x.title)); return e ? 'Magic Academy teaches Magic on ' + DAYS[new Date(e.date + 'T12:00:00Z').getUTCDay()] + 's at ' + fmtTime(e.time).replace(/pm$/, '') + '.' : 'Tell us at the counter and we will show you how.'; }
// "Fri 7pm and Sat 6pm": when a kind of night happens, from the next four weeks.
export const fold = (rows) => [...new Set(rows.map((e) => DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + (e.time ? ' ' + fmtTime(e.time) : '')))].slice(0, 3).join(' and ');
// Has the page been open so long that "tonight" may be wrong? A new store date, or an hour.
export const isOld = (from, now, tz) => now - from >= 36e5 || zoned(tz, from).date !== zoned(tz, now).date;
