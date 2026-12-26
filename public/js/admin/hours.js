// Hours on one date: the usual ones, others, or closed. A date typed here wins over the usual week, and a night outside its hours shows as Cancelled.
import { DAYS, doors, doorsOn, fmtTime, hoursText, toWeek, zoned } from '../hours.js';
import { $, BEFORE, TZ, act, api, ask, closePane, copyBtn, did, fill, h, keep, land, mark, news, now, openPane, problem, quiet, revive, slab, tell, today, useForm } from './ui.js';
import { everybody } from './night.js';
import { asLive, dayForm, dayOf, md, n, plus, sayDay, siteWord, spans, unsureDates } from './words.js';

const T = today(), data = JSON.parse($('#hours-data').textContent), week = toWeek(data.hours);
export const usual = (date) => (week[dayOf(date)] ? hoursText(week[dayOf(date)]) : 'closed');
export const typed = (d) => (d.open ? 'Open ' + hoursText(d) : 'Closed');
export const asUsual = (d) => (d.open ? hoursText(d) : 'closed') === usual(d.date);
// The Worker's own test (SHUT in src/worker/store-day.js).
export const outside = (d, e) => e.date === d.date && (!d.open || (!!e.time && (e.time < d.open || e.time >= d.close)));
// A start outside the usual hours of that weekday: a notice and no lock, because a championship at noon is real. rows = what else is on that day, holiday = nobody has confirmed it.
export function oddTime(day, time, rows, holiday) {
  const h = week[day], on = DAYS[day] + 's', ask = 'Is ' + fmtTime(time) + ' right?';
  if (!h) return on + ' are closed. ' + (holiday ? ask : 'The website will say open ' + doors(null, [{ time, title: 'this night' }, ...rows]).text + '.');
  return time < h.open ? 'The shop opens at ' + fmtTime(h.open) + ' on ' + on + '. ' + ask : time >= h.close ? 'The shop closes at ' + fmtTime(h.close) + ' on ' + on + '. ' + ask : '';
}
export const NOT_SURE = 'The hours of this date are not confirmed, so the website says Check first.';
// The doors of one date as the public pages work them out. .holiday = nobody has confirmed them.
export const doorsOf = (date, events, days) => doorsOn(week, { date, day: dayOf(date) }, events.filter((e) => !e.hidden).map(asLive), data.holiday, date === T ? zoned(TZ, now()).min : -1, days.filter((d) => !d.hidden));
export const toConfirm = (events, days) => unsureDates(T, data.holiday, (date) => doorsOf(date, events, days));
// What the website says now for one night of the list.
export const wordOf = (e, events, days) => siteWord(asLive(e), e.date === T, zoned(TZ, now()).min, doorsOf(e.date, events, days));
// Events lists four weeks, and the championships of src/data at any distance. A later night comes on by itself.
export const later = ({ id, date }) => { const from = plus(date, -27); return from > T && !data.listed.includes(id) ? from : ''; };
export const shows = (row) => 'The website shows it' + (later(row) ? ' from ' + md(later(row)) : '') + '.';

// o: { days(), events(), night(id), refresh() }
export function hoursPane(o) {
  const pane = $('#day'), form = $('form', pane), f = form.elements; let flash = null;
  const nights = (d) => o.events().filter((e) => !e.cancelled && !e.hidden && !d.hidden && outside(d, e)), heads = (e) => e.seated + e.waiting;
  const label = (e) => (e.time ? fmtTime(e.time) + ' ' : '') + e.title + (heads(e) ? ', ' + n(heads(e), 'seat') : '');
  // A date has one row, also when its hours were taken back (hidden). unsure = nobody has confirmed the date, but for hours typed here.
  const rowOf = (date) => o.days().find((d) => d.date === date), own = (date) => { const d = rowOf(date); return d?.hidden ? undefined : d; };
  const unsure = (date) => !!doorsOf(date, o.events(), o.days().filter((d) => d.date !== date)).holiday;
  const before = (date) => { const d = rowOf(date); return d ? { open: d.open, close: d.close, hidden: d.hidden } : { hidden: 1 }; };

  function draw() {
    const open = toConfirm(o.events(), o.days()), dates = [...open, ...o.days().filter((d) => d.date >= T && !open.includes(d.date) && (!d.hidden || flash?.date === d.date)).map((d) => d.date)].sort();
    $('#days').replaceChildren(...(open.length ? [h('p', { class: 'wait' }, 'The hours of ' + spans(open) + ' are not confirmed, so the website says Check first.')] : []),
      dates.length ? h('ul', { class: 'lines' }, dates.map((date) => line(date, open.includes(date)))) : h('p', { class: 'wait' }, 'Every coming date has its usual hours.'));
  }
  const line = (date, open) => { const d = own(date), off = d ? nights(d) : [], on = ' on ' + md(date), u = week[dayOf(date)];
    return h('li', { class: 'date-hours' }, h('h3', { id: 'day-' + date, tabIndex: -1 }, sayDay(date)),
      d ? h('p', {}, h('b', {}, typed(d) + (asUsual(d) ? ', confirmed.' : '.')), asUsual(d) ? null : ' Usually ' + usual(date) + '.') : null,
      open ? h('div', { class: 'choose' }, h('div', {}, u ? h('button', { type: 'button', onclick: (ev) => confirm(date, ev.currentTarget), 'aria-label': 'Usual hours ' + hoursText(u) + on }, 'Usual hours ', h('i', {}, hoursText(u))) : null,
        h('button', { type: 'button', onclick: () => edit(date, { choice: 'other' }), 'aria-label': 'Other hours' + on }, 'Other hours'), h('button', { type: 'button', onclick: () => edit(date, { choice: 'closed' }), 'aria-label': 'Closed' + on }, 'Closed'))) : null,
      flash?.date !== date ? null : flash.res ? problem(flash.res, flash.again) : did(flash.text, flash.undo),
      off.length ? [h('p', { class: 'sub' }, 'Cancelled on the website:'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, quiet(label(e), () => o.night(e.id)))))] : null,
      d ? h('div', { class: 'acts' }, quiet('Change', () => edit(date), { 'aria-label': 'Change ' + md(date) }), quiet(unsure(date) ? 'Put back to not confirmed' : 'Use usual hours', (ev) => set(date, { hidden: 1 }, ev.currentTarget), { 'aria-label': unsure(date) ? 'Put ' + md(date) + ' back to not confirmed' : 'Use usual hours' + on })) : null); };
  const result = (d) => (!d.hidden ? 'Saved. ' + shows(d) : unsure(d.date) ? NOT_SURE : 'Usual hours again. Nights that were off because of the hours are back.');
  // was = what takes it back; nothing after an Undo
  async function saved(row, text, was) { keep(o.days(), row); flash = { date: row.date, text, undo: was && ((ev) => set(row.date, was, ev.currentTarget, null)) }; await o.refresh(); land('day-' + row.date); tell(text); }
  async function set(date, v, btn, was = before(date)) {
    await act(btn, 'Saving', async () => { // busy until the row is drawn again: a second tap before that would leave Undo nothing to take back
      const got = await look(date, v), res = !got.ok || got.other ? got : await (got.now ? api('PATCH', 'days/' + got.now.id, v) : api('POST', 'days', { date, ...v }));
      if (res.other) { flash = { date, text: 'Not saved: somebody else has just changed this date.' }; await o.refresh(); land('day-' + date); return tell(flash.text); }
      if (res.ok) return saved(res.data.row, was ? result(res.data.row) : 'Put back.', was);
      flash = { date, res, again: (ev) => set(date, v, ev.currentTarget, was) }; await news(draw);
    });
  }
  // Before a save: the date as it is now, and what somebody else has set since this page loaded. When that is just what we want (or our own try without an answer had saved), there is nothing to say.
  // shortcut: two managers in the same second can still both save. When it matters, the Worker needs "only if it is still as I saw it".
  const said = (d) => (!d || d.hidden ? '' : typed(d));
  async function look(date, v) {
    const got = await api('GET', 'days'); if (!got.ok) return got;
    const now = got.data.rows.find((d) => d.date === date), other = said(now) !== said(rowOf(date)) && said(now) !== said({ ...now, ...v });
    if (now) keep(o.days(), now); return { ok: true, now, other: other && 'Somebody else has just changed this date. Now it ' + (said(now) ? 'is ' + said(now).toLowerCase() : 'has no hours of its own') + '.' };
  }
  // One tap, but never when a night of that date would fall outside: the form names it first.
  const confirm = (date, btn) => { const v = { ...week[dayOf(date)], hidden: 0 }; return nights({ date, ...v }).length ? edit(date, { choice: 'usual' }) : set(date, v, btn); };

  // One form. A date that already has hours, also hidden ones, is changed and never listed twice. Without a date the form asks for one; nothing is chosen until somebody does.
  async function edit(date, { choice, kept, from = 'day-' + date } = {}) {
    if (!(await openPane(pane, from))) return;
    const start = date && own(date), opts = { area: 'days', row: null, rows: o.days, found: o.refresh, live, more: () => ({ doors: f.doors.value }), sure, wrong, async done(row, by, sent) {
      const was = sent ? before(row.date) : null; await closePane(true); await saved(row, sent === 'before' ? BEFORE : sent ? result(row) : 'Nothing was changed.', was); } };
    form.reset(); fill(form, { date: date ?? '', open: start?.open ?? '', close: start?.close ?? '', hidden: 0, ...kept?.values });
    const fixed = !!date && !!f.date.value; $('h2', pane).textContent = fixed ? sayDay(date) : 'Close or change a date'; $('[data-f="date"]', form).hidden = fixed;
    f.doors.value = choice ?? kept?.values.doors ?? (f.open.value ? ((+f.hidden.value || unsure(f.date.value)) && asUsual({ date: f.date.value, open: f.open.value, close: f.close.value }) ? 'usual' : 'other') : start ? 'closed' : '');
    let was = choice ? '' : f.doors.value;
    const plan = () => { const at = f.date.value; return dayForm(at, f.doors.value, at && unsure(at), at && !!own(at)); };
    function wrong() { const text = plan().wrong; return text ? { doors: text } : {}; }
    function live() {
      const at = f.date.value, u = at && week[dayOf(at)], d = at && own(at), box = $('#usual'); opts.row = rowOf(at) ?? null; mark(form, 'doors', '');
      box.hidden = !!at && !u; $('i', box).textContent = u ? hoursText(u) : ''; if (box.hidden) $('input', box).checked = false;
      const chosen = f.doors.value; if (chosen === 'usual' || (chosen === 'other' && was !== 'other')) { f.open.value = u?.open ?? '12:00'; f.close.value = u?.close ?? '24:00'; } else if (chosen !== 'other') f.open.value = f.close.value = '';
      was = chosen; $('#times').hidden = chosen !== 'other'; f.hidden.value = plan().hidden; $('[type="submit"]', form).textContent = plan().button;
      $('#day-about').textContent = !at ? '' : [!fixed && d && 'It has its own hours already: ' + typed(d).toLowerCase() + '. Saving changes them.', !fixed && sayDay(at) + '.', !u && 'Usually closed.', !d && unsure(at) && NOT_SURE].filter(Boolean).join(' ');
      const off = at && chosen ? nights({ date: at, open: f.open.value, close: f.close.value, hidden: plan().hidden }) : [];
      $('#outside').hidden = !off.length; if (off.length) $('#outside').replaceChildren(h('p', { class: 'warn' }, 'The website will show ' + (off.length > 1 ? 'these nights' : 'this night') + ' as Cancelled. Nobody is emailed.'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, label(e)))));
    }
    async function sure(v) {
      if (v.date < T) { mark(form, 'date', 'Pick today or later'); f.date.focus(); return false; }
      const off = nights(v).filter(heads), res = off.length && await everybody(...off.map((e) => e.id));
      if (res && !(await ask({ title: (v.open ? 'Change ' : 'Close ') + sayDay(v.date) + '?', body: [h('p', {}, 'The website will show ' + (off.length > 1 ? 'these nights' : 'this night') + ' as Cancelled, with ' + n(off.reduce((sum, e) => sum + heads(e), 0), 'seat') + ' taken or waiting. Nobody is emailed, so write to them yourself.'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, label(e)))),
        res.ok ? h('div', { class: 'acts' }, copyBtn(res.data.flat().map((p) => p.email))) : null], yes: v.open ? 'Save these hours' : 'Close that day', no: 'Go back' }))) return false;
      const got = await look(v.date, v); if (got.ok && !got.other) { live(); return true; } // live(): the row may be there only now
      $('.said', form).replaceChildren(got.ok ? slab('yellow', 'Not saved', got.other + ' Save again to change it.') : problem(got, () => form.requestSubmit())); $('.said', form).scrollIntoView({ block: 'end' });
      if (got.ok) { await o.refresh(); live(); tell($('.said', form).textContent); } return false;
    }
    useForm(form, opts); if (kept) revive(form, kept); else if (!fixed) f.date.focus();
  }
  $('#add-day').onclick = () => edit('', { from: 'add-day' });
  // Where a link about one date leads: its row while it waits for an answer, else the form.
  const open = (date) => (toConfirm(o.events(), o.days()).includes(date) ? land('day-' + date) : edit(date));
  return { draw, edit, open };
}
