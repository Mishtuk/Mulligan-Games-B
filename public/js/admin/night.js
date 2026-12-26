// One night, open: who is on it, cancel, add a person, take it off the website, move up, remove. Used by Today and Events.
import { fmtTime } from '../hours.js';
import { takesSeats } from '../nights.js';
import { NOT_SURE, later, shows } from './hours.js';
import { $, BEFORE, act, all, api, ask, chip, copyBtn, closePane, drop, h, load, openPane, problem, line, quiet, revive, slab, swap, tell, useForm } from './ui.js';
import { andLater, chips, dollars, list, mailTo, md, n, sayDay, sayWhen, taken, twice } from './words.js';

// Everybody on these nights, oldest first: { ok, data: [rows, rows...] }
export async function everybody(...ids) { const res = await all(...ids.map((id) => 'inbox/signups?event=' + encodeURIComponent(id))); return res.ok ? { ok: true, data: res.data.map((d) => d.rows.toReversed()) } : res; }
const seats = (rows) => rows.reduce((sum, p) => sum + p.people, 0); // people, not rows: one sign-up can hold up to four seats
export const signedUp = (rows) => { const wait = seats(rows.filter((p) => p.waitlist)); return n(seats(rows) - wait, 'seat') + ' taken' + (wait ? ' and ' + wait + ' waiting' : ''); };
export const names = (rows) => h('p', { class: 'names' }, rows.map((p) => p.name + (p.people > 1 ? ' (' + n(p.people, 'seat') + ')' : '')).join(', '));
// Everything needed to tell these people something, and who cannot be reached that way.
export const reach = (rows, message) => { const none = rows.filter((p) => !p.email); return [h('div', { class: 'acts' }, copyBtn(rows.map((p) => p.email), message)), ...(none.length ? [h('p', { class: 'sub' }, 'No email for ' + list(none.map((p) => p.name)) + '.')] : [])]; };
export const nightRow = (e, site, open, on, line) => h('li', {},
  h('button', { type: 'button', class: 'strip', id: 'night-' + e.id, onclick: () => open(e.id) },
    h('b', { class: e.time ? 'at' : 'at none' }, e.time ? fmtTime(e.time) : 'No time yet'), h('span', { class: 'info' }, h('span', { class: 'title' }, e.title), ' ', h('span', { class: 'sub' }, (on && !e.cancelled && !e.shut && !e.hidden ? site + '. ' : '') + taken(e))), h('span', { class: 'chips' }, chips(e, site).map(chip))), line);

// o: { night(id), word(e) (what the website says for it), refresh(also, then) (the lists again. also: what else has to be here first; then(also, what did not load) runs in the same change), edit: href or function, hours: href or function, weekly(id) }
export function nightPane(pane, o) {
  const box = $('.body', pane), title = $('h2', pane), form = $('#walkin'), f = form.elements; let people = [];
  async function send(btn, word, method, path, body, id, message) {
    await act(btn, word, async () => { // busy until the night is drawn again: a second tap before that would turn it back
      const res = await api(method, path, body);
      if (res.ok || (method === 'DELETE' && res.status === 404)) { if (path === 'events/' + id) Object.assign(o.night(id), res.data.row); return again(id, () => message(res.data)); } // 404: gone already, the last try had no answer
      $('.said', box).replaceChildren(problem(res, (ev) => send(ev.currentTarget, word, method, path, body, id, message))); $('.said', box).scrollIntoView({ block: 'nearest' });
    });
  }
  // After a change: the night and its people as they are now, and what was done.
  async function again(id, message) {
    await o.refresh(everybody(id), (res, bad) => { const old = res.ok ? bad : res; if (res.ok) people = res.data[0]; if (!o.night(id)) return;
      draw(id, message()); if (old) $('.said', box).append(problem(old, () => again(id, message), 'Not loaded')); tell($('.said', box).textContent); });
    if (!o.night(id)) return closePane();
  }
  const set = (e, btn, word, body, message) => send(btn, word, 'PATCH', 'events/' + e.id, body, e.id, message);
  const undo = (e, body, head) => quiet('Undo', (ev) => set(e, ev.currentTarget, 'Undoing', body, () => slab('lime', head, 'The website is back to how it was.')));
  const link = (text, to, value, look = 'more') => (typeof to === 'string' ? h('a', { class: look, href: to + encodeURIComponent(value) }, text) : h('button', { type: 'button', class: look, onclick: () => to(value) }, text));

  function draw(id, message) {
    const e = o.night(id), all = people, same = twice(all), seated = all.filter((p) => !p.waitlist), waiting = all.filter((p) => p.waitlist), off = e.cancelled || e.shut;
    title.textContent = e.title;
    const typing = form.dirty && f.event_id.value === e.id; form.hidden = !typing; // a half-typed person outlives every other change
    const word = o.word(e), says = () => (word === 'Check first' ? [NOT_SURE + ' ', link('Set the hours', o.hours, e.date)] : later(e) ? shows(e) : 'The website says "' + word + '".');
    const cancel = async (ev) => {
      const btn = ev.currentTarget;
      if (all.length && !(await ask({ title: 'Cancel ' + e.title + '?', body: [h('p', {}, (e.hidden ? signedUp(all) : 'The website will show Cancelled, with ' + signedUp(all)) + '. Nobody is emailed, so write to them yourself.'), names(all), reach(all)], yes: 'Cancel this night' }))) return;
      set(e, btn, 'Cancelling', { cancelled: 1 }, () => slab('yellow', 'Cancelled', h('span', {}, (e.hidden ? 'It is off the website. ' : 'The website shows Cancelled. ') + (all.length ? 'Nobody was emailed.' : '')), all.length ? null : undo(e, { cancelled: 0 }, 'Back on')));
    };
    const back = (ev) => set(e, ev.currentTarget, 'Saving', { cancelled: 0 }, () => slab('lime', 'Back on', h('span', {}, (e.hidden ? 'It is still off the website. ' : e.shut ? 'It is still outside the hours of ' + md(e.date) + '. ' : 'The website shows this night again. ') + (all.length ? 'Nobody was emailed. ' : '')), undo(e, { cancelled: 1 }, 'Cancelled')));
    const hide = async (ev) => {
      const btn = ev.currentTarget, was = e.hidden;
      if (!e.hidden && all.length && !(await ask({ title: 'Take ' + e.title + ' off the website?', body: [h('p', {}, h('b', {}, signedUp(all) + '.'), ' The night disappears, so they will not see that it is off. To show them, cancel it instead.'), names(all), reach(all)], yes: 'Take it off', no: 'Leave it on' }))) return;
      set(e, btn, 'Saving', { hidden: Number(!e.hidden) }, () => (was ? slab('lime', 'Back on the website', h('span', {}, 'Players see it again. '), undo(e, { hidden: 1 }, 'Off the website')) : slab('yellow', 'Off the website', h('span', {}, 'Players do not see it any more. '), all.length ? null : undo(e, { hidden: 0 }, 'Back on the website'))));
    };
    const first = () => { const el = $('#seated', box); el?.scrollIntoView({ block: 'start' }); $('#seated + .lines button', box)?.focus({ preventScroll: true }); };
    const up = async (p, btn) => { const makes = e.seated + p.people, over = e.seats !== null && makes > e.seats;
      const yes = await ask({ title: 'Move ' + p.name + ' up?', ink: 'blue', body: [h('p', {}, (over ? 'This makes ' + makes + ' of ' + n(e.seats, 'seat') + '. ' : '') + p.name + ' gets ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. It cannot be undone, and nobody is emailed.')], yes: 'Move up', other: over && seated.length ? 'Make room first' : '', no: 'Leave them waiting' });
      if (yes === 'other') return swap(first); // with the question gone, or it keeps the focus
      if (yes) send(btn, 'Moving', 'PATCH', 'inbox/signups/' + p.id, { waitlist: 0 }, e.id, () => slab('lime', 'Moved up', h('span', {}, p.name + ' has ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. Nobody was emailed. '), copyBtn([p.email]))); };
    const free = () => { const left = o.night(e.id); return left.waiting && left.seated < left.seats ? ' A seat is free: move somebody up from Waiting.' : ''; };
    const remove = async (p, btn) => {
      if (await ask({ title: 'Remove ' + p.name + '?', body: [h('p', {}, p.email ? 'Their name and email are deleted for good. It cannot be undone, and they are not emailed.' : 'Their name is deleted for good. It cannot be undone.')], yes: 'Remove for good' })) send(btn, 'Removing', 'DELETE', 'inbox/signups/' + p.id, undefined, e.id, () => slab('yellow', 'Removed', 'Their sign-up is deleted.' + free())); };
    // For made-up sign-ups that came in a row. Only who the question lists: somebody who signs up meanwhile stays.
    const removeRun = async (p, btn) => {
      const run = andLater(all, p), many = n(run.length, 'sign-up'), last = Math.max(...run.map((r) => r.id));
      if (await ask({ title: 'Remove ' + many + ' from ' + e.title + '?', body: [h('p', {}, 'Their names and emails are deleted for good. It cannot be undone, and nobody is emailed.'), names(run), reach(run)], yes: 'Remove for good', no: 'Keep them' })) { await send(btn, 'Removing', 'DELETE', 'inbox/signups?event=' + encodeURIComponent(e.id) + '&from=' + p.id + '&to=' + last, undefined, e.id, ({ removed }) => slab('yellow', 'Removed', (removed ? n(removed, 'sign-up') + (removed === 1 ? ' is' : ' are') + ' deleted.' : 'They were gone already.') + free())); $('.said', box).scrollIntoView({ block: 'nearest' }); }
    };
    // The row is one button. Email and Remove are behind it, so Remove is never beside Move up.
    const person = (p) => { const more = h('div', { class: 'acts behind', hidden: true }, p.email ? h('a', { class: 'more', href: mailTo(p.email), 'aria-label': 'Email ' + p.name }, 'Email') : null, quiet('Remove', (ev) => remove(p, ev.currentTarget), { 'aria-label': 'Remove ' + p.name }), p.email && andLater(all, p).length > 1 ? quiet('Remove this and later sign-ups', (ev) => removeRun(p, ev.currentTarget), { 'aria-label': 'Remove this and later sign-ups, from ' + p.name }) : null);
      const name = h('button', { type: 'button', class: 'info', 'aria-expanded': 'false', onclick: () => { more.hidden = !more.hidden; name.setAttribute('aria-expanded', String(!more.hidden)); } }, h('span', { class: 'who' }, h('span', { class: 'title' }, p.name), p.people > 1 ? h('span', { class: 'sub' }, n(p.people, 'seat')) : null), ' ', h('span', { class: p.email ? '' : 'sub' }, p.email || 'Added here'), same.has(p.email) ? [' ', h('span', { class: 'sub' }, 'Same email more than once')] : null, p.players_note ? [' ', h('span', { class: 'sub' }, p.players_note)] : null);
      return h('li', { class: 'person' }, name,
        p.waitlist ? quiet('Move up', (ev) => up(p, ev.currentTarget), { 'aria-label': 'Move up ' + p.name }) : null, more); };
    const part = (id, head, rows) => (rows.length ? [h('h3', { id }, head + ' ', h('span', { class: 'sub' }, String(seats(rows)))), h('ul', { class: 'lines' }, rows.map(person))] : []);
    const add = h('button', { type: 'button', class: 'btn dark', id: 'add-person', hidden: typing, onclick: () => swap(() => walkin(e)) }, 'Add a person');
    box.replaceChildren(
      h('p', { class: 'facts' }, h('b', {}, sayWhen(e), h('span', { class: 'chips' }, chips(e, word).map(chip))), h('span', {}, [taken(e), e.waiting ? e.waiting + ' waiting' : '', e.fee_cents !== null ? dollars(e.fee_cents) : 'no fee shown'].filter(Boolean).join(', ') + '.')),
      h('div', { class: 'said' }, message ?? []),
      ...(off && all.length ? [h('section', { class: 'tell' }, h('h3', {}, 'Tell them yourself'), reach(all, e.title + ' on ' + sayDay(e.date) + (e.time ? ' at ' + fmtTime(e.time) : '') + ' is cancelled. Our other nights are on the website. Mulligan Games, Warminster'))] : []),
      h('div', { class: 'acts pair-acts' }, e.cancelled ? h('button', { type: 'button', class: 'btn dark', onclick: back }, 'Bring this night back') : e.shut ? link('Change the hours', o.hours, e.date, 'btn dark') : h('button', { type: 'button', class: 'btn on-ink ink-red', onclick: cancel }, 'Cancel this night'), off || e.hidden ? null : add),
      form,
      h('div', { class: 'acts' }, link('Change', o.edit, e.id), quiet(e.hidden ? 'Put back on the website' : 'Take off the website', hide)),
      h('p', { class: 'sub' }, e.hidden ? 'Off the website: players do not see this night at all.' : e.cancelled ? 'Players see this night with the word Cancelled.' : e.shut ? 'It is outside the hours of ' + md(e.date) + ', so players see it as Cancelled. With other hours it comes back by itself.' : says()),
      ...part('waiting', 'Waiting', waiting), ...part('seated', 'Signed up', seated),
      ...(!all.length ? [h('p', { class: 'none-yet' }, takesSeats(e) ? 'Nobody has signed up yet.' : 'No sign-ups here for this night.')] : off ? [] : reach(all)),
      o.weekly?.(e.weekly_id) || '');
    if (typing) form.oninput({ target: f.name }); // the seats may have changed under it
  }

  // ---- add a person who is at the counter or on the phone: seated at once, also over the seats ----
  function walkin(e, kept) {
    $('.said', box).replaceChildren(); form.reset(); f.event_id.value = e.id; f.people.value = '1'; form.hidden = form.inert = false; const button = $('#add-person'); if (button) button.hidden = true;
    useForm(form, { area: 'walkin', path: 'inbox/signups', list: 'inbox/signups?event=' + encodeURIComponent(e.id), row: null, rows: () => people, plus: { email: null }, found: () => again(e.id, () => ''),
      live() { const { seated, seats } = o.night(e.id) ?? e, makes = seated + (Number(f.people.value) || 1); line($('#over'), seats !== null && makes > seats ? 'This makes ' + makes + ' of ' + seats + '. You can still add them.' : ''); },
      done: (p, by, sent) => { form.inert = true; return again(e.id, () => slab('lime', 'Added', p.name + ' has ' + (p.people > 1 ? p.people + ' seats' : 'a seat') + '. ' + taken(o.night(e.id)) + '.' + (sent === 'before' ? ' ' + BEFORE : ''))); } }); // out of reach at once: a second tap would add them twice. It goes with the new list
    if (kept) revive(form, kept); else f.name.focus();
  }
  $('#no-walkin').onclick = () => { if (form.busy || !drop(form)) return; swap(() => { form.hidden = true; $('#add-person').hidden = false; $('#add-person').focus(); }); };

  // kept = a half-typed person from before a reload
  async function open(id, kept) {
    if (!o.night(id) || !(await openPane(pane, 'night-' + id))) return;
    title.textContent = o.night(id).title; box.after(form); form.hidden = true; people = []; box.replaceChildren(); // never the last night's people under this one's name
    await load(box, 'this night', () => everybody(id), ([rows]) => { people = rows; draw(id); if (kept) walkin(o.night(id), kept); });
  }
  return { open };
}
