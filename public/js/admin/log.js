// Log: who changed what, in sentences. Read only.
import { fmtTime, zoned } from '../hours.js';
import { $, TZ, api, asked, counts, h, load, quiet, swap, today } from './ui.js';
import { AREA, at, n, plus, sayDay, sentence } from './words.js';

let rows = [], limit = 60;
const T = today(), two = (x) => String(x).padStart(2, '0'), clock = (r) => { const { date, min } = zoned(TZ, at(r.at)); return { r, date, time: two(Math.floor(min / 60)) + ':' + two(min % 60) }; };
function draw() {
  const who = $('#who').value, area = $('#area').value, words = $('#find').value.trim().toLowerCase().split(/\s+/), said = (r) => (sentence(r) + ' ' + r.who).toLowerCase();
  const hit = rows.filter((r) => (!who || r.who === who) && (!area || r.area === area) && words.every((w) => said(r).includes(w))), some = hit.slice(0, limit).map(clock);
  $('#many').textContent = (hit.length < rows.length ? hit.length + ' of ' : '') + n(rows.length, 'change') + '.';
  $('#list').replaceChildren(...(hit.length ? [...new Set(some.map((x) => x.date))].map((d) => h('section', {}, h('h2', {}, d === T ? 'Today' : d === plus(T, -1) ? 'Yesterday' : sayDay(d)), h('ul', { class: 'lines log' }, some.filter((x) => x.date === d).map(({ r, time }) => h('li', { class: 'timed' }, h('b', { class: 'at' }, fmtTime(time)), h('div', {}, h('p', {}, sentence(r)), h('p', { class: 'sub' }, r.who)))))))
    : [h('p', { class: 'wait' }, rows.length ? 'No changes match.' : 'Nothing has been changed yet.')]), hit.length > limit ? quiet('Show ' + Math.min(60, hit.length - limit) + ' more', () => swap(() => { limit += 60; draw(); })) : '');
}
$('.find').onsubmit = (e) => e.preventDefault(); $('#find').value = asked('find').find ?? '';
$('#find').oninput = () => { limit = 60; draw(); }; $('#who').onchange = $('#area').onchange = () => swap($('#find').oninput); counts();
load($('#list'), 'the log', () => api('GET', 'log'), (data) => { rows = data.rows; $('#who').append(...[...new Set(rows.map((r) => r.who))].sort().map((w) => new Option(w, w))); $('#area').append(...Object.entries(AREA).map(([k, w]) => new Option(w, k))); draw(); });
