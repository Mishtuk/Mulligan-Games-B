// One night, open: who is on it, cancel, add a person, take it off the website, move up, remove. Used by Today and Events.
import { fmtTime } from '/public/js/hours.js';
import { seatWord, takesSeats } from '/design/site/js/nights.js';
import { $, act, all, api, ask, chip, clean, copyBtn, fill, h, load, openPane, problem, quiet, revive, slab, tell, useForm } from './ui.js';
import { chips, dollars, list, md, n, sayDay, sayWhen, taken } from './words.js';

// Everybody on these nights, oldest first: { ok, data: [rows, rows...] }
export async function everybody(...ids) { const res = await all(...ids.map((id) => 'inbox/signups?event=' + encodeURIComponent(id))); return res.ok ? { ok: true, data: res.data.map((d) => d.rows.toReversed()) } : res; }
const seats = (rows) => rows.reduce((sum, p) => sum + p.people, 0); // people, not rows: one sign-up can hold up to four seats
export const signedUp = (rows) => { const wait = seats(rows.filter((p) => p.waitlist)); return n(seats(rows) - wait, 'person', 'people') + ' signed up' + (wait ? ' and ' + wait + ' waiting' : ''); };
export const names = (rows) => h('p', { class: 'names' }, rows.map((p) => p.name + (p.people > 1 ? ' (' + n(p.people, 'seat') + ')' : '')).join(', '));
// Everything needed to tell these people something, and who cannot be reached that way.
export const reach = (rows, message) => { const none = rows.filter((p) => !p.email); return [h('div', { class: 'acts' }, copyBtn(rows.map((p) => p.email), message)), none.length ? h('p', { class: 'sub' }, 'No email for ' + list(none.map((p) => p.name)) + '.') : null]; };
export const nightRow = (e, open, on, line) => h('li', {},
  h('button', { type: 'button', class: 'strip', id: 'night-' + e.id, onclick: () => open(e.id) },
    h('b', { class: e.time ? 'at' : 'at none' }, e.time ? fmtTime(e.time) : 'No time yet'), h('span', { class: 'info' }, h('span', { class: 'title' }, e.title), ' ', h('span', { class: 'sub' }, (on && !e.cancelled && !e.shut && !e.hidden ? 'On now. ' : '') + taken(e))), h('span', { class: 'chips' }, chips(e).map(chip))), line);

// o: { night(id), refresh(), edit: href or function, hours: href or function, weekly(id) }
export function nightPane(pane, o) {
  const box = $('.body', pane), title = $('h2', pane), form = $('#walkin'), f = form.elements; let people = [];
  async function send(btn, word, method, path, body, id, message) {
    const res = await act(btn, word, () => api(method, path, body));
    if (!res) return;
    if (res.ok) await again(id, message); else { $('.said', box).replaceChildren(problem(res, () => send(btn, word, method, path, body, id, message))); $('.said', box).scrollIntoView({ block: 'nearest' }); }
  }
  // After a change: the night and its people as they are now, and what was done.
  async function again(id, message) { const [res] = await Promise.all([everybody(id), o.refresh()]); if (res.ok) people = res.data[0]; draw(id, message()); tell($('.said', box)?.textContent ?? ''); }
  const set = (e, btn, word, body, message) => send(btn, word, 'PATCH', 'events/' + e.id, body, e.id, message);
  const undo = (e, body, head) => quiet('Undo', (ev) => set(e, ev.currentTarget, 'Undoing', body, () => slab('lime', head, 'The website is back to how it was.')));
  const link = (text, to, value, look = 'more') => (typeof to === 'string' ? h('a', { class: look, href: to + encodeURIComponent(value) }, text) : h('button', { type: 'button', class: look, onclick: () => to(value) }, text));

  function draw(id, message) {
    const e = o.night(id), all = people, seated = all.filter((p) => !p.waitlist), waiting = all.filter((p) => p.waitlist), off = e.cancelled || e.shut;
    title.textContent = e.title; form.hidden = true;
    const cancel = async (ev) => {
      const btn = ev.currentTarget;
      if (all.length && !(await ask({ title: 'Cancel ' + e.title + '?', body: [h('p', {}, h('b', {}, signedUp(all) + '.'), ' The website will show Cancelled. Nobody is emailed, so write to them yourself.'), names(all), reach(all)], yes: 'Cancel this night' }))) return;
      set(e, btn, 'Cancelling', { cancelled: 1 }, () => slab('yellow', 'Cancelled', h('span', {}, 'The website shows Cancelled. ' + (all.length ? 'Nobody was emailed.' : '')), all.length ? null : undo(e, { cancelled: 0 }, 'Back on')));
    };
    const back = (ev) => set(e, ev.currentTarget, 'Saving', { cancelled: 0 }, () => slab('lime', 'Back on', h('span', {}, 'The website shows this night again. ' + (all.length ? 'Nobody was emailed. ' : '')), undo(e, { cancelled: 1 }, 'Cancelled')));
    const hide = async (ev) => {
      const btn = ev.currentTarget;
      if (!e.hidden && all.length && !(await ask({ title: 'Take ' + e.title + ' off the website?', body: [h('p', {}, h('b', {}, signedUp(all) + '.'), ' The night disappears from the website, so they will not see that it is off. To tell them, cancel it instead.'), names(all), reach(all)], yes: 'Take it off' }))) return;
      set(e, btn, 'Saving', { hidden: Number(!e.hidden) }, () => (e.hidden ? slab('lime', 'On the website', h('span', {}, 'Players see it again. '), undo(e, { hidden: 1 }, 'Off the website')) : slab('yellow', 'Off the website', h('span', {}, 'Players do not see it. '), all.length ? null : undo(e, { hidden: 0 }, 'On the website'))));
    };
    const first = () => { const el = $('#seated', box); el?.scrollIntoView({ block: 'start' }); $('#seated + .lines button', box)?.focus({ preventScroll: true }); };
    const up = async (p, btn) => { const makes = e.seated + p.people, over = e.seats !== null && makes > e.seats;
      const yes = await ask({ title: 'Move ' + p.name + ' up?', ink: 'blue', body: [h('p', {}, (over ? 'This makes ' + makes + ' of ' + n(e.seats, 'seat') + '. ' : '') + 'They get ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. It cannot be undone, and nobody is emailed.')], yes: 'Move up', other: over && seated.length ? 'Remove someone first' : '', no: 'Leave them waiting' });
      if (yes === 'other') return first();
      if (yes) send(btn, 'Moving', 'PATCH', 'inbox/signups/' + p.id, { waitlist: 0 }, e.id, () => slab('lime', 'Moved up', h('span', {}, p.name + ' has ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. Nobody was emailed. '), copyBtn([p.email]))); };
    const remove = async (p, btn) => {
      if (await ask({ title: 'Remove ' + p.name + '?', body: [h('p', {}, p.email ? 'Their name and email are deleted for good. It cannot be undone, and they are not emailed.' : 'Their name is deleted for good. It cannot be undone.')], yes: 'Remove for good' })) send(btn, 'Removing', 'DELETE', 'inbox/signups/' + p.id, undefined, e.id, () => { const now = o.night(e.id); return slab('yellow', 'Removed', 'Their sign-up is deleted.' + (now.waiting && now.seated < now.seats ? ' A seat is free: move somebody up from the waitlist below.' : '')); }); };
    // The row is one button. Email and Remove are behind it, so Remove is never beside Move up.
    const person = (p) => { const more = h('div', { class: 'acts behind', hidden: true }, p.email ? h('a', { class: 'more', href: 'mailto:' + p.email, 'aria-label': 'Email ' + p.name }, 'Email') : null, quiet('Remove', (ev) => remove(p, ev.currentTarget), { 'aria-label': 'Remove ' + p.name }));
      const name = h('button', { type: 'button', class: 'info', 'aria-expanded': 'false', onclick: () => { more.hidden = !more.hidden; name.setAttribute('aria-expanded', String(!more.hidden)); } }, h('span', { class: 'who' }, h('span', { class: 'title' }, p.name), p.people > 1 ? h('span', { class: 'sub' }, n(p.people, 'seat')) : null), ' ', h('span', { class: p.email ? '' : 'sub' }, p.email || 'Added here'), p.players_note ? [' ', h('span', { class: 'sub' }, p.players_note)] : null);
      return h('li', { class: 'person' }, name,
        p.waitlist ? quiet('Move up', (ev) => up(p, ev.currentTarget), { 'aria-label': 'Move up ' + p.name }) : null, more); };
    const part = (id, head, rows) => (rows.length ? [h('h3', { id }, head + ' ', h('span', { class: 'sub' }, String(seats(rows)))), h('ul', { class: 'lines' }, rows.map(person))] : []);
    const add = h('button', { type: 'button', class: 'btn dark', id: 'add-person', onclick: () => walkin(e) }, 'Add a person');
    box.replaceChildren(
      h('p', { class: 'facts' }, h('b', {}, sayWhen(e), h('span', { class: 'chips' }, chips(e).map(chip))), h('span', {}, [taken(e), e.waiting ? e.waiting + ' waiting' : '', e.fee_cents !== null ? dollars(e.fee_cents) : 'no fee shown'].filter(Boolean).join(', ') + '.')),
      h('div', { class: 'said' }, message ?? []),
      ...(off && all.length ? [h('section', { class: 'tell' }, h('h3', {}, 'Tell them yourself'), reach(all, e.title + ' on ' + sayDay(e.date) + (e.time ? ' at ' + fmtTime(e.time) : '') + ' is cancelled. Mulligan Games'))] : []),
      h('div', { class: 'acts pair-acts' }, e.cancelled ? h('button', { type: 'button', class: 'btn dark', onclick: back }, 'Put it back on') : e.shut ? link('Change the hours', o.hours, e.date, 'btn dark') : h('button', { type: 'button', class: 'btn on-ink ink-red', onclick: cancel }, 'Cancel this night'), off || e.hidden ? null : add),
      form,
      h('div', { class: 'acts' }, link('Change', o.edit, e.id), quiet(e.hidden ? 'Put it back on the website' : 'Take off the website', hide)),
      h('p', { class: 'sub' }, e.hidden ? 'Players do not see this night at all.' : e.cancelled ? 'Players see this night with the word Cancelled.' : e.shut ? 'It is outside the hours of ' + md(e.date) + ', so players see it as Cancelled. With other hours it comes back by itself.'
        : 'The website says "' + seatWord({ ...e, seats_left: e.seats === null ? null : e.waiting ? 0 : Math.max(0, e.seats - e.seated) }) + '".'),
      ...part('waiting', 'Waiting', waiting), ...part('seated', 'Signed up', seated),
      ...(!all.length ? [h('p', { class: 'none-yet' }, takesSeats(e) ? 'Nobody has signed up yet.' : 'No sign-ups here for this night.')] : off ? [] : reach(all)),
      o.weekly?.(e.weekly_id) || '');
  }

  // ---- add a person who is at the counter or on the phone: seated at once, also over the seats ----
  function walkin(e, kept) {
    $('.said', box).replaceChildren(); form.reset(); f.event_id.value = e.id; f.people.value = '1'; form.hidden = false; $('#add-person').hidden = true;
    useForm(form, { area: 'walkin', path: 'inbox/signups', row: null,
      live() { const makes = e.seated + (Number(f.people.value) || 1); $('#over').textContent = e.seats !== null && makes > e.seats ? 'This makes ' + makes + ' of ' + e.seats + '.' : ''; },
      done: (p) => again(e.id, () => slab('lime', 'Added', p.name + ' has ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. ' + taken(o.night(e.id)) + '.')) });
    if (kept) revive(form, kept); else f.name.focus();
  }
  $('#no-walkin').onclick = () => { clean(form); form.hidden = true; $('#add-person').hidden = false; $('#add-person').focus(); };

  // kept = a half-typed person from before a reload
  async function open(id, kept) {
    if (!o.night(id) || !(await openPane(pane, 'night-' + id))) return;
    title.textContent = o.night(id).title; box.after(form); form.hidden = true; people = [];
    await load(box, 'this night', () => everybody(id), ([rows]) => { people = rows; draw(id); if (kept) walkin(o.night(id), kept); });
  }
  return { open };
}
