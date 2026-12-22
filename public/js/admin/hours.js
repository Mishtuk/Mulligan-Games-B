// Hours on one date: closed, or open at other times. A date typed here wins over the usual week, and a night outside its hours shows as Cancelled.
import { doorsOn, fmtTime, hoursText, toWeek, zoned } from '../hours.js';
import { $, BEFORE, TZ, act, api, ask, closePane, copyBtn, did, fill, h, keep, land, mark, now, openPane, problem, quiet, revive, tell, today, useForm } from './ui.js';
import { everybody } from './night.js';
import { asLive, dayOf, md, n, plus, sayDay, siteWord, spans } from './words.js';

const T = today(), data = JSON.parse($('#hours-data').textContent), week = toWeek(data.hours);
export const usual = (date) => (week[dayOf(date)] ? hoursText(week[dayOf(date)]) : 'closed');
export const typed = (d) => (d.open ? 'Open ' + hoursText(d) : 'Closed');
// The Worker's own test (SHUT in src/worker/store-day.js).
export const outside = (d, e) => e.date === d.date && (!d.open || (!!e.time && (e.time < d.open || e.time >= d.close)));
export const NOT_SURE = 'The hours of this date are not confirmed, so the website says Check first.';
// The doors of one date as the public pages work them out. .holiday = nobody has confirmed them.
export const doorsOf = (date, events, days) => doorsOn(week, { date, day: dayOf(date) }, events.filter((e) => !e.hidden).map(asLive), data.holiday, date === T ? zoned(TZ, now()).min : -1, days.filter((d) => !d.hidden));
// What the website says now for one night of the list.
export const wordOf = (e, events, days) => siteWord(asLive(e), e.date === T, zoned(TZ, now()).min, doorsOf(e.date, events, days));
// Events lists four weeks, and the championships of src/data at any distance. A later night comes on by itself.
export const later = ({ id, date }) => { const from = plus(date, -27); return from > T && !data.listed.includes(id) ? from : ''; };
export const shows = (row) => 'The website shows it' + (later(row) ? ' from ' + md(later(row)) : '') + '.';

// o: { days(), events(), night(id), refresh() }
export function hoursPane(o) {
  const pane = $('#day'), form = $('form', pane), f = form.elements; let flash = null;
  const nights = (d) => o.events().filter((e) => !e.cancelled && !e.hidden && outside(d, e)), heads = (e) => e.seated + e.waiting;
  const label = (e) => (e.time ? fmtTime(e.time) + ' ' : '') + e.title + (heads(e) ? ', ' + heads(e) + ' signed up' : '');

  const unsure = (date) => doorsOf(date, o.events(), o.days()).holiday;
  function draw() {
    const open = []; if (data.holiday) for (let d = data.holiday.from < T ? T : data.holiday.from; d <= data.holiday.until; d = plus(d, 1)) if (unsure(d)) open.push(d);
    const rows = o.days().filter((d) => d.date >= T && (!d.hidden || flash?.id === d.id)).sort((a, b) => (a.date < b.date ? -1 : 1));
    $('#days').replaceChildren(...(open.length ? [h('p', { class: 'wait' }, 'The hours of ' + spans(open) + ' are not confirmed, so the website says Check first.')] : []),
      rows.length ? h('ul', { class: 'lines' }, rows.map(line)) : h('p', { class: 'wait' }, 'Every ' + (open.length ? 'other ' : '') + 'coming date has its usual hours.'));
  }
  const line = (d) => { const off = d.hidden ? [] : nights(d);
    return h('li', { class: 'date-hours' }, h('h3', { id: 'day-' + d.id, tabIndex: -1 }, sayDay(d.date)), d.hidden ? null : h('p', {}, h('b', {}, typed(d) + '.'), ' Usually ' + usual(d.date) + '.'),
      off.length ? [h('p', { class: 'sub' }, 'Cancelled on the website:'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, quiet(label(e), () => o.night(e.id)))))] : null,
      d.hidden ? null : h('div', { class: 'acts' }, quiet('Change', () => edit(d), { 'aria-label': 'Change ' + md(d.date) }), quiet('Use usual hours', (ev) => flip(d, 1, ev.currentTarget), { 'aria-label': 'Use usual hours on ' + md(d.date) })),
      flash?.id !== d.id ? null : flash.res ? problem(flash.res, flash.again) : did(flash.text, flash.undo)); };
  async function flip(d, hidden, btn, back) {
    const res = await act(btn, 'Saving', () => api('PATCH', 'days/' + d.id, { hidden })); if (!res) return;
    if (!res.ok) { flash = { id: d.id, res, again: (ev) => flip(d, hidden, ev.currentTarget, back) }; return draw(); }
    keep(o.days(), res.data.row); flash = { id: d.id, undo: back ? null : (ev) => flip(d, 0, ev.currentTarget, true),
      text: back ? 'Put back.' : unsure(d.date) ? NOT_SURE : 'Usual hours again. Nights that were off because of the hours are back.' };
    await o.refresh(); land('day-' + d.id); tell(flash.text);
  }

  // One form. A date that already has hours, also hidden ones, is changed and never listed twice.
  async function edit(d, date, kept) {
    if (!(await openPane(pane, 'add-day'))) return;
    const own = { area: 'days', row: d ?? null, rows: o.days, found: o.refresh, live, sure, async done(saved, by, sent) {
      await closePane(true); keep(o.days(), saved); flash = { id: saved.id, text: sent === 'before' ? BEFORE : sent ? 'Saved. ' + shows(saved) : 'Nothing was changed.' }; await o.refresh(); land('day-' + saved.id); tell(flash.text); } };
    $('h2', pane).textContent = d ? sayDay(d.date) : 'Close or change a date'; $('[data-f="date"]', form).hidden = !!d;
    form.reset(); fill(form, { date: d?.date ?? date ?? '', open: d?.open ?? '', close: d?.close ?? '', ...kept?.values }); f.doors.value = f.open.value || f.close.value ? 'open' : 'closed'; f.hidden.value = '0';
    let was = f.doors.value;
    function live() {
      const at = f.date.value, open = f.doors.value === 'open', u = at && week[dayOf(at)];
      if (!d) own.row = o.days().find((x) => x.date === at) ?? null;
      if (open && was !== 'open') { f.open.value = u?.open ?? '12:00'; f.close.value = u?.close ?? '24:00'; } else if (!open) f.open.value = f.close.value = '';
      was = f.doors.value; $('#times').hidden = !open;
      $('#day-about').textContent = at ? (own.row && !own.row.hidden && !d ? 'It has its own hours already: ' + typed(own.row).toLowerCase() + '. Saving changes them. ' : '') + (d ? '' : sayDay(at) + '. ') + 'Usually ' + usual(at) + '.' + (unsure(at) ? ' ' + NOT_SURE : '') : '';
      const off = at ? nights({ date: at, open: f.open.value, close: f.close.value }) : [];
      $('#outside').replaceChildren(...(off.length ? [h('p', { class: 'warn' }, 'The website will show ' + (off.length > 1 ? 'these nights' : 'this night') + ' as Cancelled. Nobody is emailed.'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, label(e))))] : []));
    }
    async function sure(v) {
      if (v.date < T) { mark(form, 'date', 'Pick today or later'); f.date.focus(); return false; }
      const off = nights(v).filter(heads); if (!off.length) return true;
      const res = await everybody(...off.map((e) => e.id));
      return ask({ title: (v.open ? 'Change ' : 'Close ') + sayDay(v.date) + '?', body: [h('p', {}, 'The website will show ' + (off.length > 1 ? 'these nights' : 'this night') + ' as Cancelled, with ' + n(off.reduce((sum, e) => sum + heads(e), 0), 'person', 'people') + ' signed up or waiting. Nobody is emailed, so write to them yourself.'), h('ul', { class: 'off' }, off.map((e) => h('li', {}, label(e)))),
        res.ok ? h('div', { class: 'acts' }, copyBtn(res.data.flat().map((p) => p.email))) : null], yes: v.open ? 'Save these hours' : 'Close that day', no: 'Go back' });
    }
    useForm(form, own); if (kept) revive(form, kept); else if (!d) f.date.focus();
  }
  $('#add-day').onclick = () => edit(null);
  return { draw, edit };
}
