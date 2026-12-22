// Today: tonight's nights, the three things added most, what waits in the inbox, and the last five changes.
import { fmtTime, zoned } from '/public/js/hours.js';
import { state } from '/design/site/js/nights.js';
import { $, $$, TZ, all, api, counts, draft, h, load, now, today } from './ui.js';
import { typed, usual } from './hours.js';
import { nightPane, nightRow } from './night.js';
import { ago, sayDay, sentence, shortDay } from './words.js';

const date = today(), min = zoned(TZ, now()).min;
$('.lede').textContent = sayDay(date) + '.';

let events = [];
const pane = nightPane($('#night'), { night: (id) => events.find((e) => e.id === id), refresh, edit: '/admin/events/?edit=', hours: '/admin/events/?hours=' });
async function refresh() { const res = await all('events', 'days'); if (res.ok) draw(res.data); drawLog(); }
function draw([e, d]) {
  events = e.rows; const own = d.rows.find((x) => x.date === date && !x.hidden), plain = usual(date);
  $('.lede').textContent = sayDay(date) + '. ' + (own ? typed(own) + ' today. Usually ' + plain : plain === 'closed' ? 'Closed today' : 'Open ' + plain) + '.';
  const nights = events.filter((x) => x.date === date), next = events.find((x) => x.date > date && !x.cancelled && !x.hidden && !x.shut);
  if (nights.length) return $('#tonight').replaceChildren(h('ul', { class: 'lines tall-rows' }, nights.map((x) => nightRow(x, pane.open, state(x, true, min) === 'on'))));
  $('#tonight').replaceChildren(h('p', { class: 'wait' }, 'No nights today.' + (next ? ' Next is ' + next.title + ', ' + shortDay(next.date) + (next.time ? ' at ' + fmtTime(next.time) : '') + '.' : '')), h('p', {}, h('a', { class: 'more', href: next ? '/admin/events/' : '/admin/events/?add=event' }, next ? 'All events' : 'Add an event')));
}
const drawLog = () => load($('#changes'), 'changes', () => api('GET', 'log'), ({ rows }) => $('#changes').replaceChildren(rows.length
  ? h('ul', { class: 'lines log' }, rows.slice(0, 5).map((r) => h('li', {}, h('p', {}, sentence(r)), h('p', { class: 'sub' }, r.who + ', ' + ago(r.at, now()))))) : h('p', { class: 'wait' }, 'Nothing has been changed yet.')));

load($('#tonight'), 'tonight', () => all('events', 'days'), (data) => { draw(data); const kept = draft(); if (kept?.area === 'walkin') pane.open(kept.values.event_id, kept); }); drawLog();
counts().then((c) => { for (const el of $$('[data-n]')) { el.textContent = c ? c[el.dataset.n] : '?'; el.classList.toggle('some', !!c?.[el.dataset.n]); } });
