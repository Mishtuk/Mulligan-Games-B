// What every page starts with: the open line, the hours table, the holiday line, the current page in the menu, the theme button.
import { hoursText, openState, toWeek, zoned } from '/public/js/hours.js';
import { live, now } from './fixtures.js';
import { dayHours, dayParts, nextDates } from './nights.js';
import './theme.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const read = (id) => JSON.parse($('#' + id).textContent);
const data = read('hours-data');
export const tz = data.tz, week7 = toWeek(data.hours), at = now(), { date: today, min } = zoned(tz, at);
export let open;
// days = dates with their own hours, from live data. The table holds the next seven dates, each on its weekday.
function paintHours(days = []) {
  const next = nextDates(today, 7), typed = (date) => days.some((x) => x.date === date), week = Object.fromEntries(next.map(({ date, day }) => [day, dayHours(week7, days, date)]));
  open = openState(week, tz, at);
  for (const n of $$('.open-now')) { n.textContent = open.text; n.classList.toggle('is-open', open.open); }
  for (const { date, day } of next) for (const tr of $$('.hours [data-day="' + day + '"]')) {
    const p = dayParts(date), name = $('th', tr); tr.classList.toggle('today', date === today); tr.classList.toggle('off', !week[day]); $('td', tr).textContent = hoursText(week[day]);
    $('small', name)?.remove(); if (typed(date)) { const s = document.createElement('small'); s.textContent = p.mon + ' ' + p.dom; name.append(' ', s); }
  }
  // Hours nobody has confirmed: the line stays while one of these dates is a usual open day without hours of its own.
  for (const n of $$('[data-from]')) n.hidden = !next.some(({ date, day }) => n.dataset.from <= date && date <= n.dataset.until && week7[day] && !typed(date));
}
paintHours(); live().then(({ ok, data }) => { if (ok) paintHours(data.days); });
for (const a of $$('.bar nav a')) { const h = a.getAttribute('href'), p = location.pathname; if (p.endsWith(h)) a.setAttribute('aria-current', 'page'); else if (p.includes(h)) a.setAttribute('aria-current', 'true'); }
// Same page, new place: scroll there and say where you are.
export function goTo(n, block = 'start') { n.scrollIntoView({ block }); if (!n.matches('a, button, input, select, textarea')) n.tabIndex = -1; n.focus({ preventScroll: true }); }
