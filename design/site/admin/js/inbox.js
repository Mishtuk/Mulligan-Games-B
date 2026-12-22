// Inbox: what players sent. Everything is open in the list, so an answer is one tap: copy the email, or mark it done.
import { fmtTime } from '/public/js/hours.js';
import { $, $$, act, all, api, ask, asked, chip, copyBtn, counts, did, h, isWide, load, now, problem, quiet, tell } from './ui.js';
import { COND, GAME, ago, at, shortDay } from './words.js';

const KIND = { requests: ['Want list or hold', 'blue', 'want list'], buylists: ['Sell list', 'lime', 'sell list'], contacts: ['Message', 'orange', 'message'] };
let rows = [], signups = [], show = 'all', last = null; // last: the row just moved ({ r, from, text, undo }) or not saved ({ r, res, again })
const key = (r) => r.kind + r.id;

function body(r) {
  if (r.kind === 'contacts') return h('p', { class: 'says' }, r.message);
  if (r.kind === 'requests') return [h('p', { class: 'sub' }, 'For ' + (GAME[r.game] ?? r.game)), h('ul', { class: 'wants' }, r.cards.split('\n').filter(Boolean).map((c) => h('li', {}, c)))];
  const cards = r.cards.map((c, i) => h('tr', { hidden: i > 4 }, h('td', {}, c.item_name, c.item_set ? h('span', { class: 'sub' }, c.item_set) : ''), h('td', {}, COND[c.item_cond] ?? c.item_cond), h('td', {}, String(c.qty))));
  return [h('p', { class: 'says' }, h('b', {}, r.payout === 'cash' ? 'Wants cash. ' : 'Wants store credit. '), r.note), h('table', { class: 'sells' }, h('thead', {}, h('tr', {}, ['Card', 'Condition', 'Qty'].map((t) => h('th', { scope: 'col' }, t)))), h('tbody', {}, cards)),
    cards.length > 5 ? quiet('Show all ' + cards.length + ' cards', (e) => { for (const tr of cards) tr.hidden = false; e.currentTarget.remove(); }) : null];
}
const entry = (from) => (r) => {
  if (last?.r === r && last.from === from) return h('li', { class: 'moved' }, did(last.text, last.undo));
  const [word, ink, one] = KIND[r.kind];
  return h('li', { class: 'entry', id: key(r) }, h('p', { class: 'head' }, chip([word, r.done ? '' : ink]), h('span', { class: 'sub' }, ago(r.created, now()))), h('h3', { tabIndex: -1 }, r.name), h('a', { class: 'mail', href: 'mailto:' + r.email }, r.email), body(r),
    h('div', { class: 'acts' }, h('button', { type: 'button', class: r.done ? 'more' : 'btn dark', 'aria-label': (r.done ? 'Mark not done: ' : 'Mark done: ') + r.name, onclick: (e) => mark(r, !r.done, e.currentTarget) }, r.done ? 'Mark not done' : 'Mark done'), copyBtn([r.email]), quiet('Delete', (e) => remove(r, one, e.currentTarget), { 'aria-label': 'Delete ' + r.name })),
    last?.r === r && last.res ? problem(last.res, last.again) : null);
};
async function mark(r, done, btn, back) {
  const from = r.done ? 'done' : 'new', res = await act(btn, 'Saving', () => api('PATCH', 'inbox/' + r.kind + '/' + r.id, { done: Number(done) }));
  if (!res.ok) { last = { r, res, again: (e) => mark(r, done, e.currentTarget, back) }; return draw(); }
  r.done = Number(done); last = back ? null : { r, from, text: r.name + (done ? ' is done.' : ' is back in New.'), undo: (e) => mark(r, !done, e.currentTarget, true) };
  draw(); counts(); tell(r.name + (done ? ' marked done.' : ' marked not done.')); (back ? $('#' + key(r) + ' h3') : $('.moved button'))?.focus({ preventScroll: true });
}
async function remove(r, one, btn) {
  if (!(await ask({ title: 'Delete this ' + one + '?', body: [h('p', {}, h('b', {}, r.name + '.'), ' It is gone for good, with the name and email. It cannot be undone. The log keeps its number only.')], yes: 'Delete for good' }))) return;
  const res = await act(btn, 'Deleting', () => api('DELETE', 'inbox/' + r.kind + '/' + r.id));
  if (!res.ok) { last = { r, res, again: () => remove(r, one, btn) }; return draw(); }
  last = { r, from: r.done ? 'done' : 'new', text: 'Deleted for good.' }; r.gone = true; draw(); counts(); tell('Deleted for good.');
}
function draw() {
  rows = rows.filter((r) => !r.gone || last?.r === r);
  for (const b of $$('.filter button')) { const k = b.dataset.show, c = rows.filter((r) => !r.done && !r.gone && (k === 'all' || r.kind === k)).length; b.setAttribute('aria-pressed', String(k === show)); $('span', b).textContent = c ? ' ' + c : ''; }
  const people = show === 'signups', mine = rows.filter((r) => show === 'all' || r.kind === show), here = (from) => mine.filter((r) => (!r.gone && (r.done ? 'done' : 'new') === from) || (last?.r === r && last.from === from));
  $('#done').hidden = $('#new').hidden = people; $('#signups').hidden = !people; $('.desk').classList.toggle('one', people); if (people) return drawSignups();
  const fresh = here('new').sort((a, b) => at(a.created) - at(b.created)), old = here('done').sort((a, b) => at(b.created) - at(a.created));
  $('#new').replaceChildren(h('h2', {}, 'New'), fresh.length ? h('ul', { class: 'lines' }, fresh.map(entry('new'))) : h('p', { class: 'wait' }, 'All answered. Nothing is waiting.'));
  $('#done summary .sub').textContent = old.length ? String(mine.filter((r) => r.done && !r.gone).length) : 'none yet'; $('#done .lines').replaceChildren(...old.map(entry('done')));
}
function drawSignups() {
  const when = (e) => e.date + (e.time ?? '~'), nights = [...new Set(signups.map((s) => s.event_id))].map((id) => signups.filter((s) => s.event_id === id)).sort(([a], [b]) => (when(a) < when(b) ? -1 : 1));
  $('#signups').replaceChildren(...(nights.length ? nights.map((rs, i) => { const [e] = rs, wait = rs.filter((r) => r.waitlist).length;
    return h('details', { open: !i }, h('summary', {}, h('h2', {}, e.title), h('span', { class: 'sub' }, shortDay(e.date) + (e.time ? ', ' + fmtTime(e.time) : '') + '. ' + (rs.length - wait) + ' signed up' + (wait ? ', ' + wait + ' waiting' : ''))),
      h('div', { class: 'acts' }, h('a', { class: 'more', href: '/admin/events/?night=' + encodeURIComponent(e.event_id) }, 'Open this night'), copyBtn(rs.map((r) => r.email))),
      h('ul', { class: 'lines' }, rs.map((r) => h('li', { class: 'person' }, h('span', { class: 'info' }, h('b', {}, r.name), h('a', { href: 'mailto:' + r.email }, r.email), h('span', { class: 'sub' }, [r.players_note, ago(r.created, now())].filter(Boolean).join('. '))), r.waitlist ? chip(['Waiting', 'blue']) : null)))); }) : [h('p', { class: 'wait' }, 'Nobody has signed up yet.')]));
}
for (const b of $$('.filter button')) b.onclick = () => { show = b.dataset.show; last = null; draw(); };
const q = asked('show'); if (KIND[q.show] || q.show === 'signups') show = q.show;
$('#done').open = isWide(); counts();
load($('#new'), 'the inbox', () => all('inbox/requests', 'inbox/buylists', 'inbox/contacts', 'inbox/signups'), ([a, b, c, s]) => {
  rows = Object.entries({ requests: a, buylists: b, contacts: c }).flatMap(([kind, d]) => d.rows.map((r) => ({ ...r, kind }))); signups = s.rows; $('.filter').hidden = false; draw();
});
