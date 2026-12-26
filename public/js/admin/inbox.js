// Inbox: what players sent. Everything is open in the list, so an answer is one tap: put a card aside, copy the email, or mark it done.
import { fmtTime } from '../hours.js';
import { $, $$, act, all, api, ask, asked, chip, copyBtn, counts, did, h, isWide, load, news, now, problem, quiet, swap, tell, today } from './ui.js';
import { say } from './late.js';
import { again, itemOf, nameIn, step, stockOf } from './take.js';
import { AREA, GAME, ago, at, mailTo, n, plus, sayDay, shortDay } from './words.js';

const KIND = { requests: ['Want list or hold', 'blue', 'want list'], buylists: ['Sell list', 'lime', 'sell list'], contacts: ['Message', 'orange', 'message'] }, T = today();
// last: the row just moved ({ r, from, text, undo, email }) or not saved ({ r, res, again }). dating: the want list whose date is being chosen ({ r, date, wrong })
let rows = [], gaps = [], signups = [], show = 'all', last = null, dating = null;
const key = (r) => r.kind + r.id, place = (r) => (r.done ? 'done' : r.until ? 'aside' : 'new');

// ---- beside each line of a want list, whether it is in Shop items. Once it is put aside, "Take one off" where the line is exactly one item on the website; beside any other we have, where to look for it. listed: we have the list of items ----
// Made once for each line, so what is being saved there outlives a redraw. One change at a time, each from the number the last one left.
let items = [], listed = false, turn = Promise.resolve(); const spots = new Map();
function spot(r, i, line) {
  const k = key(r) + ' ' + i; if (spots.has(k)) { spots.get(k).paint(); return spots.get(k).box; }
  const box = h('div', { class: 'take' }), show = (...what) => box.replaceChildren(...what); let still = false, first = ''; // still: taken off, saving or not saved, so nobody else's change is painted over it
  function paint() {
    if (still) return; const it = r.until && itemOf(line, items), has = stockOf(line, items), name = !it && listed && (has?.name ?? nameIn(line)), maybe = has?.qty === null && ': ' + has.name, gone = r.until && has?.qty === 0, look = r.until && has && !maybe && !gone; // maybe another card: its name stays in sight
    const text = first + (it ? 'The website says ' + it.qty + ' here.' : name && look ? 'The website may still list this. ' : gone ? (has.left ? 'No longer' : 'Sold out') + ' on the website. ' : ''), say = look ? 'Find it in Shop items' : !has ? 'Not in Shop items' : maybe ? 'Maybe in Shop items' : 'In Shop items: ' + has.qty;
    show(...(text ? [h('span', {}, text)] : []), ...(name ? [h('a', { class: 'more', href: '/admin/shop/#' + new URLSearchParams({ find: name }), 'aria-label': say + (maybe || ', ' + name) }, say + (look ? '' : maybe || ''))] : []), ...(it ? [quiet('Take one off', (e) => move(it, -1, e.currentTarget), { 'aria-label': 'Take one off: ' + it.name })] : []));
  }
  async function move(it, by, btn, note) {
    if (btn.getAttribute('aria-disabled')) return; still = true;
    await act(btn, by < 0 ? 'Taking off' : 'Saving', async () => { const res = await (turn = turn.then(async () => { const got = await (note ? again(note, items, api) : step(items.find((x) => x.id === it.id) ?? it, by, line, api)); items = got.rows ?? items; return got; })); // busy until it is drawn: a second tap before that would take off one more
    await news(() => {
    if (res.bad) return show(problem(res.bad, (e) => move(it, by, e.currentTarget, res.note)));
    const { row, unsure } = res; still = !!unsure || (!!row && by < 0); first = row ? 'Put back. ' : 'Nothing was changed. ';
    if (unsure) show(h('span', {}, 'One change may not have saved: ' + say(unsure) + '. '), h('a', { class: 'more', href: '/admin/shop/?item=' + encodeURIComponent(it.id) }, 'Check it.'));
    else if (still) show(did('Taken off. ' + (row.qty ? row.qty + ' left on the website.' : row.kind === 'single' ? 'That was the last one, so it left the website.' : 'The website says Sold out.'), (e) => move(it, 1, e.currentTarget)));
    for (const s of spots.values()) s.paint(); tell($('span', box).textContent); ($('button, a', box) ?? $('#' + key(r) + ' h3'))?.focus({ preventScroll: true }); }); });
  }
  spots.set(k, { box, paint }); paint(); return box;
}
// Cards as they were typed, one per line.
function lines(text, more) {
  const all = text.split('\n').filter(Boolean).map((c, i) => h('li', { hidden: i > 5 }, c, more && more(i, c)));
  return [h('ul', { class: 'wants' }, all), all.length > 6 ? quiet('Show all ' + all.length + ' lines', ({ currentTarget: b }) => swap(() => { for (const li of all) li.hidden = false; b.remove(); })) : null];
}
function body(r) {
  if (r.kind === 'contacts') return h('p', { class: 'says' }, r.message);
  if (r.kind === 'requests') return [h('p', { class: 'sub' }, 'For ' + (GAME[r.game] ?? r.game)), lines(r.cards, !r.done && ((i, c) => spot(r, i, c))), r.until && !r.done ? h('p', { class: 'until' }, h('b', {}, 'Put aside until ' + sayDay(r.until) + '. '), r.until < T ? chip(['Date passed', 'yellow']) : null) : null];
  return [h('p', { class: 'says' }, h('b', {}, r.payout === 'cash' ? 'Wants cash. ' : 'Wants store credit. '), r.note), lines(r.cards)];
}
// The one button is the next step: put aside, then done. Everything else is a link.
function acts(r, one) {
  if (dating?.r === r) return dateForm(r);
  const hold = r.kind === 'requests' && !r.done, first = !hold || r.until, again = r.done ? 'Mark not done' : 'Mark done';
  return h('div', { class: 'acts' }, hold && !r.until ? h('button', { type: 'button', class: 'btn dark', id: 'aside-' + r.id, 'aria-label': 'Put aside until a date: ' + r.name, onclick: () => pickDate({ r, date: plus(T, 7) }) }, 'Put aside until...') : null,
    h('button', { type: 'button', class: r.done || !first ? 'more' : 'btn dark', 'aria-label': again + ': ' + r.name, onclick: (e) => change(r, { done: Number(!r.done) }, e.currentTarget, r.name + (r.done ? ' is back.' : ' is done.')) }, again),
    hold && r.until ? quiet('Change the date', () => pickDate({ r, date: r.until })) : null, copyBtn([r.email]), quiet('Delete', (e) => remove(r, one, e.currentTarget), { 'aria-label': 'Delete ' + r.name }));
}
// The whole form comes into view, also the button that finishes it.
function pickDate(next) { dating = next; last = null; swap(() => { draw(); const input = $('#until'); input.focus({ preventScroll: true }); input.form.scrollIntoView({ block: 'nearest' }); }); }
function dateForm(r) {
  const input = h('input', { type: 'date', id: 'until', value: dating.date, 'aria-describedby': 'until-s', ...(dating.wrong && { 'aria-invalid': 'true' }), oninput: () => { dating.date = input.value; } }), stop = () => { dating = null; swap(() => { draw(); $('#' + key(r) + ' h3').focus({ preventScroll: true }); }); };
  return h('form', { class: 'dating', noValidate: true, onkeydown: (e) => { if (e.key === 'Escape') stop(); }, onsubmit: (e) => {
    e.preventDefault(); const date = input.value, wrong = date ? date < T && 'Pick today or later' : !r.until && 'Pick a date';
    if (wrong) return pickDate({ r, date, wrong });
    change(r, { until: date }, $('button', e.currentTarget), date ? 'Put aside until ' + shortDay(date) + '. Nobody is emailed. Copy the email to tell them.' : r.name + ' is back in New.', false, date ? r.email : '');
  } }, h('div', { class: dating.wrong ? 'field bad' : 'field' }, h('label', { htmlFor: 'until' }, 'Put aside until'), input, h('small', { id: 'until-s' }, dating.wrong || (r.until ? 'Empty: back to New.' : ''))),
  h('div', { class: 'acts' }, h('button', { type: 'submit', class: 'btn dark' }, 'Put aside'), quiet('Never mind', stop)));
}
const entry = (from) => (r) => {
  if (last?.r === r && last.from === from) return h('li', { class: 'moved' }, did(last.text, last.undo), last.email ? h('div', { class: 'acts' }, copyBtn([last.email])) : null);
  const [word, ink, one] = KIND[r.kind];
  return h('li', { class: 'entry', id: key(r) }, h('p', { class: 'head' }, chip([word, r.done ? '' : ink]), h('span', { class: 'sub' }, ago(r.created, now()))), h('h3', { tabIndex: -1 }, r.name), h('a', { class: 'mail', href: mailTo(r.email) }, r.email), body(r), acts(r, one),
    last?.r === r && last.res ? problem(last.res, last.again) : null);
};
// One change to one row: { done } or { until }. back = this is the Undo.
async function change(r, body, btn, text, back, email) {
  const from = place(r), was = Object.fromEntries(Object.keys(body).map((k) => [k, r[k] ?? '']));
  await act(btn, 'Saving', async () => { // busy until the list is drawn again: a second tap before that would turn it back
  const res = await api('PATCH', 'inbox/' + r.kind + '/' + r.id, body);
  if (!res.ok) { last = { r, res, again: (e) => change(r, body, e.currentTarget, text, back, email) }; return news(draw); }
  Object.assign(r, res.data.row); dating = null; last = back ? null : { r, from, text, email, undo: (e) => change(r, was, e.currentTarget, 'Put back.', true) };
  await news(draw); counts(); tell(text); const at = back ? $('#' + key(r) + ' h3') : $('.moved button'); at?.focus({ preventScroll: true }); at?.scrollIntoView({ block: 'nearest' }); // the row above got shorter, and what is next stands in it
  });
}
async function remove(r, one, btn) {
  if (!(await ask({ title: 'Delete this ' + one + '?', body: [h('p', {}, h('b', {}, r.name + '.'), ' It is gone for good, with the name and email. It cannot be undone. The log keeps its number only.')], yes: 'Delete for good' }))) return;
  const res = await act(btn, 'Deleting', () => api('DELETE', 'inbox/' + r.kind + '/' + r.id));
  if (!res) return;
  if (!res.ok && res.status !== 404) { last = { r, res, again: () => remove(r, one, btn) }; return news(draw); }
  last = { r, from: place(r), text: 'Deleted for good.' }; r.gone = true; await news(draw); counts(); tell('Deleted for good.');
}
// gaps: kinds with more open rows than the list holds ({ kind, left, id: the last of the oldest ones }). A line stands where they are left out.
function withGaps(fresh) {
  const cards = fresh.map(entry('new')), out = [...cards];
  for (const { kind, left, id } of gaps) { if (show !== 'all' && show !== kind) continue; const next = fresh.find((r) => r.kind === kind && r.id > id), line = h('li', { class: 'entry' }, h('b', {}, AREA[kind] + ': '), left + ' more not shown here. Finish some of these, then reload the page.'); out.splice(next ? out.indexOf(cards[fresh.indexOf(next)]) : out.length, 0, line); }
  return out;
}
function draw() {
  rows = rows.filter((r) => !r.gone || last?.r === r);
  for (const b of $$('.filter button')) { const k = b.dataset.show, c = rows.filter((r) => (place(r) === 'new' || (place(r) === 'aside' && r.until < T)) && !r.gone && (k === 'all' || r.kind === k)).length; b.setAttribute('aria-pressed', String(k === show)); $('span', b).textContent = c ? ' ' + c : ''; }
  const people = show === 'signups', mine = rows.filter((r) => show === 'all' || r.kind === show), here = (at) => mine.filter((r) => (!r.gone && place(r) === at) || (last?.r === r && last.from === at));
  $('#done').hidden = $('#new').hidden = people; $('#signups').hidden = !people; $('.desk').classList.toggle('one', people); if (people) { $('#aside').hidden = true; return drawSignups(); }
  const fresh = here('new').sort((a, b) => at(a.created) - at(b.created)), aside = here('aside').sort((a, b) => ((a.until ?? '') < (b.until ?? '') ? -1 : 1)), old = here('done').sort((a, b) => at(b.created) - at(a.created));
  const list = withGaps(fresh);
  $('#new').replaceChildren(h('h2', {}, 'New'), list.length ? h('ul', { class: 'lines' }, list) : h('p', { class: 'wait' }, 'Nothing is waiting.'));
  const kept = mine.filter((r) => place(r) === 'aside' && !r.gone), past = kept.filter((r) => r.until < T).length; $('#aside').hidden = !aside.length;
  $('#aside summary .sub').textContent = kept.length + (past ? ' (' + past + ' past the date)' : ''); $('#aside .lines').replaceChildren(...aside.map(entry('aside')));
  $('#done summary .sub').textContent = old.length ? String(mine.filter((r) => r.done && !r.gone).length) : 'none yet'; $('#done .lines').replaceChildren(...old.map(entry('done')));
}
function drawSignups() {
  const when = (e) => e.date + (e.time ?? '~'), nights = [...new Set(signups.map((s) => s.event_id))].map((id) => signups.filter((s) => s.event_id === id)).sort(([a], [b]) => (when(a) < when(b) ? -1 : 1));
  $('#signups').replaceChildren(...(nights.length ? nights.map((rs, i) => { const [e] = rs, seats = (some) => some.reduce((sum, r) => sum + r.people, 0), wait = seats(rs.filter((r) => r.waitlist)), some = e.seated > seats(rs) - wait; // this list stops at the newest 200; the night itself has everybody
    return h('details', { open: !i }, h('summary', {}, h('h2', {}, e.title), h('span', { class: 'sub' }, shortDay(e.date) + (e.time ? ', ' + fmtTime(e.time) : '') + '. ' + n(e.seated, 'seat') + ' taken' + (wait ? ', ' + wait + ' waiting' : ''))),
      h('div', { class: 'acts' }, h('a', { class: 'more', href: '/admin/events/?night=' + encodeURIComponent(e.event_id) }, 'Open this night'), some ? h('span', { class: 'sub bcc' }, 'Not everybody is in this list. Open the night for all of them.') : copyBtn(rs.map((r) => r.email))),
      h('ul', { class: 'lines' }, rs.map((r) => h('li', { class: 'person' }, h('span', { class: 'info' }, h('b', {}, r.name), r.email ? h('a', { href: mailTo(r.email) }, r.email) : h('span', { class: 'sub' }, 'Added here'), h('span', { class: 'sub' }, [r.people > 1 && n(r.people, 'seat'), r.players_note, ago(r.created, now())].filter(Boolean).join('. '))), r.waitlist ? chip(['Waiting', 'blue']) : null)))); }) : [h('p', { class: 'wait' }, 'Nobody has signed up yet.')]));
}
for (const b of $$('.filter button')) b.onclick = () => { show = b.dataset.show; last = dating = null; swap(draw); };
const q = asked('show'); if (KIND[q.show] || q.show === 'signups') show = q.show;
$('#done').open = isWide(); counts();
// Without the list of items the inbox is whole, only nothing can be taken off here.
load($('#new'), 'the inbox', async () => { const [res, stock] = await Promise.all([all('inbox/requests', 'inbox/buylists', 'inbox/contacts', 'inbox/signups'), api('GET', 'items')]); if (stock.ok) { items = stock.data.rows; listed = true; } return res; }, ([a, b, c, s]) => {
  rows = Object.entries({ requests: a, buylists: b, contacts: c }).flatMap(([kind, d]) => d.rows.map((r) => ({ ...r, kind }))); gaps = Object.entries({ requests: a, buylists: b, contacts: c }).filter(([, d]) => d.left).map(([kind, d]) => ({ kind, left: d.left, id: d.rows[249].id })); signups = s.rows; $('.filter').hidden = false; draw();
});
