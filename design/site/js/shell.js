// What every page but Home starts with: the open line, the current page in the menu, the theme button. Home has its own start in home.js.
import { openState, toWeek, zoned } from '/public/js/hours.js';
import { now } from './fixtures.js';
import './theme.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const read = (id) => JSON.parse($('#' + id).textContent);
const data = read('hours-data');
export const tz = data.tz, week7 = toWeek(data.hours), at = now(), { date: today, min } = zoned(tz, at), open = openState(week7, tz, at);
for (const n of $$('.open-now')) { n.textContent = open.text; n.classList.toggle('is-open', open.open); }
for (const a of $$('.bar nav a')) { const h = a.getAttribute('href'), p = location.pathname; if (p.endsWith(h)) a.setAttribute('aria-current', 'page'); else if (p.includes(h)) a.setAttribute('aria-current', 'true'); }
// Same page, new place: scroll there and say where you are.
export function goTo(n, block = 'start') { n.scrollIntoView({ block }); if (!n.matches('a, button, input, select, textarea')) n.tabIndex = -1; n.focus({ preventScroll: true }); }
