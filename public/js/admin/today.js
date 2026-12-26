// Today: tonight's nights, the three things added most, what waits in the inbox, and the last five changes.
import { fmtTime, zoned } from '../hours.js';
import { state } from '../nights.js';
import { $, $$, TZ, all, api, counts, draft, h, load, news, now, today } from './ui.js';
import { NOT_SURE, asUsual, doorsOf, toConfirm, typed, usual, wordOf } from './hours.js';
import { nightPane, nightRow } from './night.js';
import { ago, asLive, sayDay, sentence, shortDay } from './words.js';

const date = today(), min = () => zoned(TZ, now()).min;
$('.lede').textContent = sayDay(date) + '.';

let events = [], days = []; const word = (e) => wordOf(e, events, days);
const pane = nightPane($('#night'), { night: (id) => events.find((e) => e.id === id), word, refresh, edit: '/admin/events/?edit=', hours: '/admin/events/?hours=' });
async function refresh(also, then) { const [res, more] = await Promise.all([all('events', 'days'), also]), bad = res.ok ? null : res; await news(() => { draw(bad ? [{ rows: events }, { rows: days }] : res.data); then?.(more, bad); }); drawLog(); return bad; } // as in events.js
function draw([e, d]) {
  events = e.rows; days = d.rows; const own = days.find((x) => x.date === date && !x.hidden), doors = doorsOf(date, events, days), open = toConfirm(events, days), need = $('#need');
  need.hidden = !open.length; if (open.length) { need.href = '/admin/events/?hours=' + open[0]; $('b', need).textContent = open.length; $('span', need).textContent = open.length > 1 ? 'dates need hours' : 'date needs hours'; }
  $('.lede').textContent = sayDay(date) + '. ' + (doors.holiday ? NOT_SURE : (own && !doors.over ? typed(own) + ' today' : doors.line === 'Closed' ? 'Closed today' : doors.line) + '.' + (own && !asUsual(own) ? ' Usually ' + usual(date) + '.' : ''));
  const nights = events.filter((x) => x.date === date), next = events.find((x) => x.date > date && !x.cancelled && !x.hidden && !x.shut);
  if (nights.length) return $('#tonight').replaceChildren(h('ul', { class: 'lines tall-rows' }, nights.map((x) => nightRow(x, word(x), pane.open, state(asLive(x), true, min(), doors) === 'on'))));
  $('#tonight').replaceChildren(h('p', { class: 'wait' }, 'No nights today.' + (next ? ' Next is ' + next.title + ', ' + shortDay(next.date) + (next.time ? ' at ' + fmtTime(next.time) : '') + '.' + (word(next) === 'Check first' ? ' ' + NOT_SURE : '') : '')), h('p', {}, h('a', { class: 'more', href: next ? '/admin/events/' : '/admin/events/?add=event' }, next ? 'All events' : 'Add an event')));
}
const drawLog = () => load($('#changes'), 'changes', () => api('GET', 'log'), ({ rows }) => $('#changes').replaceChildren(rows.length
  ? h('ul', { class: 'lines log' }, rows.slice(0, 5).map((r) => h('li', {}, h('p', {}, sentence(r)), h('p', { class: 'sub' }, r.who + ', ' + ago(r.at, now()))))) : h('p', { class: 'wait' }, 'Nothing has been changed yet.')));

load($('#tonight'), 'tonight', () => all('events', 'days'), (data) => { draw(data); const kept = draft(); if (kept?.area === 'walkin') pane.open(kept.values.event_id, kept); }); drawLog();
counts().then((c) => news(() => { for (const el of $$('[data-n]')) { el.textContent = c ? c[el.dataset.n] : '?'; el.classList.toggle('some', !!c?.[el.dataset.n]); } }));
