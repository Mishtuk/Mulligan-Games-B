// Hours and "today", for browser, build and tests. Always in the store's time zone, never the visitor's.
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// No time announced: after the timed events, still to come until midnight.
export const mins = (t) => { if (!t) return 1440; const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export function fmtTime(t) {
  if (!t) return 'time to be announced';
  if (t === '24:00' || t === '00:00') return 'midnight';
  if (t === '12:00') return 'noon';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`;
}

// The store's wall clock: day 0 = Sunday, date YYYY-MM-DD, min = minutes since midnight.
export function zoned(tz, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: DAY_SHORT.indexOf(p.weekday), date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

export function toWeek(hours) {
  const week = {};
  for (let d = 0; d < 7; d++) week[d] = null;
  for (const h of hours) week[h.day] = h.closed || !h.open ? null : { open: h.open, close: h.close };
  return week;
}

// The doors on one day. h = usual hours or null. They open at the usual time or for the first timed event, whichever is earlier. A closed day opens for
// an event, but nobody told us until when: close stays null. ends = closing time, or there four hours after the last start. holiday = not confirmed: no hours are said.
export const HOLIDAY = 'Holiday hours: check first';
// The whole day: Tonight from 5pm. One event goes by its own start (nights.js).
export const dayWord = (min) => (min < 1020 ? 'Today' : 'Tonight');
export const closedFor = (min) => 'Closed for ' + dayWord(min).toLowerCase();
export function doors(h, events = [], holiday = false) {
  const due = events.filter((e) => !e.cancelled).sort(byTime), [first] = due, start = first?.time || null, last = due.filter((e) => e.time).at(-1);
  const ends = h ? mins(h.close) : last ? mins(last.time) + 240 : 1440;
  if (!h && !first) return { open: null, close: null, ends, text: 'Closed', line: 'Closed' };
  if (holiday) return { open: null, close: null, ends, text: 'Not confirmed', line: 'Hours not confirmed', holiday };
  if (h) {
    const open = start && mins(start) < mins(h.open) ? start : h.open, text = hoursText({ open, close: h.close });
    return { open, close: h.close, ends, text, line: `Open ${text}` };
  }
  const text = start ? `from ${fmtTime(start)} for ${first.title}` : `${first.title}, ${fmtTime(null)}`;
  return { open: start, close: null, ends, text, line: start ? `Open ${text}` : text, title: first.title };
}
export const inDates = ({ from, until }, date) => from <= date && date <= until;
// Nobody confirmed the hours of this date. typed = the dates a manager gave their own.
export const unsure = (date, holiday, typed = []) => !!holiday && inDates(holiday, date) && !typed.some((x) => x.date === date);
// The doors on one date. days = typed dates ({ date, open, close }, no times = closed): they win, and their nights never stretch them.
// With min (now, for today) the day is over from closing time, but for what starts after it.
export function doorsOn(week, { date, day }, rows, holiday, min = -1, days = []) {
  const typed = days.find((x) => x.date === date), events = typed ? [] : rows.filter((e) => e.date === date);
  const d = doors(typed ? typed.open && typed : week[day], events, unsure(date, holiday, days));
  if (d.holiday || min < d.ends) return d;
  const late = doors(null, events.filter((e) => e.time && mins(e.time) >= d.ends));
  return late.open && min < late.ends ? { ...late, ends: d.ends } : { ...d, open: null, close: null, title: undefined, line: closedFor(min), over: true };
}

// Open now, and what we say. No hours run past midnight ("24:00").
export function openState(week, tz, now = new Date(), rows = [], holiday = null, days = []) {
  const z = zoned(tz, now), say = (open, text) => ({ open, day: z.day, text });
  const on = (i, min) => doorsOn(week, addDays(z.date, i), rows, holiday, min, days), d = on(0, z.min);
  if (d.holiday) return say(false, HOLIDAY);
  if (d.close) return z.min < mins(d.open) ? say(false, `Opens today ${fmtTime(d.open)}`) : say(true, `Open now, until ${fmtTime(d.close)}`);
  if (d.open) return say(z.min >= mins(d.open), `Open today ${d.text}`);
  if (d.title) return say(false, `${d.title} today, ${fmtTime(null)}`);
  for (let i = 1; i <= 7; i++) {
    const n = on(i);
    if (n.holiday) return say(false, d.over ? d.line : 'Closed today'); // the next day is not confirmed, so it is not named
    if (n.open) return say(false, `Opens ${DAY_SHORT[(z.day + i) % 7]} ${fmtTime(n.open)}`);
  }
  return say(false, days.length ? 'Closed' : 'Hours'); // a week of closed days, or no hours known
}

export function hoursText(h) { return h ? `${fmtTime(h.open)} to ${fmtTime(h.close)}` : 'Closed'; }

const shown = (e) => e.date !== null && e.date !== undefined && !/^Unverified/i.test(e.certainty ?? '');
export const byTime = (a, b) => mins(a.time) - mins(b.time);

export function eventsToday(events, tz, now = new Date()) {
  const z = zoned(tz, now);
  const weekly = events.weekly.filter((e) => e.day === z.day).map((e) => ({ ...e, label: e.format }));
  const once = events.oneoffs.filter((e) => shown(e) && e.date === z.date).map((e) => ({ ...e, label: e.title }));
  return [...weekly, ...once].sort(byTime);
}

export const addDays = (date, n) => {
  const [y, m, d] = date.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + n));
  return { date: t.toISOString().slice(0, 10), day: t.getUTCDay(), month: t.getUTCMonth(), dom: t.getUTCDate() };
};
