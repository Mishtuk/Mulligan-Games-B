// Today: tonight's nights, the three things added most, what waits in the inbox, and the last five changes.
import { DAYS, fmtTime, hoursText, toWeek, zoned } from '/public/js/hours.js';
import { state } from '/design/site/js/nights.js';
import { $, $$, TZ, all, api, counts, h, load, now, today } from './ui.js';
import { nightPane, nightRow } from './night.js';
import { ago, dayOf, sayDay, sentence, shortDay } from './words.js';

const { hours } = JSON.parse($('#hours-data').textContent), date = today(), open = toWeek(hours)[dayOf(date)], min = zoned(TZ, now()).min;
$('.lede').textContent = sayDay(date) + '. ' + (open ? 'Open ' + hoursText(open) + '.' : 'Closed on ' + DAYS[dayOf(date)] + 's.');

let events = [], people = [];
const pane = nightPane($('#night'), { night: (id) => events.find((e) => e.id === id), people: (id) => people.filter((p) => p.event_id === id).reverse(), refresh, edit: '/admin/events/?edit=' });
async function refresh() { const res = await all('events', 'inbox/signups'); if (res.ok) draw(res.data); drawLog(); }
function draw([e, p]) {
  events = e.rows; people = p.rows;
  const nights = events.filter((x) => x.date === date), next = events.find((x) => x.date > date && !x.cancelled && !x.hidden);
  if (nights.length) return $('#tonight').replaceChildren(h('ul', { class: 'lines tall-rows' }, nights.map((x) => nightRow(x, pane.open, state(x, true, min) === 'on'))));
  $('#tonight').replaceChildren(h('p', { class: 'wait' }, 'No nights today.' + (next ? ' Next is ' + next.title + ', ' + shortDay(next.date) + (next.time ? ' at ' + fmtTime(next.time) : '') + '.' : '')), h('p', {}, h('a', { class: 'more', href: next ? '/admin/events/' : '/admin/events/?add=event' }, next ? 'All events' : 'Add an event')));
}
const drawLog = () => load($('#changes'), 'changes', () => api('GET', 'log'), ({ rows }) => $('#changes').replaceChildren(rows.length
  ? h('ul', { class: 'lines log' }, rows.slice(0, 5).map((r) => h('li', {}, h('p', {}, sentence(r)), h('p', { class: 'sub' }, r.who + ', ' + ago(r.at, now()))))) : h('p', { class: 'wait' }, 'Nothing has been changed yet.')));

load($('#tonight'), 'tonight', () => all('events', 'inbox/signups'), draw); drawLog();
counts().then((c) => { for (const el of $$('[data-n]')) { el.textContent = c ? c[el.dataset.n] : '?'; el.classList.toggle('some', !!c?.[el.dataset.n]); } });
