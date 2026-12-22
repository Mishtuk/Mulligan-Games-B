// Events: coming nights by week, the weekly nights they come from, one form for both, and hours on a date (hours.js).
import { DAYS, fmtTime } from '/public/js/hours.js';
import { joins, money, seatWord } from '/design/site/js/nights.js';
import { $, $$, act, all, api, ask, asked, chip, closePane, counts, did, draft, fill, h, land, load, openPane, problem, quiet, read, revive, tell, today, useForm } from './ui.js';
import { hoursPane, outside, typed } from './hours.js';
import { everybody, names, nightPane, nightRow, reach } from './night.js';
import { dayOf, dollars, list, md, n, plus, sayDay, span } from './words.js';

let events = [], weekly = [], days = [], flash = null;
const T = today(), W = plus(T, -((dayOf(T) + 6) % 7)), form = $('#form form'), f = form.elements, get = () => all('events', 'weekly', 'days');
const take = ([e, w, d]) => { events = e.rows; weekly = w.rows.sort((a, b) => (a.day + 6) % 7 - (b.day + 6) % 7); days = d.rows; draw(); hours.draw(); };
async function refresh() { const res = await get(); if (res.ok) take(res.data); }
const night = nightPane($('#night'), { night: (id) => events.find((e) => e.id === id), refresh, edit: (id) => edit('events', id), hours: (date) => openHours(date),
  weekly: (id) => { const w = weekly.find((x) => x.id === id); return w && h('p', { class: 'from' }, 'One date of ' + w.title + ', every ' + DAYS[w.day] + '. ', quiet('Change every ' + DAYS[w.day], () => edit('weekly', id))); } });

const hours = hoursPane({ days: () => days, events: () => events, night: (id) => night.open(id), refresh }), own = (date) => days.find((d) => d.date === date && !d.hidden);
const openHours = (date) => { pick('own-hours'); hours.edit(own(date), date); };

// ---- lists: weeks run Monday to Sunday; past the four weeks that fill in by themselves they are all "Later" ----
const weekOf = (date) => { const m = plus(date, -((dayOf(date) + 6) % 7)); return m > plus(W, 27) ? 'later' : m; };
const weekName = (k) => (k === 'later' ? 'Later' : k === W ? 'This week' : k === plus(W, 7) ? 'Next week' : span(k, plus(k, 6)));
const line = (id) => (flash?.id === id ? did(flash.text) : null);
function draw() {
  const were = new Map($$('#coming details').map((d) => [d.dataset.week, d.open])), weeks = [...new Set(events.map((e) => weekOf(e.date)))];
  $('#coming').replaceChildren(...(events.length ? weeks.map((k, i) => {
    const rows = events.filter((e) => weekOf(e.date) === k), off = rows.filter((e) => e.cancelled || e.shut).length;
    const el = h('details', { open: were.get(k) ?? i < 2 }, h('summary', {}, h('h2', {}, weekName(k)), h('span', { class: 'sub' }, n(rows.length, 'night') + (off ? ', ' + off + ' cancelled' : ''))),
      [...new Set(rows.map((e) => e.date))].flatMap((d) => [h('h3', { class: 'date-line' }, (d === T ? 'Today, ' + md(d) : sayDay(d)) + (own(d) ? '. ' + typed(own(d)) : '')), h('ul', { class: 'lines' }, rows.filter((e) => e.date === d).map((e) => nightRow(e, night.open, false, line(e.id))))]));
    el.dataset.week = k; return el;
  }) : [h('p', { class: 'wait' }, 'No nights are coming up.'), quiet('Add an event', () => edit('events'))]));
  $('#weekly').replaceChildren(weekly.length ? h('ul', { class: 'lines' }, weekly.map((w) => h('li', {}, h('button', { type: 'button', class: 'strip', id: 'night-' + w.id, onclick: () => edit('weekly', w.id) },
    h('b', { class: 'at' }, DAYS[w.day].slice(0, 3), h('small', {}, fmtTime(w.time))), h('span', { class: 'info' }, h('span', { class: 'title' }, w.title), ' ', h('span', { class: 'sub' }, [w.fee_cents !== null && dollars(w.fee_cents), w.seats !== null && n(w.seats, 'seat')].filter(Boolean).join(', ') || seatWord(w))), h('span', { class: 'chips' }, w.hidden ? chip(['Off the website', 'night']) : null)), line(w.id))))
    : h('p', { class: 'wait' }, 'No weekly nights yet.'));
}

// ---- the form, one for a date and for a weekly night ----
let area = 'events', row = null;
const coming = () => (row ? events.filter((e) => e.weekly_id === row.id) : []);
function live() {
  const w = area === 'weekly', { v, errors } = read(form, area, row ?? {}), e = { ...v, signup_url: w ? '' : v.signup_url, seats_left: null }, site = $('#as-site'), last = $('.last', site), when = $('.time', site), away = !!e.signup_url && joins(e);
  when.textContent = v.time && !errors.time ? fmtTime(v.time) : 'Time to be announced'; when.classList.toggle('none', !v.time || !!errors.time);
  $('.name', site).textContent = v.title || 'Title'; $('.plain', site).textContent = v.seats && !errors.seats ? n(v.seats, 'seat') + '.' : ''; $('.fee', site).textContent = errors.fee_cents ? '' : money(v.fee_cents);
  last.textContent = seatWord(e); last.className = 'last ' + (joins(e) ? 'seat' : 'word');
  $('#why').textContent = away ? 'It has its own sign-up link, so this website takes no sign-ups for it.' : joins(e) ? 'Players can sign up here, because it has a seat count or a fee.' : 'No seat count and no fee, so there is no sign-up. Players walk in.';
  const shut = !w && v.date && own(v.date);
  $('#past').textContent = !w && v.date && v.date < T ? md(v.date) + ' is over. The website never lists a past date.' : shut && outside(shut, v) ? typed(shut) + ' on ' + md(v.date) + ', so the website will show this night as Cancelled.' : '';
  const here = away && row && !w ? row.seated + row.waiting : 0; $('#linked').textContent = here ? n(here, 'person has', 'people have') + ' already signed up here. They stay on this list, not on the other site.' : '';
  const on = w ? coming().filter((x) => x.seated + x.waiting) : []; $('#reach').textContent = !w || !row ? '' : on.length ? 'Signed up on coming dates: ' + list(on.map((x) => x.seated + ' on ' + md(x.date) + (x.waiting ? ' with ' + x.waiting + ' waiting' : ''))) + '.' : 'Nobody has signed up on a coming date.';
}
async function sure(v, changed) {
  if (area === 'events' && v.date < T && (!row || changed.includes('date'))) return ask({ title: 'Save a past date?', body: [h('p', {}, sayDay(v.date) + ' is over. It would save, but neither the website nor this list ever shows it.')], yes: 'Save it anyway', no: 'Change the date' });
  // The Worker leaves out dates with more people than the new number.
  const keep = area === 'weekly' && row && changed.includes('seats') && v.seats !== null ? coming().filter((e) => e.seats === row.seats && e.seated > v.seats) : [];
  return !keep.length || ask({ title: (keep.length > 1 ? 'Some dates keep ' : 'One date keeps ') + n(row.seats, 'seat'), ink: 'blue', body: [h('p', {}, 'More than ' + v.seats + ' have signed up there, so ' + (keep.length > 1 ? 'these dates do' : 'this date does') + ' not change:'), h('ul', { class: 'off' }, keep.map((e) => h('li', {}, sayDay(e.date) + ', ' + n(e.seated, 'person', 'people')))), h('p', {}, 'Every other coming date gets ' + n(v.seats, 'seat') + '.')], yes: 'Save ' + n(v.seats, 'seat'), no: 'Go back' });
}
async function edit(kind, id, from) {
  const next = id ? (kind === 'weekly' ? weekly : events).find((x) => x.id === id) : null; if (id && !next) return;
  if (!(await openPane($('#form'), id ? 'night-' + id : from))) return;
  area = kind; row = next; const w = kind === 'weekly', seats = $('[data-f="seats"] small'); form.reset();
  $('#form h2').textContent = row ? (w ? 'Every ' + DAYS[row.day] : 'Change ' + md(row.date)) : w ? 'Add a weekly night' : 'Add an event';
  fill(form, row ?? { date: T, game: 'magic', day: 3 });
  for (const [k, on] of Object.entries({ day: w && !row, date: !w && !row?.weekly_id, signup_url: !w })) $('[data-f="' + k + '"]', form).hidden = !on;
  $('#about').textContent = !row ? (w ? 'It fills in every coming date, four weeks ahead.' : '') : w ? 'Changes reach every coming date, except dates somebody changed by hand. The day cannot change: take this night off the website and add a new one.' : row.weekly_id ? 'One date of a weekly night. It cannot move to another day: cancel it and add an event.' : '';
  $('[data-f="time"] small').dataset.help = w ? '' : 'Empty: time to be announced.'; seats.dataset.help = !w && row?.seated ? 'Not below ' + row.seated + ', the people signed up.' : 'Up to 500. Empty: no limit.';
  $('#hide').replaceChildren(...(w && row ? hiding() : []));
  useForm(form, { area, row, live, sure, async done(saved, by, sent) {
    await closePane(true); flash = { id: saved.id, text: !sent ? 'Nothing was changed.' : next ? 'Saved.' : w ? 'Added. Its dates are in the list.' : saved.date < T ? 'Saved, but its date is over.' : 'Added. The website shows it.' };
    if (w) pick('weekly'); await refresh(); const week = document.getElementById('night-' + saved.id)?.closest('details'); if (week) week.open = true; land('night-' + saved.id); tell(flash.text);
  } });
  if (!row) f.title.focus();
}
// Hiding a weekly night reaches every coming date, and showing it again is not an exact way back, so both ask first.
function hiding() {
  const w = row, dates = coming(), dayList = (rows) => (rows.length ? ' (' + list(rows.map((e) => md(e.date))) + ')' : '');
  const go = async (ev) => {
    const btn = ev.currentTarget, on = w.hidden ? [] : dates.filter((e) => e.seated + e.waiting), res0 = await act(btn, 'Loading', () => everybody(...on.map((e) => e.id))); if (!res0) return;
    if (!res0.ok) return $('.said', form).replaceChildren(problem(res0, () => btn.click(), 'Not loaded'));
    const all = res0.data.flat(), many = on.reduce((sum, e) => sum + e.seated + e.waiting, 0);
    const ok = await ask(w.hidden
      ? { title: 'Put ' + w.title + ' back on the website?', ink: 'blue', yes: 'Put every date back', no: 'Leave it off', body: [h('p', {}, 'All its coming dates go back on the website, also dates taken off one by one.'), h('p', {}, 'A cancelled date stays cancelled' + dayList(dates.filter((e) => e.cancelled)) + '. To call off a single night, open that night and cancel it.')] }
      : { title: 'Take ' + w.title + ' off the website?', yes: 'Take every ' + DAYS[w.day] + ' off', body: [h('p', {}, n(dates.length, 'coming date') + ' will leave the website' + (many ? ', with ' + n(many, 'person', 'people') + ' signed up. They are not emailed.' : '.')), ...(all.length ? [names(all), reach(all)] : []), h('p', {}, 'Putting it back later also puts back dates you took off one by one' + dayList(dates.filter((e) => e.hidden)) + '. To call off a single night, open that night and cancel it instead.')] });
    if (!ok) return;
    const res = await act(btn, 'Saving', () => api('PATCH', 'weekly/' + w.id, { hidden: Number(!w.hidden) }));
    if (!res.ok) return $('.said', form).replaceChildren(problem(res, () => btn.click()));
    await closePane(true); flash = { id: w.id, text: w.hidden ? 'Back on the website on every coming date.' : 'Off the website, with its coming dates.' }; await refresh(); land('night-' + w.id); tell(flash.text);
  };
  return [h('p', { class: 'sub' }, w.hidden ? 'None of its dates are on the website.' : 'Stopping it for good, or for a while?'), quiet(w.hidden ? 'Put it back on the website' : 'Take off the website', go)];
}

// ---- which list a phone shows ----
function pick(which) { $('.desk').dataset.list = which; for (const b of $$('.pick-list button')) b.setAttribute('aria-pressed', String(b.dataset.list === which)); }
for (const b of $$('.pick-list button')) b.onclick = () => pick(b.dataset.list);
$('#add').onclick = () => edit('events', null, 'add'); $('#add-weekly').onclick = () => edit('weekly', null, 'add-weekly');
counts();
load($('#coming'), 'events', get, async (data) => {
  take(data); const q = asked('add', 'edit', 'night', 'hours'), kept = draft();
  if (kept?.area === 'walkin') night.open(kept.values.event_id, kept); else if (kept?.area === 'days') { pick('own-hours'); hours.edit(null, '', kept); } else if (kept) { await edit(kept.area, kept.id); revive(form, kept); } else if (q.hours) openHours(q.hours); else if (q.add) edit('events'); else if (q.edit) edit('events', q.edit); else if (events.some((e) => e.id === q.night)) night.open(q.night);
});
