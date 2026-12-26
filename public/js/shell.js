// On every page: open line, hours table, holiday line, theme button. The page's own script takes the clock, the hours and the one live answer (fresh)
// from here, so the two never disagree.
import { live } from './api.js';
import { addDays, doorsOn, openState, toWeek, zoned } from './hours.js';
import { dayParts } from './nights.js';
import { news } from './theme.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const read = (id) => JSON.parse(document.getElementById(id).textContent);
const data = read('hours-data');
export const { tz, holiday } = data, week7 = toWeek(data.hours), at = new Date(), { date: today, min } = zoned(tz, at);

function paint(rows = data.dated, days = []) {
  const now = openState(week7, tz, at, rows, holiday, days);
  const next = Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i); return { ...d, doors: doorsOn(week7, d, rows, holiday, -1, days), own: days.some((x) => x.date === d.date) }; });
  for (const n of $$('.open-now')) { n.textContent = now.text; n.classList.toggle('is-open', now.open); }
  for (const { date, day, doors, own } of next) for (const tr of $$('.hours tr[data-day="' + day + '"]')) { // each of the next seven days on its weekday, today first, with its date when it has its own hours
    tr.parentNode.append(tr); tr.ariaCurrent = date === today ? 'date' : null; $('td', tr).textContent = doors.text; tr.classList.toggle('today', date === today); tr.classList.toggle('off', doors.text === 'Closed');
    $('small', tr)?.remove(); if (own) { const s = document.createElement('small'), { mon, dom } = dayParts(date); s.textContent = mon + ' ' + dom; $('th', tr).append(' ', s); }
  }
  $('#notice')?.toggleAttribute('hidden', !next.some((d) => d.doors.holiday));
}
paint();
export const fresh = new Promise((go) => { live().then((r) => news(() => { go(r); if (r.ok) paint(r.data.events, r.data.days); })); }); // the page's own .then runs in the same change, so all of the answer comes in one
// Scroll there and say where you are.
export function goTo(n) { n.scrollIntoView({ block: 'start' }); if (!n.matches('a, button, input, select, textarea')) n.tabIndex = -1; n.focus({ preventScroll: true }); }
