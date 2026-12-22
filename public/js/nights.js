// Seven days as plain data, and tonight in words. No DOM.
import { DAYS, DAY_SHORT, addDays, byTime, closedFor, dayWord, doorsOn, eventsToday, fmtTime, hoursText, mins, unsure, zoned } from './hours.js';
export { closedFor, dayWord, unsure }; // Today or Tonight: written once, in hours.js, because the header needs it too
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const GAMES = { magic: 'Magic', pokemon: 'Pokemon', 'one-piece': 'One Piece', riftbound: 'Riftbound', hololive: 'Hololive', tabletop: 'Tabletop', dnd: 'D&D' }; // short names by the ids of games.json
export const dayParts = (date) => ({ mon: MON[+date.slice(5, 7) - 1], dom: String(+date.slice(8)) });
export const dateText = (d) => d.mon + NB + d.dom; // never cut in two at the end of a line
export const money = (c) => (c === null || c === undefined ? '' : c === 0 ? 'Free' : '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100));

// By time, then by name: the page's own list and live data then never swap two events that start together.
export const inOrder = (a, b) => byTime(a, b) || a.title.localeCompare(b.title);
// A row of the page's own data in the shape of /api/live.
export const asRow = (e, date) => ({ id: e.date ? e.id : e.id + '-' + date, date, time: e.time, game: e.game, title: e.label ?? e.title,
  fee_cents: e.fee === null || e.fee === undefined ? null : Math.round(e.fee * 100), seats: e.cap ?? null, seats_left: null, signup_url: e.signup ?? '', cancelled: false });
// The page's own list, until live data is there or when it cannot come.
export function builtIn(data, tz, now, days = 28) {
  const start = Date.parse(zoned(tz, now).date + 'T17:00:00Z');
  return Array.from({ length: days }, (_, i) => { const at = new Date(start + i * 864e5), date = at.toISOString().slice(0, 10);
    return eventsToday(data, tz, at).map((e) => asRow(e, date)); }).flat();
}
// Championship dates, each following its live row. Live data is complete for 28 days: one missing there is hidden. live is false when it did not come.
export function champRows(oneoffs, today, live) {
  const end = addDays(today, 28).date, by = new Map((live || []).map((e) => [e.id, e]));
  return oneoffs.map((e) => by.get(e.id) ?? (live && e.date < end ? null : asRow(e, e.date))).filter((e) => e && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}
// One date on a championship card: what it costs and when, then the word at the end, a link only when there is something to join. check = nobody confirmed that date.
export const champLine = (e, check = false) => ({ facts: [e.time ? 'Starts at ' + fmtTime(e.time) : '', e.fee_cents ? money(e.fee_cents) : ''].filter(Boolean).join(', '),
  word: e.cancelled ? 'Cancelled' : check && !outside(e) ? 'Check first' : seatWord(e), href: !e.cancelled && joins(e) && (!check || outside(e)) ? seatHref(e) : null });

// Seven days from day `from` (0, 7, 14 or 21; i = days from today). holiday = { from, until } or nothing; typed = the dates a manager gave their own hours, as in
// /api/live. own = this date is one of them. shut = nobody is there that day; rest = how that is said; back = the next day the doors open, also past the seven.
export function sevenDays(rows, hours, tz, now, holiday, typed = [], from = 0) {
  const { date: today, min } = zoned(tz, now);
  const days = Array.from({ length: 14 }, (_, n) => { const i = from + n, { date, day } = addDays(today, i), events = rows.filter((e) => e.date === date).sort(inOrder), cut = events.filter((e) => e.cancelled), own = typed.find((x) => x.date === date), h = own ? own.open && own : hours[day];
    return { date, day, i, name: DAYS[day], short: DAY_SHORT[day], ...dayParts(date), hours: h, own: !!own, doors: doorsOn(hours, { date, day }, rows, holiday, i ? -1 : min, typed), events,
      shut: !h && (!!own || events.every((e) => e.cancelled)), rest: !own ? DAYS[day] + 's we rest' : i ? 'Closed' : 'Closed today', off: !h && cut[1] && cut.length === events.length ? [(cut[2] ? 'All ' + cut.length : 'Both') + ' nights are cancelled.'] : cut.map((e) => e.title + ' is cancelled.') }; });
  return days.slice(0, 7).map((d, n) => ({ ...d, back: days.slice(n + 1).find((x) => x.doors.open || x.doors.holiday) }));
}
export const whenText = (d) => dateText(d) + (d.own && d.hours ? ', ' + hoursText(d.hours) : '');
// "Back on Thursday at 2pm. EDH Open Play at 5pm."
export function backOn({ back }) {
  if (!back) return ''; if (back.doors.holiday) return back.name + '’s hours are not confirmed. Check first.';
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
export const stateWord = (e, s, min) => ({ off: 'Cancelled', check: 'Check first', on: 'On now', past: e.time ? 'Started earlier' : closedFor(min) })[s];
// A number only from the live list (seats_left): the page's own list says that a night takes seats, not how many.
export const seatText = (e) => (e.seats_left === 0 ? 'full' : !e.seats || (e.seats_left ?? null) === null ? '' : e.seats_left < e.seats ? e.seats_left + (e.seats_left === 1 ? ' seat left' : ' seats left') : e.seats + ' seats');
// Only http(s) links, whatever was typed.
export const outside = (e) => { try { const u = new URL(e.signup_url); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
// The one test for "can you sign up here": a seat count or a fee (D26). An outside link signs up elsewhere. Any other night is a walk-in.
export const takesSeats = (e) => !outside(e) && (e.seats > 0 || e.fee_cents > 0);
export const joins = (e) => !!outside(e) || takesSeats(e);
export const seatHref = (e) => outside(e)?.href ?? '/events/?night=' + encodeURIComponent(e.id) + '#seat';
export const seatWord = (e) => { const u = outside(e); return u ? (/(^|\.)topdeck\.gg$/.test(u.hostname) ? 'Register on TopDeck' : 'Register online') : !takesSeats(e) ? 'Just come in' : e.seats_left === 0 ? 'Join the waitlist' : 'Hold a seat'; };

// One plain line for each kind of night, by the words in its title; first match wins. For the week list and Ways to play.
const KINDS = [[/championship/i, 'A tournament, with a title for the winner.'],
  [/^(?!.*cedh).*\b(commander|edh)\b/i, 'Four people at one table, each with their own deck of 100 cards.'],
  [/draft/i, 'No deck needed. You build one here from new packs, one card at a time.'],
  [/^(?!.*not.so.pauper).*pauper/i, 'Bring a deck of common cards only, the ones packs hold most of.'],
  [/standard/i, 'Bring a deck made only of newer Magic cards.'],
  [/pre-?modern/i, 'Bring a deck of Magic cards that first came out from 1995 to 2003.'],
  [/avalon hill|board game/i, 'Board games, not card games, at a table anybody can join.', 'tabletop'],
  [/deck building/i, 'Learn how to choose the cards for a deck of your own.']];
// [words in bold, the rest]
export function kindLine({ game, title }) {
  const line = KINDS.find(([re, , g = 'magic']) => g === game && re.test(title))?.[1]; if (line) return ['', line];
  return /learn to play/i.test(title) ? ['Never played' + (GAMES[game] ? ' ' + GAMES[game] : '') + '? ', 'This is the one for you. Come as you are.'] : ['', ''];
}

// After you hold a seat (js/events.js) the live list is up to a minute behind, so for two minutes this tab counts yours too. For the form it also keeps how many you took: { night: [left or null, time, taken] }, nobody's name.
export const own = {};
export function counted(rows) {
  try { Object.assign(own, JSON.parse(sessionStorage.getItem('held'))); } catch { /* storage blocked: this page still knows */ }
  return rows.map((e) => { const [left, at] = own[e.id] ?? []; return Number.isInteger(left) && Number.isInteger(e.seats_left) && Date.now() - at < 12e4 ? { ...e, seats_left: Math.min(e.seats_left, left) } : e; });
}

const NB = String.fromCharCode(160); // keeps "at 6" on one line
const clock = (t) => (mins(t) >= 1020 ? 'tonight at' + NB + fmtTime(t).replace('pm', '') : 'today at' + NB + fmtTime(t));
// { say, more, event, go } for the hero: the next thing you can still join, then what is already going. With no event left, go says the shop is open; after closing and on a closed day neither is there.
export function tonight(week, min) {
  const [day] = week, { doors, off } = day, stage = (e) => state(e, true, min, { ...doors, holiday: false }), on = day.events.filter((e) => stage(e) === 'on'), next = day.events.find((e) => ['free', 'full'].includes(stage(e)));
  if (doors.holiday) return { event: null, say: 'Check today’s hours first', more: ['They are not confirmed.', next && 'Planned: ' + next.title + ' ' + (next.time ? clock(next.time) : 'today') + '.', ...off].filter(Boolean).join(' ') };
  if (next?.time) { const seats = seatText(next), facts = [money(next.fee_cents), seats === 'full' ? '' : seats].filter(Boolean).join(', ');
    const when = clock(next.time); // a very long name goes after the time, so the time is never the part that is cut
    return { event: next, say: next.title.length > 34 ? when[0].toUpperCase() + when.slice(1) + ': ' + next.title : next.title + ' ' + when, more: [facts && facts + '.', !joins(next) && 'Just come in.', seats === 'full' && 'Full, with a waitlist.', ...off].filter(Boolean).join(' ') }; }
  if (next) return { event: next, say: next.title + ' today', more: ['Start time to be announced.', !joins(next) && 'Just come in.', ...off].filter(Boolean).join(' ') };
  if (on.length) return { event: null, go: true, say: on[0].title + ' is on now', more: ['Come in and join.', ...off].join(' ') };
  if (doors.over) return { event: null, say: closedFor(min), more: backOn(day) };
  if (day.shut) return { event: null, say: day.rest, more: [backOn(day), ...off].join(' ') };
  return { event: null, go: true, say: 'Open ' + dayWord(min).toLowerCase(), more: [...off, (day.events.length ? 'Nothing else' : 'Nothing') + ' is booked. Come in anyway.'].join(' ') };
}
// The next night for beginners, on a date with known hours.
export function teacher(rows, { date: today, min }, check = () => false) {
  const e = rows.find((x) => !x.cancelled && x.time && (x.date > today || (x.date === today && mins(x.time) > min)) && /learn to play|beginner/i.test(x.title) && !check(x.date));
  if (!e) return 'Say so at the counter. Everybody started somewhere.';
  return 'Learn ' + (GAMES[e.game] ?? 'to play') + ' ' + (e.date === today ? clock(e.time) : 'on ' + DAYS[addDays(e.date, 0).day] + ', ' + dateText(dayParts(e.date)) + ' at' + NB + fmtTime(e.time)) + '.';
}
// "Wed 7pm, Fri 7pm and Sat 6pm": when a kind of night happens, from the next four weeks.
export const fold = (rows) => [...new Set(rows.map((e) => DAY_SHORT[addDays(e.date, 0).day] + (e.time ? ' ' + fmtTime(e.time) : '')))].slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1');
// The foot of a card in Ways to play. on = its nights in the next four weeks; one on every usual open day is counted over the next seven days instead, sure dates only.
export function wayFoot(on, today, openDays, check = () => false) {
  if (!on.length) return 'None on the calendar yet';
  const days = new Set(on.map((e) => addDays(e.date, 0).day)), end = addDays(today, 7).date, n = new Set(on.filter((e) => e.date < end && !check(e.date)).map((e) => e.date)).size;
  return n && openDays.every((d) => days.has(d)) ? n + ' of the next 7 days' : fold(on);
}
// After a sale's name, with a full stop when the store typed none.
export function saleLine({ details, ends_on }) {
  const d = (details ?? '').trim().replace(/[\s,]+$/, '');
  return (d && d + (/[.!?]$/.test(d) ? ' ' : '. ')) + 'Until ' + dateText(dayParts(ends_on)) + '.';
}
// Open so long that "tonight" may be wrong: a new store date, or an hour.
export const isOld = (from, now, tz) => now - from >= 36e5 || zoned(tz, from).date !== zoned(tz, now).date;
