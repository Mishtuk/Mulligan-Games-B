// Words, money and dates for the managers' screens. No page code in here.
import { DAYS, DAY_SHORT, fmtTime, hoursText } from '../hours.js';
import { GAMES, MON, joins, seatWord, state, stateWord, takesSeats } from '../nights.js';

export const GAME = { ...GAMES, other: 'Other' };
export const COND = { NM: 'Near mint', LP: 'Light play', MP: 'Medium play', HP: 'Heavy play', DMG: 'Damaged' };
export const n = (count, one, many = one + 's') => count + ' ' + (count === 1 ? one : many);
export const list = (words) => (words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words.at(-1));

export const dollars = (c) => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// "" is null (no price). "3", "3.5", ".5", "$3.50" and "1,200" are cents. Anything else, such as "3,50", is undefined: ask again, never guess.
export function cents(s) {
  const text = String(s).trim(), m = /^\$?\s*(\d{1,3}(?:,\d{3})+|\d+)?(?:\.(\d{0,2}))?$/.exec(text);
  if (!text) return null;
  return m && (m[1] || m[2]) ? Number((m[1] ?? '0').replaceAll(',', '')) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : undefined;
}
// An item at 0 is an item without a price: the website says "Ask at the counter" for both. A fee of 0 stays 0.
export const itemCents = (s) => { const c = cents(s); return c === 0 ? null : c; };

const noon = (date) => new Date(date + 'T12:00:00Z');
export const dayOf = (date) => noon(date).getUTCDay();
export const plus = (date, days) => new Date(+noon(date) + days * 864e5).toISOString().slice(0, 10);
export const md = (date) => MON[+date.slice(5, 7) - 1] + ' ' + +date.slice(8);
export const sayDay = (date) => DAYS[dayOf(date)] + ', ' + md(date);
export const shortDay = (date) => DAY_SHORT[dayOf(date)] + ', ' + md(date);
export const sayWhen = (e) => sayDay(e.date) + ', ' + fmtTime(e.time);
// "Dec 28 to Jan 3", "Jan 11 to 17"
export const span = (a, b) => (a === b ? md(a) : md(a) + ' to ' + (a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8) : md(b)));
// The dates from today on that nobody has confirmed. holiday = { from, until } or nothing, doors(date) = what the public pages know of it.
export function unsureDates(today, holiday, doors) {
  const out = []; if (holiday) for (let d = holiday.from < today ? today : holiday.from; d <= holiday.until; d = plus(d, 1)) if (doors(d).holiday) out.push(d);
  return out;
}
// The form for one date. choice = 'usual', 'other', 'closed' or '' (nothing chosen yet); unsure = nobody has confirmed the date; own = it has hours of its own now.
// Usual hours are typed in only where that confirms something. Any other date has them by itself, so there its own hours go (hidden) and an early championship keeps its start.
export function dayForm(date, choice, unsure, own) {
  const away = choice === 'usual' && !!date && !unsure, name = date && sayDay(date);
  return { hidden: Number(away), button: !date || !choice ? 'Save' : away ? 'Use usual hours' : { usual: 'Confirm ', other: 'Change ', closed: 'Close ' }[choice] + name,
    wrong: !choice ? 'Choose one' : away && !own ? md(date) + ' has its usual hours already' : '' };
}
// "Dec 24 to 27 and Dec 30 to Jan 1": dates in order, those next to each other taken together
export const spans = (dates) => list(dates.reduce((runs, d) => { const run = runs.at(-1); if (run && plus(run[1], 1) === d) run[1] = d; else runs.push([d, d]); return runs; }, []).map(([a, b]) => span(a, b)));
// The database writes UTC, with a space or with T and Z.
export const at = (s) => new Date(s.replace(' ', 'T').replace(/Z?$/, 'Z'));
export function ago(s, now) {
  const m = Math.max(0, Math.round((now - at(s)) / 6e4));
  return m < 1 ? 'just now' : m < 60 ? n(m, 'minute') + ' ago' : m < 1440 ? n(Math.floor(m / 60), 'hour') + ' ago' : n(Math.floor(m / 1440), 'day') + ' ago';
}

// [word, ink]: a night's state, always a word first. No ink = plain text. site = the website's word for it: where that is Check first, nobody can sign up, so it is not Open here either.
export function chips(e, site) {
  if (e.cancelled || e.hidden || e.shut) return [e.cancelled ? ['Cancelled', 'red'] : e.shut && ['Outside hours', 'red'], e.hidden && ['Off the website', 'night']].filter(Boolean);
  return [site === 'Check first' ? [site, ''] : e.seats !== null && (e.seated >= e.seats || e.waiting) && takesSeats(e) ? ['Full', 'yellow'] : ['Open', ''], e.waiting ? [e.waiting + ' waiting', 'blue'] : null].filter(Boolean);
}
export function taken(e) {
  if (!takesSeats(e) && !e.seated) return { 'Just come in': 'Just come in, no sign-ups', 'Register on TopDeck': 'Sign-ups are on TopDeck' }[seatWord(e)] ?? 'Sign-ups are on another site';
  return e.seats === null ? n(e.seated, 'seat') + ' taken, no limit' : e.seated + ' of ' + n(e.seats, 'seat') + ' taken';
}

// ---- the night as the public pages have it ----
// A row of the managers' list in the shape /api/live gives it (src/worker/public.js).
export const asLive = (e) => ({ ...e, cancelled: !!(e.cancelled || e.shut), seats_left: e.waiting ? 0 : e.seats === null ? null : Math.max(0, e.seats - e.seated) });
// The word at the end of its row there (drawWeek in week.js). e in the shape of /api/live, doors = that day's.
export function siteWord(e, isToday, min, doors) {
  const s = state(e, isToday, min, doors);
  return joins(e) && (s === 'free' || s === 'full') ? seatWord(e).replace('Join the', 'Full: join the') : stateWord(e, s, min) ?? seatWord(e);
}
// Names come from people: nothing in an address may add a subject or a second reader to the mail.
export const mailTo = (email) => 'mailto:' + email.replace(/[?&#%,]/g, encodeURIComponent);

// ---- the people on one night ----
export const twice = (rows) => new Set(rows.map((p) => p.email).filter((e, i, all) => e && all.indexOf(e) !== i));
// This sign-up and everybody who signed up after it on the website. Who was added at the counter has no email and is not one of them.
export const andLater = (rows, { id }) => rows.filter((p) => p.email && p.id >= id);

// ---- the log, in sentences ----
export const AREA = { weekly: 'Weekly nights', events: 'Events', days: 'Hours', items: 'Shop items', sales: 'Sales', signups: 'Sign-ups', requests: 'Want lists and holds', buylists: 'Sell lists', contacts: 'Messages' };
const ONE = { signups: 'sign-up', buylists: 'sell list', requests: 'want list', contacts: 'message' };
const FIELD = { fee_cents: 'fee', price_cents: 'price', qty: 'quantity', set_name: 'set', cond: 'condition', signup_url: 'sign-up link', release_id: 'release', starts_on: 'start', ends_on: 'end', open: 'opening', close: 'closing', hidden: 'off the website' };
const cut = (s) => (s.length > 70 ? s.slice(0, 68).trimEnd() + '...' : s);
function value(k, v) {
  if (k === 'hidden' || k === 'cancelled' || k === 'foil') return v ? 'yes' : 'no';
  if (v === null || v === '') return { price_cents: 'ask at the counter', fee_cents: 'no fee', time: 'to be announced', seats: 'no limit', open: 'closed', close: 'closed' }[k] ?? 'nothing';
  if (k === 'price_cents' || k === 'fee_cents') return dollars(v);
  if (['time', 'open', 'close'].includes(k)) return fmtTime(v);
  if (k === 'day') return DAYS[v];
  if (['date', 'starts_on', 'ends_on'].includes(k)) return md(v);
  return k === 'game' ? GAME[v] ?? v : ['title', 'name', 'notes', 'details', 'set_name'].includes(k) ? '"' + cut(String(v)) + '"' : String(v);
}
// A weekly night's date is the end of its id, so the log can say which one.
const which = (r) => { if (r.area === 'days') return shortDay(r.label); const d = r.area === 'events' && /-(\d{4}-\d\d-\d\d)$/.exec(r.row_id)?.[1]; return r.label + (d ? ' on ' + shortDay(d) : ''); };
export function sentence(r) {
  if (r.action === 'delete run') return 'Removed ' + n(r.before.count, 'sign-up') + ' from ' + r.label + ' on ' + shortDay(r.before.date) + '.';
  if (ONE[r.area]) return { add: 'Added sign-up ' + r.row_id + ' by hand.', 'put aside': 'Put want list ' + r.row_id + ' aside.', 'not put aside': 'Want list ' + r.row_id + ' is no longer put aside.', done: 'Marked ' + ONE[r.area] + ' ' + r.row_id + ' done.', 'not done': 'Marked ' + ONE[r.area] + ' ' + r.row_id + ' not done.', delete: 'Deleted ' + ONE[r.area] + ' ' + r.row_id + ' for good.', 'move up': 'Moved sign-up ' + r.row_id + ' up from the waitlist.' }[r.action] ?? r.action;
  const name = which(r), keys = Object.keys(r.after ?? {}), only = keys.length === 1 && keys[0];
  if (r.area === 'days') { // a date's hours, in words
    const say = (x) => (x.open ? hoursText(x) : 'closed'), fresh = r.action === 'add' || 'hidden' in r.after;
    if (r.action === 'add' || ('open' in r.after && 'close' in r.after)) return 'Set ' + name + ' to ' + say(r.after) + (fresh ? '' : ', it was ' + say(r.before)) + '.';
    if (only === 'hidden') return name + (r.after.hidden ? ' no longer has its own hours.' : ' has its own hours again.');
  }
  if (r.action === 'add') return 'Added ' + name + [r.after?.price_cents != null && ', ' + dollars(r.after.price_cents), r.after?.qty != null && ', quantity ' + r.after.qty, r.after?.date && ', ' + shortDay(r.after.date)].filter(Boolean).join('') + '.';
  if (only === 'hidden') return (r.after.hidden ? 'Took ' + name + ' off' : 'Put ' + name + ' back on') + ' the website.';
  if (only === 'cancelled') return r.after.cancelled ? 'Cancelled ' + name + '.' : 'Brought ' + name + ' back after cancelling.';
  return 'Changed ' + name + ': ' + list(keys.filter((k) => r.area !== 'days' || k !== 'hidden').map((k) => (FIELD[k] ?? k) + ' from ' + value(k, r.before?.[k]) + ' to ' + value(k, r.after[k]))) + '.';
}
