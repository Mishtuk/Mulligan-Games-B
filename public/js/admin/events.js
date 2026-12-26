// Events: coming nights by week, the weekly nights they come from, one form for both, and hours on a date (hours.js).
import { DAYS, fmtTime, zoned } from '../hours.js';
import { joins, money, outside as elsewhere, seatText, seatWord, state } from '../nights.js';
import { RULES } from '../rules.js';
import { $, $$, BEFORE, TZ, act, all, api, ask, asked, chip, closePane, counts, did, draft, fill, h, isWide, keep, land, line as warn, load, news, now, openPane, problem, quiet, read, revive, swap, tell, today, useForm } from './ui.js';
import { NOT_SURE, doorsOf, hoursPane, oddTime, outside, shows, typed, wordOf } from './hours.js';
import { everybody, names, nightPane, nightRow, reach } from './night.js';
import { asLive, dayOf, dollars, list, md, n, plus, sayDay, siteWord, span } from './words.js';

let events = [], weekly = [], days = [], flash = null; const word = (e) => wordOf(e, events, days);
const T = today(), W = plus(T, -((dayOf(T) + 6) % 7)), form = $('#form form'), f = form.elements, get = () => all('events', 'weekly', 'days');
const take = ([e, w, d]) => { events = e.rows; weekly = w.rows.sort((a, b) => (a.day + 6) % 7 - (b.day + 6) % 7); days = d.rows; draw(); hours.draw(); };
// After a save. Without the new lists the page draws what it knows and says so.
// also: what else has to be here first; then(also, what did not load) runs in the same change.
async function refresh(also, then) {
  const [res, more] = await Promise.all([get(), also]), bad = res.ok ? null : res;
  await news(() => { if (res.ok) take(res.data); else { draw(); hours.draw(); $('#coming').prepend(problem(res, () => refresh(), 'Not loaded')); } then?.(more, bad); }); return bad;
}
const night = nightPane($('#night'), { night: (id) => events.find((e) => e.id === id), word, refresh, edit: (id) => edit('events', id), hours: (date) => openHours(date),
  weekly: (id) => { const w = weekly.find((x) => x.id === id); return w && h('p', { class: 'from' }, 'One date of ' + w.title + ', every ' + DAYS[w.day] + '. ', quiet('Change every ' + DAYS[w.day], () => edit('weekly', id))); } });

const hours = hoursPane({ days: () => days, events: () => events, night: (id) => night.open(id), refresh }), own = (date) => days.find((d) => d.date === date && !d.hidden);
const openHours = async (date) => { if (!(await closePane())) return; swap(() => { pick('own-hours'); hours.open(date); }); };

// ---- lists: weeks run Monday to Sunday; past the four weeks that fill in by themselves they are all "Later" ----
const weekOf = (date) => { const m = plus(date, -((dayOf(date) + 6) % 7)); return m > plus(W, 27) ? 'later' : m; };
const weekName = (k) => (k === 'later' ? 'Later' : k === W ? 'This week' : k === plus(W, 7) ? 'Next week' : span(k, plus(k, 6)));
const line = (id) => (flash?.id === id ? did(flash.text) : null);
const dateLine = (d) => { const name = d === T ? 'Today, ' + md(d) : sayDay(d);
  return h('h3', { class: 'date-line' }, own(d) ? name + '. ' + typed(own(d)) : doorsOf(d, events, days).holiday ? quiet(name + '. Hours not confirmed', () => openHours(d)) : name); };
function draw() {
  const were = new Map($$('#coming details').map((d) => [d.dataset.week, d.open])), weeks = [...new Set(events.map((e) => weekOf(e.date)))];
  $('#coming').replaceChildren(...(events.length ? weeks.map((k, i) => {
    const rows = events.filter((e) => weekOf(e.date) === k), off = rows.filter((e) => e.cancelled || e.shut).length;
    const el = h('details', { open: were.get(k) ?? i < 2 }, h('summary', {}, h('h2', {}, weekName(k)), h('span', { class: 'sub' }, n(rows.length, 'event') + (off ? ', ' + off + ' cancelled' : ''))),
      [...new Set(rows.map((e) => e.date))].flatMap((d) => [dateLine(d), h('ul', { class: 'lines' }, rows.filter((e) => e.date === d).map((e) => nightRow(e, word(e), night.open, false, line(e.id))))]));
    el.dataset.week = k; return el;
  }) : [h('p', { class: 'wait' }, 'Nothing is coming up.'), quiet('Add an event', () => edit('events'))]));
  $('#weekly').replaceChildren(weekly.length ? h('ul', { class: 'lines' }, weekly.map((w) => h('li', {}, h('button', { type: 'button', class: 'strip', id: 'night-' + w.id, onclick: () => edit('weekly', w.id) },
    h('b', { class: 'at' }, DAYS[w.day].slice(0, 3), h('small', {}, fmtTime(w.time))), h('span', { class: 'info' }, h('span', { class: 'title' }, w.title), ' ', h('span', { class: 'sub' }, [w.fee_cents !== null && dollars(w.fee_cents), w.seats !== null && n(w.seats, 'seat')].filter(Boolean).join(', ') || seatWord(w))), h('span', { class: 'chips' }, w.hidden ? chip(['Off the website', 'night']) : null)), line(w.id))))
    : h('p', { class: 'wait' }, 'No weekly nights yet.'));
}

// ---- the form, one for a date and for a weekly night ----
let area = 'events', row = null;
const coming = () => (row ? events.filter((e) => e.weekly_id === row.id) : []);
function live() {
  const w = area === 'weekly', { v, errors } = read(form, area, row ?? {}), shut = !w && v.date && own(v.date), site = $('#as-site'), last = $('.last', site), when = $('.time', site);
  // The row as Events will have it, on its own date: a weekly night has none, so there only what is typed counts.
  const e = w ? { ...v, signup_url: '', seats_left: null } : asLive({ seated: row?.seated ?? 0, waiting: row?.waiting ?? 0, ...v, seats: errors.seats ? null : v.seats, shut: shut && outside(shut, v) }), away = !!elsewhere(e);
  const doors = w || !v.date || errors.date ? null : doorsOf(v.date, [...events.filter((x) => x.id !== row?.id), { ...e, hidden: 0 }], days), min = zoned(TZ, now()).min, isToday = v.date === T, s = state(e, isToday, min, doors), open = s === 'free' || s === 'full';
  when.textContent = v.time && !errors.time ? fmtTime(v.time) : 'Time to be announced'; when.classList.toggle('none', !v.time || !!errors.time);
  $('.name', site).textContent = v.title || 'Title'; $('.plain', site).textContent = s === 'free' && e.seats ? seatText(e) + '.' : ''; $('.fee', site).textContent = errors.fee_cents || s === 'off' ? '' : money(v.fee_cents);
  last.textContent = siteWord(e, isToday, min, doors); last.className = 'last ' + (joins(e) && open ? 'seat' : 'word');
  $('#why').textContent = s === 'check' ? NOT_SURE : !open ? '' : away ? 'It has its own sign-up link, so this website takes no sign-ups for it.' : joins(e) ? 'Players can sign up here, because it has a seat count or a fee.' : 'No seat count and no fee, so there is no sign-up. Players walk in.';
  warn($('#past'), !w && v.date && v.date < T ? md(v.date) + ' is over. The website never lists a past date.' : shut && outside(shut, v) ? typed(shut) + ' on ' + md(v.date) + ', so the website will show this night as Cancelled.'
    : shut || e.cancelled || !v.time || errors.time || !(w || doors) ? '' : oddTime(w ? v.day : dayOf(v.date), v.time, (w ? weekly.filter((x) => x.day === v.day) : events.filter((x) => x.date === v.date)).filter((x) => x.id !== row?.id && !x.hidden), doors?.holiday || !!row?.hidden));
  const here = away && row && !w ? row.seated + row.waiting : 0; warn($('#linked'), here ? n(here, 'seat is', 'seats are') + ' taken or waiting here. They stay on this list, not on the other site.' : '');
  const on = w ? coming().filter((x) => x.seated + x.waiting) : []; $('#reach').textContent = !w || !row ? '' : on.length ? 'Seats taken on coming dates: ' + list(on.map((x) => x.seated + ' on ' + md(x.date) + (x.waiting ? ' with ' + x.waiting + ' waiting' : ''))) + '.' : 'Nobody has signed up on a coming date.';
}
async function sure(v, changed) {
  if (area === 'events' && v.date < T && (!row || changed.includes('date'))) return ask({ title: 'Save a past date?', body: [h('p', {}, sayDay(v.date) + ' is over. It would save, but neither the website nor this list ever shows it.')], yes: 'Save it anyway', no: 'Change the date' });
  // The Worker leaves out dates with more seats taken than the new number.
  const keep = area === 'weekly' && row && changed.includes('seats') && v.seats !== null ? coming().filter((e) => e.seats === row.seats && e.seated > v.seats) : [];
  return !keep.length || ask({ title: (keep.length > 1 ? 'Some dates keep ' : 'One date keeps ') + (row.seats === null ? 'no limit' : n(row.seats, 'seat')), ink: 'blue', body: [h('p', {}, 'More than ' + n(v.seats, 'seat is', 'seats are') + ' taken there, so ' + (keep.length > 1 ? 'these dates do' : 'this date does') + ' not change:'), h('ul', { class: 'off' }, keep.map((e) => h('li', {}, sayDay(e.date) + ', ' + n(e.seated, 'seat')))), h('p', {}, 'Every other coming date gets ' + n(v.seats, 'seat') + '.')], yes: 'Save ' + n(v.seats, 'seat'), no: 'Go back' });
}
async function edit(kind, id, from) {
  const next = id ? (kind === 'weekly' ? weekly : events).find((x) => x.id === id) : null; if (id && !next) return false;
  if (!(await openPane($('#form'), id ? 'night-' + id : from))) return false;
  area = kind; row = next; const w = kind === 'weekly', seats = $('[data-f="seats"] small'); form.reset();
  $('#form h2').textContent = row ? (w ? 'Every ' + DAYS[row.day] : 'Change ' + md(row.date)) : w ? 'Add a weekly night' : 'Add an event';
  fill(form, row ?? { date: T, game: 'magic', day: 3 });
  for (const [k, on] of Object.entries({ day: w && !row, date: !w && !row?.weekly_id, signup_url: !w })) $('[data-f="' + k + '"]', form).hidden = !on;
  $('#about').textContent = !row ? (w ? 'It fills in every coming date, four weeks ahead.' : '') : w ? 'Changes reach every coming date, except dates somebody changed by hand. The day cannot change: take this night off the website and add a new one.' : row.weekly_id ? 'One date of a weekly night. It cannot move to another day: cancel it and add an event.' : '';
  $('[data-f="time"] small').dataset.help = w ? '' : 'Empty: time to be announced.'; seats.dataset.help = !w && row?.seated ? 'Not below ' + row.seated + ', the seats taken.' : 'Up to ' + RULES.events.seats.max + '. Empty: no limit.';
  $('#hide').replaceChildren(...(w && row ? hiding() : []));
  useForm(form, { area, row, rows: () => (w ? weekly : events), found: refresh, live, sure, async done(saved, by, sent) {
    await closePane(true); flash = { id: saved.id, text: (!sent ? 'Nothing was changed.' : next ? 'Saved.' : w ? 'Added. Its dates are in the list.' : saved.date < T ? 'Saved, but its date is over.' : 'Added. ' + shows(saved)) + (sent === 'before' ? ' ' + BEFORE : '') };
    keep(w ? weekly : events, w || next ? saved : { seated: 0, waiting: 0, ...saved }); await refresh(null, () => { pick(w ? 'weekly' : 'coming'); const week = document.getElementById('night-' + saved.id)?.closest('details'); if (week) week.open = true; }); land('night-' + saved.id); tell(flash.text);
  } });
  if (!row) f.title.focus(); return true;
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
      : { title: 'Take ' + w.title + ' off the website?', yes: 'Take every ' + DAYS[w.day] + ' off', no: 'Leave it on', body: [h('p', {}, n(dates.filter((e) => !e.hidden).length, 'coming date leaves', 'coming dates leave') + ' the website' + (many ? ', with ' + n(many, 'seat') + ' taken or waiting. Nobody is emailed.' : '.')), ...(all.length ? [names(all), reach(all)] : []), h('p', {}, 'Putting it back also brings back dates you took off one by one' + dayList(dates.filter((e) => e.hidden)) + '. To call off a single night, open that night and cancel it instead.')] });
    if (!ok) return;
    const res = await act(btn, 'Saving', () => api('PATCH', 'weekly/' + w.id, { hidden: Number(!w.hidden) }));
    if (!res.ok) return $('.said', form).replaceChildren(problem(res, () => btn.click()));
    keep(weekly, res.data.row); flash = { id: w.id, text: w.hidden ? 'Off the website, with its coming dates.' : 'Back on the website, every coming date.' }; const closed = await closePane(); $('#hide').replaceChildren(...hiding()); // half-typed changes are asked about
    await refresh(); if (closed) land('night-' + w.id); tell(flash.text);
  };
  return [h('p', { class: 'sub' }, w.hidden ? 'Off the website, with all its dates.' : 'Stopping it for good, or for a while?'), quiet(w.hidden ? 'Put back on the website' : 'Take off the website', go)];
}

// ---- which list a phone shows, and what its big button adds. Beside each other the other two lists have a link of their own ----
const ADD = { coming: ['Add an event', () => edit('events', null, 'add')], weekly: ['Add a weekly night', () => edit('weekly', null, 'add')], 'own-hours': ['Change a date', () => hours.edit('', { from: 'add' })] };
const adds = () => ADD[(!isWide() && $('.desk').dataset.list) || 'coming'], label = () => { $('#add').textContent = adds()[0]; };
new ResizeObserver(label).observe($('.desk'));
function pick(which) { $('.desk').dataset.list = which; label(); for (const b of $$('.pick-list button')) b.setAttribute('aria-pressed', String(b.dataset.list === which)); }
for (const b of $$('.pick-list button')) b.onclick = () => swap(() => pick(b.dataset.list));
$('#add').onclick = () => adds()[1](); $('#add-weekly').onclick = () => edit('weekly', null, 'add-weekly');
counts();
load($('#coming'), 'events', get, async (data) => {
  take(data); const q = asked('add', 'edit', 'night', 'hours'), kept = draft();
  if (kept?.area === 'walkin') night.open(kept.values.event_id, kept); else if (kept?.area === 'days') { pick('own-hours'); hours.edit('', { kept }); } else if (kept) { if (await edit(kept.area, [...events, ...weekly].some((x) => x.id === kept.id) ? kept.id : null)) revive(form, kept); } else if (q.hours) openHours(q.hours); else if (q.add) edit('events'); else if (q.edit) edit('events', q.edit); else if (events.some((e) => e.id === q.night)) night.open(q.night);
});
