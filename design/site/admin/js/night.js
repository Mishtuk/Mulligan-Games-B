// One night, open: who signed up, cancel, hide, move up, remove. Used by Today and Events.
import { fmtTime } from '/public/js/hours.js';
import { seatWord, takesSeats } from '/design/site/js/nights.js';
import { $, act, api, ask, chip, copyBtn, h, openPane, problem, quiet, slab, tell } from './ui.js';
import { chips, dollars, n, sayWhen, taken } from './words.js';

const emails = (rows) => rows.map((p) => p.email);
export const signedUp = (rows) => { const wait = rows.filter((p) => p.waitlist).length, seated = rows.length - wait; return n(seated, 'person', 'people') + ' signed up' + (wait ? ' and ' + wait + ' waiting' : ''); };
export const names = (rows) => h('p', { class: 'names' }, rows.map((p) => p.name).join(', '));
export const nightRow = (e, open, on, line) => h('li', {},
  h('button', { type: 'button', class: 'strip', id: 'night-' + e.id, onclick: () => open(e.id) },
    h('b', { class: e.time ? 'at' : 'at none' }, e.time ? fmtTime(e.time) : 'No time yet'), h('span', { class: 'info' }, h('span', { class: 'title' }, e.title), ' ', h('span', { class: 'sub' }, (on ? 'On now. ' : '') + taken(e))), h('span', { class: 'chips' }, chips(e).map(chip))), line);

// o: { night(id), people(id), refresh(), edit: href or function, weekly(id) }
export function nightPane(pane, o) {
  const box = $('.body', pane), title = $('h2', pane);
  async function send(btn, word, method, path, body, id, message) {
    const res = await act(btn, word, () => api(method, path, body));
    if (!res) return;
    if (res.ok) { await o.refresh(); draw(id, message()); tell($('.said', box)?.textContent ?? ''); } else { $('.said', box).replaceChildren(problem(res, () => send(btn, word, method, path, body, id, message))); $('.said', box).scrollIntoView({ block: 'nearest' }); }
  }
  const set = (e, btn, word, body, message) => send(btn, word, 'PATCH', 'events/' + e.id, body, e.id, message);
  const undo = (e, body, head) => quiet('Undo', (ev) => set(e, ev.currentTarget, 'Undoing', body, () => slab('lime', head, 'The website is back to how it was.')));

  function draw(id, message) {
    const e = o.night(id), all = o.people(id), seated = all.filter((p) => !p.waitlist), waiting = all.filter((p) => p.waitlist), missing = e.seated + e.waiting - all.length;
    title.textContent = e.title;
    const cancel = async (ev) => {
      const btn = ev.currentTarget;
      if (all.length && !(await ask({ title: 'Cancel ' + e.title + '?', body: [h('p', {}, h('b', {}, signedUp(all) + '.'), ' The website will show Cancelled. Nobody is emailed, so write to them yourself.'), names(all), copyBtn(emails(all))], yes: 'Cancel this night' }))) return;
      set(e, btn, 'Cancelling', { cancelled: 1 }, () => slab('yellow', 'Cancelled', h('span', {}, 'The website shows Cancelled. ' + (all.length ? 'Nobody was emailed. ' : '')), all.length ? copyBtn(emails(all)) : undo(e, { cancelled: 0 }, 'Back on')));
    };
    const back = (ev) => set(e, ev.currentTarget, 'Saving', { cancelled: 0 }, () => slab('lime', 'Back on', h('span', {}, 'The website shows this night again. ' + (all.length ? 'Nobody was emailed. ' : '')), undo(e, { cancelled: 1 }, 'Cancelled')));
    const hide = async (ev) => {
      const btn = ev.currentTarget;
      if (!e.hidden && all.length && !(await ask({ title: 'Hide ' + e.title + '?', body: [h('p', {}, h('b', {}, signedUp(all) + '.'), ' A hidden night disappears from the website, so they will not see that it is off. To tell them, cancel it instead.'), names(all), copyBtn(emails(all))], yes: 'Hide this night' }))) return;
      set(e, btn, 'Saving', { hidden: Number(!e.hidden) }, () => (e.hidden ? slab('lime', 'Shown', h('span', {}, 'It is on the website again. '), undo(e, { hidden: 1 }, 'Hidden')) : slab('yellow', 'Hidden', h('span', {}, 'It is off the website. '), all.length ? null : undo(e, { hidden: 0 }, 'Shown'))));
    };
    const person = (p) => h('li', { class: 'person' }, h('span', { class: 'info' }, h('b', {}, p.name), h('a', { href: 'mailto:' + p.email }, p.email), p.players_note ? h('span', { class: 'sub' }, p.players_note) : null), h('span', { class: 'pair' },
      p.waitlist ? quiet('Move up', async (ev) => { const btn = ev.currentTarget, over = e.seats !== null && e.seated >= e.seats;
        if (await ask({ title: 'Move ' + p.name + ' up?', ink: 'blue', body: [h('p', {}, (over ? 'All ' + n(e.seats, 'seat') + ' are taken, so this makes ' + (e.seated + 1) + '. ' : '') + 'They get a seat. It cannot be undone, and nobody is emailed.')], yes: 'Move up', no: 'Leave them waiting' })) send(btn, 'Moving', 'PATCH', 'inbox/signups/' + p.id, { waitlist: 0 }, e.id, () => slab('lime', 'Moved up', h('span', {}, p.name + ' has a seat. Nobody was emailed. '), copyBtn([p.email]))); }, { 'aria-label': 'Move up ' + p.name }) : null,
      quiet('Remove', async (ev) => { const btn = ev.currentTarget;
        if (await ask({ title: 'Remove ' + p.name + '?', body: [h('p', {}, 'Their name and email are deleted for good. It cannot be undone, and they are not emailed.')], yes: 'Remove for good' })) send(btn, 'Removing', 'DELETE', 'inbox/signups/' + p.id, undefined, e.id, () => { const now = o.night(e.id); return slab('yellow', 'Removed', 'Their sign-up is deleted.' + (now.waiting && now.seated < now.seats ? ' A seat is free: move somebody up from the waitlist below.' : '')); }); }, { 'aria-label': 'Remove ' + p.name })));
    const part = (head, rows) => (rows.length ? [h('h3', {}, head + ' ', h('span', { class: 'sub' }, String(rows.length))), h('ul', { class: 'lines' }, rows.map(person))] : []);
    const w = e.weekly_id && o.weekly?.(e.weekly_id);
    box.replaceChildren(
      h('p', { class: 'facts' }, h('b', {}, sayWhen(e), h('span', { class: 'chips' }, chips(e).map(chip))), h('span', {}, [taken(e), e.waiting ? e.waiting + ' waiting' : '', e.fee_cents !== null ? dollars(e.fee_cents) : 'no fee shown'].filter(Boolean).join(', ') + '.')),
      h('div', { class: 'said' }, message ?? []),
      h('div', { class: 'acts' }, e.cancelled ? h('button', { type: 'button', class: 'btn dark', onclick: back }, 'Put it back on') : h('button', { type: 'button', class: 'btn on-ink ink-red', onclick: cancel }, 'Cancel this night'),
        typeof o.edit === 'string' ? h('a', { class: 'more', href: o.edit + encodeURIComponent(e.id) }, 'Change') : quiet('Change', () => o.edit(e.id)), quiet(e.hidden ? 'Show' : 'Hide', hide)),
      e.hidden ? h('p', { class: 'sub' }, 'Hidden: players do not see this night at all.') : e.cancelled ? h('p', { class: 'sub' }, 'Players see this night with the word Cancelled.') : h('p', { class: 'sub' }, 'The website says "' + seatWord({ ...e, seats_left: e.seats === null ? null : Math.max(0, e.seats - e.seated) }) + '".'),
      ...part('Signed up', seated), ...part('Waiting', waiting),
      all.length ? h('p', {}, copyBtn(emails(all))) : h('p', { class: 'none-yet' }, takesSeats(e) ? 'Nobody has signed up yet.' : 'No sign-ups here for this night.'),
      missing > 0 ? h('p', { class: 'sub' }, n(missing, 'older sign-up') + ' not in this list. It holds the newest 200.') : '',
      ...(w ? [w] : []));
  }
  return { draw, open: async (id) => { if (await openPane(pane, 'night-' + id)) draw(id); } };
}
