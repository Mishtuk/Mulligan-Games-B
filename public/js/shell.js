// On every page: the theme button, and what the doors do today. A page that loads live data calls paintHours again with its rows and typed days.
import { addDays, doorsOn, openState, toWeek, zoned } from './hours.js';
import './theme.js';

const { tz, hours, dated, holiday } = JSON.parse(document.getElementById('hours-data').textContent), week = toWeek(hours);
export function paintHours(rows = dated, at = new Date(), days = []) {
  const now = openState(week, tz, at, rows, holiday, days), { date } = zoned(tz, at);
  for (const n of document.querySelectorAll('.open-now')) { n.textContent = now.text; n.classList.toggle('is-open', now.open); }
  for (const tr of document.querySelectorAll('.hours tr[data-day]')) { // the next seven days, each on its weekday
    const i = (+tr.dataset.day - now.day + 7) % 7, day = doorsOn(week, addDays(date, i), rows, holiday, -1, days);
    tr.querySelector('td').textContent = day.text; tr.classList.toggle('today', !i); tr.classList.toggle('off', day.text === 'Closed');
  }
}
paintHours();
