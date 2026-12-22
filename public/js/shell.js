// On every page: the theme button, and what the doors do today. A page that loads live data calls paintHours again with its rows.
import { addDays, doors, openState, toWeek, zoned } from './hours.js';
import './theme.js';

const { tz, hours, dated } = JSON.parse(document.getElementById('hours-data').textContent), week = toWeek(hours);
export function paintHours(rows = dated, at = new Date()) {
  const now = openState(week, tz, at, rows), { date } = zoned(tz, at);
  for (const n of document.querySelectorAll('.open-now')) { n.textContent = now.text; n.classList.toggle('is-open', now.open); }
  for (const tr of document.querySelectorAll('.hours tr[data-day]')) { // the next seven days, each on its weekday
    const i = (+tr.dataset.day - now.day + 7) % 7, on = addDays(date, i), day = doors(week[on.day], rows.filter((e) => e.date === on.date));
    tr.querySelector('td').textContent = day.text; tr.classList.toggle('today', !i); tr.classList.toggle('off', day.text === 'Closed');
  }
}
paintHours();
