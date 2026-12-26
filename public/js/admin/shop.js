// Shop items: find, change price and quantity in the row, and add one after another without leaving the keyboard.
import { RULES, check } from '../rules.js';
import * as late from './late.js';
import { $, BEFORE, MONEY_HELP, act, api, asked, chip, closePane, counts, draft, fill, h, isWide, keep, land, line as warn, load, mark, news, openPane, problem, quiet, revive, settled, swap, tell, useForm } from './ui.js';
import { COND, GAME, dollars, itemCents, n } from './words.js';

let items = [], fresh = [], limit = 60, row = null, added = 0;
const form = $('#form form'), f = form.elements, KINDS = { single: 'single', sealed: 'sealed product', other: 'other item' };
const facts = (r) => [GAME[r.game], r.kind === 'sealed' && 'sealed', r.set_name, r.cond && COND[r.cond], r.foil && 'foil'].filter(Boolean).join(', '), price = (c) => (c ? dollars(c) : 'ask at the counter');
// Changes made here that are not saved yet: { note, sent, back: the answer came }. One waits for the next tap on - or +, or behind another save. Leaving the page sends those; the note (late.js) stays, for the next page to look at.
const open = new Map(), max = { price_cents: RULES.items.price_cents.max, qty: RULES.items.qty.max };
const send = (o) => { o.sent = true; return api('PATCH', 'items/' + o.note.id, { [o.note.field]: o.note.value }); };
addEventListener('pagehide', () => { document.activeElement?.blur?.(); for (const o of open.values()) if (!o.sent) send(o); });
const drawn = new Map(); // item id: { li, paint }. A row is made once, so what is typed or being saved in it outlives a search
addEventListener('item', ({ detail }) => { const r = items.find((x) => x.id === detail.id); if (r) { Object.assign(r, detail); drawn.get(r.id)?.paint(); } });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // came back with the Back button: show what was saved
const refused = (r, back) => (r.status === 401 || r.status === 403 ? quiet('Reload', () => location.reload()) : quiet('Try again', back));

// ---- one row. It stays on the page while it saves, so typing in it is never lost ----
function line(r) {
  const name = quiet('', () => edit(r), { class: 'title', id: 'item-' + r.id }), sub = h('span', { class: 'sub' }), tags = h('span', { class: 'chips' }), said = h('p', { class: 'did', role: 'status' });
  const cost = h('input', { type: 'text', inputMode: 'decimal', class: 'price', placeholder: 'Ask', autocomplete: 'off' }), qty = h('input', { type: 'text', inputMode: 'numeric', class: 'count', autocomplete: 'off' });
  const less = h('button', { type: 'button', onclick: () => step(-1) }, '−'), more = h('button', { type: 'button', onclick: () => step(1) }, '+'), gone = quiet('', () => { if (!r.qty) return qty.focus(); qty.value = 0; save('qty', 0); });
  function paint() {
    name.textContent = r.name; sub.textContent = facts(r) + (r.price_cents || !r.qty || r.hidden ? '' : '. The website says: ask at the counter'); tags.replaceChildren(...[!r.qty && chip(['Sold out', 'yellow']), r.hidden && chip(['Off the website', 'night'])].filter(Boolean)); gone.textContent = r.qty ? 'Mark sold out' : 'Back in stock';
    for (const [el, text] of [[cost, 'Price of '], [qty, 'Quantity of '], [less, 'One less of '], [more, 'One more of '], [gone, gone.textContent + ': ']]) el.setAttribute('aria-label', text + r.name);
    const set = (el, k, text) => { const o = open.get(r.id + k), v = o ? o.note.value : r[k]; if (document.activeElement !== el) el.value = text(v); }; // a change on its way is not painted over
    set(cost, 'price_cents', (v) => (v ? dollars(v) : '')); set(qty, 'qty', String);
  }
  let timer, turn = Promise.resolve();
  const wait = (field, value) => { const note = { id: r.id, name: r.name, field, old: r[field], value, at: Date.now() }; open.set(r.id + field, { note, sent: false }); late.put(note); return note; };
  const answered = (note) => { late.drop(note); if (open.get(r.id + note.field)?.note === note) open.delete(r.id + note.field); };
  const wrong = (el, text) => { el.setAttribute('aria-invalid', 'true'); said.classList.add('bad'); said.replaceChildren(text); };
  const bad = (...what) => { said.classList.add('bad'); said.replaceChildren(...what); };
  function saved(was, k, back) {
    paint(); said.classList.remove('bad'); said.replaceChildren(h('span', {}, back ? 'Put back.' : k === 'price_cents' ? 'Saved: ' + price(r.price_cents) + ', was ' + price(was) + '.' : r.qty ? 'Saved: ' + r.qty + ', was ' + was + '.' : r.kind === 'single' ? 'Sold out. It is off the website.' : 'The website says Sold out.'), back ? '' : quiet('Undo', () => save(k, was, true)));
  }
  function save(k, value, back) { // one save at a time, in order
    clearTimeout(timer); const on = open.get(r.id + k); if (on?.sent && !on.back && on.note.value === value) return; /* pressed twice: that one is on its way, and its Undo comes with the answer */ for (const el of [cost, qty]) el.removeAttribute('aria-invalid'); said.classList.remove('bad'); said.replaceChildren('Saving'); const note = wait(k, value);
    turn = turn.then(async () => {
      const was = r[k], o = open.get(r.id + k); if (o?.note !== note || o.sent) return; // a newer one is on its way, or leaving has sent it
      if (was === value) { answered(note); said.replaceChildren(); return paint(); }
      note.old = was; late.put(note); const res = await send(o); o.back = true;
      if (res.ok) { answered(note); Object.assign(r, res.data.row); const next = open.get(r.id + k); if (next) late.put(Object.assign(next.note, { old: r[k] })); return saved(was, k, back); }
      if (res.status === 422 || res.status === 404) late.drop(note); // refused for good, and the row says why
      bad(h('span', {}, 'Not saved. ' + (res.data.fields?.[k] ?? res.data.error) + ' '), refused(res, () => again(note, was, back)));
    });
  }
  // The answer may be what was lost, not the change: look first, and never over what somebody else has set since.
  function again(note, was, back) {
    if (late.get(note.id, note.field)?.at !== note.at) return save(note.field, note.value, back);
    said.classList.remove('bad'); said.replaceChildren('Saving');
    turn = turn.then(async () => {
      const { done, ask, bad: res } = await late.settle(note, api);
      if (res) return bad(h('span', {}, 'Not saved. ' + res.data.error + ' '), refused(res, () => again(note, was, back)));
      answered(note); Object.assign(r, done ?? ask); if (done) return saved(was, note.field, back);
      paint(); bad('One change may not have saved: ' + late.say(note) + '.');
    });
  }
  const count = () => { const { errors, v } = check('items', { ...r, qty: qty.value }); if (!errors.qty) return save('qty', v.qty); clearTimeout(timer); const o = open.get(r.id + 'qty'); if (o && !o.sent) answered(o.note); wrong(qty, errors.qty); };
  const step = (by) => { qty.value = Math.min(max.qty, Math.max(0, (/^\d+$/.test(qty.value) ? Number(qty.value) : r.qty) + by)); wait('qty', Number(qty.value)); clearTimeout(timer); timer = setTimeout(count, 600); };
  qty.onchange = count; cost.onchange = () => { const c = itemCents(cost.value); if (c === undefined || c > max.price_cents) return wrong(cost, c ? 'Up to ' + dollars(max.price_cents) : MONEY_HELP); cost.value = c === null ? '' : dollars(c); save('price_cents', c); };
  for (const el of [cost, qty]) { el.onfocus = () => el.select(); el.onkeydown = (e) => { if (e.key === 'Enter') { el.blur(); el.focus(); } }; } // Enter saves and stays
  const li = h('li', { class: 'item' }, h('div', { class: 'info' }, name, ' ', sub), tags, h('div', { class: 'quick' }, cost, h('span', { class: 'step' }, less, qty, more), gone), said);
  drawn.set(r.id, { li, paint }); paint(); return li;
}

// ---- the list: what you just added stays on top until you leave ----
const SHOW = { all: () => true, single: (r) => r.kind === 'single', sealed: (r) => r.kind === 'sealed', other: (r) => r.kind === 'other', gone: (r) => !r.qty, hidden: (r) => r.hidden };
function draw() {
  const typed = $('#find').value.trim(), flat = (s) => s.toLowerCase().replace(/['’]/g, ''), words = flat(typed).split(/\s+/), hit = (r) => words.every((w) => flat(r.name + ' ' + facts(r) + ' ' + r.cond).includes(w)); // phones leave the apostrophe out, or write another one
  const rows = [...fresh, ...items.filter((r) => !fresh.includes(r))].filter((r) => SHOW[$('#only').value](r) && hit(r));
  $('#many').textContent = (rows.length < items.length ? rows.length + ' of ' : '') + n(items.length, 'item');
  $('#list').replaceChildren(...(rows.length ? [h('ul', { class: 'lines' }, rows.slice(0, limit).map((r) => { const old = drawn.get(r.id); old?.paint(); return old?.li ?? line(r); })), rows.length > limit ? quiet('Show ' + Math.min(60, rows.length - limit) + ' more', () => swap(() => { limit += 60; draw(); })) : '']
    : items.length ? [h('p', { class: 'wait' }, typed ? 'Nothing matches "' + typed + '".' : 'Nothing here.'), typed ? quiet('Add it as a single', () => edit(null, 'single', typed)) : ''] : [h('p', { class: 'wait' }, 'No items yet.'), quiet('Add a single', () => edit(null))]));
}
$('#find').oninput = () => { limit = 60; draw(); }; $('#only').onchange = () => swap($('#find').oninput); $('.find').onsubmit = (e) => e.preventDefault();

// ---- the form ----
function live() {
  const kind = f.kind.value, one = kind === 'single'; $('#form h2').textContent = row ? 'Change this ' + (one ? 'single' : 'item') : 'Add ' + (kind === 'other' ? 'an ' : 'a ') + KINDS[kind];
  for (const [k, on] of [['cond', one], ['foil', one], ['release_id', !one]]) $('[data-f="' + k + '"]', form).hidden = !on;
  if (!one) { for (const c of f.cond) c.checked = false; f.foil.checked = false; } // none chosen, which is not None
  warn($('#zero'), f.qty.value.trim() !== '0' ? '' : one ? 'At 0 a single leaves the website by itself.' : 'At 0 the website says Sold out.');
}
async function edit(r, kind = 'single', name = '', quietly = false) { // quietly: the wide layout keeps the form ready without taking the focus
  if (quietly) $('#form').setAttribute('open', ''); else if (!(await openPane($('#form'), r ? 'item-' + r.id : 'add'))) return;
  row = r; added = 0; form.reset(); fill(form, r ?? { kind, game: 'magic', qty: 1, name });
  $('#again').textContent = r ? 'Save' : 'Save and add another'; $('#once').hidden = !!r; $('#last').replaceChildren();
  $('#hide').replaceChildren(...(r ? hiding(r) : []));
  useForm(form, { area: 'items', row: r, rows: () => items, live, wrong: () => (f.kind.value === 'single' && ![...f.cond].some((c) => c.checked) ? { cond: 'Choose one, or None' } : {}), async found() { const res = await api('GET', 'items'); if (res.ok) { for (const x of res.data.rows) keep(items, x); await news(draw); } }, async done(saved, by, sent) {
    if (r) { Object.assign(r, saved); const shut = closePane(true); swap(draw); await shut; /* one change */ return after(r, sent ? 'Saved.' : 'Nothing was changed.'); }
    keep(items, saved); fresh = [items.find((x) => x.id === saved.id), ...fresh.filter((x) => x.id !== saved.id)]; added++; const once = sent === 'before' ? ' ' + BEFORE : '';
    if (by.id === 'once') { const shut = closePane(true); swap(draw); await shut; return after(fresh[0], 'Added.' + once); }
    const first = saved.qty === 1 ? '' : saved.qty + ' × ', rest = ', ' + (saved.price_cents ? dollars(saved.price_cents) : 'no price') + '.';
    await news(() => { draw(); form.reset(); fill(form, { kind: saved.kind, game: saved.game, set_name: saved.set_name, cond: saved.cond, qty: 1 }); mark(form, 'name', ''); live(); f.name.focus(); // mark: no letter count of the last name
    $('#last').replaceChildren(h('span', { class: 'one-line' }, h('b', {}, added + ' added. '), 'Last: ' + first, h('span', {}, saved.name), h('span', {}, rest)), once); }); tell('Saved. ' + first + saved.name + rest + once);
  } });
  if (!quietly && !r) (name ? f.price_cents : f.name).focus();
}
const hiding = (r) => [quiet(r.hidden ? 'Put back on the website' : 'Take off the website', (e) => flip(r, e.currentTarget)), h('a', { class: 'more', href: '/admin/log/?find=' + encodeURIComponent(r.name) }, 'Changes to this item')];
function after(r, text, undo) { land('item-' + r.id); document.getElementById('item-' + r.id)?.closest('li').querySelector('.did').replaceChildren(h('span', {}, text), undo ? quiet('Undo', undo) : ''); tell(text); }
async function flip(r, btn, back) {
  await act(btn, 'Saving', async () => { // busy until the row is drawn again: a second tap before that would turn it back
  const res = await api('PATCH', 'items/' + r.id, { hidden: Number(!r.hidden) });
  if (!res.ok) return back ? after(r, 'Not saved. ' + res.data.error) : $('.said', form).replaceChildren(problem(res, () => flip(r, btn)));
  Object.assign(r, res.data.row); if (!back) { $('#hide').replaceChildren(...hiding(r)); if (!(await closePane())) return news(draw); } await news(draw); // half-typed changes are asked about
  after(r, back ? 'Put back.' : r.hidden ? 'Off the website.' : r.kind === 'single' && !r.qty ? 'Put back, but at 0 a single is not on the website.' : 'Back on the website.', back ? null : (e) => flip(r, e.currentTarget, true));
  });
}
$('#add').onclick = () => edit(null); counts();
// Changes the last page left are settled first, or the list would show the old number.
load($('#list'), 'items', async () => { await settled; return api('GET', 'items'); }, async (data) => {
  items = data.rows; const find = new URLSearchParams(location.hash.slice(1)).get('find'); if (find) $('#find').value = find.slice(0, 100); // from a line in Inbox: a customer typed it, so it comes after the # and no server sees it
  const q = asked('add', 'item'), kept = draft(), one = items.find((r) => r.id === q.item), notes = late.all().filter((x) => x.id === q.item);
  if (one) fresh = [one]; draw(); if (one) land('item-' + one.id); if (notes.length && one) { after(one, notes.map((x) => 'One change may not have saved: ' + late.say(x) + '. ').join('')); for (const x of notes) late.drop(x); } // from "Check it.": said once more, then forgotten
  if (kept && !kept.values.cond) delete kept.values.cond; // not chosen yet and None are both empty here, so it is asked again
  if (kept) { await edit(items.find((r) => r.id === kept.id) ?? null); revive(form, kept); } else if (q.add) edit(null, KINDS[q.add] ? q.add : 'single'); else if (isWide()) edit(null, 'single', '', true);
});
