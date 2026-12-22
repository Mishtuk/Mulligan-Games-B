// Shop items: find, change price and quantity in the row, and add one after another without leaving the keyboard.
import { check } from '/public/js/rules.js';
import { $, act, api, asked, chip, closePane, counts, draft, fill, h, isWide, land, load, openPane, problem, quiet, revive, tell, useForm } from './ui.js';
import { COND, GAME, cents, dollars, n } from './words.js';

let items = [], fresh = [], limit = 60, row = null, added = 0;
const form = $('#form form'), f = form.elements, KINDS = { single: 'single', sealed: 'sealed product', other: 'other item' };
const facts = (r) => [GAME[r.game], r.kind === 'sealed' && 'sealed', r.set_name, r.cond && COND[r.cond], r.foil && 'foil'].filter(Boolean).join(', '), price = (c) => (c === null ? 'ask at the counter' : dollars(c));
// Changes that wait: for the next tap on - or +, or behind another save. Leaving the page sends them, so none is lost.
const late = new Map();
addEventListener('pagehide', () => { document.activeElement?.blur?.(); for (const { id, body } of late.values()) api('PATCH', 'items/' + id, body); late.clear(); });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // came back with the Back button: show what was saved
const refused = (r, body, back) => (r.status === 401 || r.status === 403 ? quiet('Reload', () => location.reload()) : quiet('Try again', back));

// ---- one row. It stays on the page while it saves, so typing in it is never lost ----
function line(r) {
  const name = quiet('', () => edit(r), { class: 'title', id: 'item-' + r.id }), sub = h('span', { class: 'sub' }), tags = h('span', { class: 'chips' }), said = h('p', { class: 'did', role: 'status' });
  const cost = h('input', { type: 'text', inputMode: 'decimal', class: 'price', placeholder: 'Ask', autocomplete: 'off' }), qty = h('input', { type: 'text', inputMode: 'numeric', class: 'count', autocomplete: 'off' });
  const less = h('button', { type: 'button', onclick: () => step(-1) }, '−'), more = h('button', { type: 'button', onclick: () => step(1) }, '+'), gone = quiet('Sold out', () => { qty.value = 0; save({ qty: 0 }); });
  function paint() {
    name.textContent = r.name; sub.textContent = facts(r) + (r.price_cents === null ? '. The website says: ask at the counter' : ''); tags.replaceChildren(...[!r.qty && chip(['Sold out', 'yellow']), r.hidden && chip(['Off the website', 'night'])].filter(Boolean)); gone.hidden = !r.qty;
    for (const [el, text] of [[cost, 'Price of '], [qty, 'Quantity of '], [less, 'One less of '], [more, 'One more of '], [gone, 'Sold out: ']]) el.setAttribute('aria-label', text + r.name);
    if (document.activeElement !== cost) cost.value = r.price_cents === null ? '' : dollars(r.price_cents); if (document.activeElement !== qty) qty.value = r.qty;
  }
  let timer, turn = Promise.resolve();
  const wait = (body) => late.set(r.id + Object.keys(body), { id: r.id, body });
  const wrong = (el, text) => { el.setAttribute('aria-invalid', 'true'); said.classList.add('bad'); said.replaceChildren(text); };
  function save(body, back) { // one save at a time, in order
    clearTimeout(timer); for (const el of [cost, qty]) el.removeAttribute('aria-invalid'); said.classList.remove('bad'); said.replaceChildren('Saving'); wait(body);
    turn = turn.then(async () => {
      const [k] = Object.keys(body), was = r[k]; if (late.get(r.id + k)?.body !== body) return; // a newer one is on its way, or leaving has sent it
      late.delete(r.id + k); if (was === body[k]) { said.replaceChildren(); return paint(); }
      const res = await api('PATCH', 'items/' + r.id, body);
      if (!res.ok) { said.classList.add('bad'); return said.replaceChildren(h('span', {}, 'Not saved. ' + (res.data.fields?.[k] ?? res.data.error) + ' '), refused(res, body, () => save(body, back))); }
      Object.assign(r, res.data.row); paint();
      said.replaceChildren(h('span', {}, back ? 'Put back.' : k === 'price_cents' ? 'Saved: ' + price(r.price_cents) + ', was ' + price(was) + '.' : r.qty ? 'Saved: ' + r.qty + ', was ' + was + '.' : r.kind === 'single' ? 'Sold out. It is off the website.' : 'The website says Sold out.'), back ? '' : quiet('Undo', () => save({ [k]: was }, true)));
    });
  }
  const count = () => { const { errors, v } = check('items', { ...r, qty: qty.value }); return errors.qty ? (late.delete(r.id + 'qty'), wrong(qty, errors.qty)) : save({ qty: v.qty }); };
  const step = (by) => { qty.value = Math.min(999, Math.max(0, (/^\d+$/.test(qty.value) ? Number(qty.value) : r.qty) + by)); wait({ qty: Number(qty.value) }); clearTimeout(timer); timer = setTimeout(count, 600); };
  qty.onchange = count; cost.onchange = () => { const c = cents(cost.value); if (c === undefined || c > 1e6) return wrong(cost, c ? 'Up to $10,000.00' : 'Money as 3, 3.5 or $3.50'); cost.value = c === null ? '' : dollars(c); save({ price_cents: c }); };
  for (const el of [cost, qty]) { el.onfocus = () => el.select(); el.onkeydown = (e) => { if (e.key === 'Enter') { el.blur(); el.focus(); } }; } // Enter saves and stays
  paint(); return h('li', { class: 'item' }, h('div', { class: 'info' }, name, ' ', sub), tags, h('div', { class: 'quick' }, cost, h('span', { class: 'step' }, less, qty, more), gone), said);
}

// ---- the list: what you just added stays on top until you leave ----
const SHOW = { all: () => true, single: (r) => r.kind === 'single', sealed: (r) => r.kind === 'sealed', other: (r) => r.kind === 'other', gone: (r) => !r.qty, hidden: (r) => r.hidden };
function draw() {
  const typed = $('#find').value.trim(), words = typed.toLowerCase().split(/\s+/), hit = (r) => words.every((w) => (r.name + ' ' + facts(r) + ' ' + r.cond).toLowerCase().includes(w));
  const rows = [...fresh, ...items.filter((r) => !fresh.includes(r))].filter((r) => SHOW[$('#only').value](r) && hit(r));
  $('#many').textContent = (rows.length < items.length ? rows.length + ' of ' : '') + n(items.length, 'item');
  $('#list').replaceChildren(...(rows.length ? [h('ul', { class: 'lines' }, rows.slice(0, limit).map(line)), rows.length > limit ? quiet('Show ' + Math.min(60, rows.length - limit) + ' more', () => { limit += 60; draw(); }) : '']
    : items.length ? [h('p', { class: 'wait' }, typed ? 'Nothing matches "' + typed + '".' : 'Nothing here.'), typed ? quiet('Add it as a single', () => edit(null, 'single', typed)) : ''] : [h('p', { class: 'wait' }, 'No items yet.'), quiet('Add a single', () => edit(null))]));
}
$('#find').oninput = $('#only').onchange = () => { limit = 60; draw(); }; $('.find').onsubmit = (e) => e.preventDefault();

// ---- the form ----
function live() {
  const kind = f.kind.value, one = kind === 'single'; $('#form h2').textContent = row ? 'Change this ' + (one ? 'single' : 'item') : 'Add ' + (kind === 'other' ? 'an ' : 'a ') + KINDS[kind];
  for (const [k, on] of [['cond', one], ['foil', one], ['release_id', !one]]) $('[data-f="' + k + '"]', form).hidden = !on;
  if (!one) { f.cond.value = ''; f.foil.checked = false; }
  $('#zero').textContent = f.qty.value.trim() !== '0' ? '' : one ? 'At 0 a single is off the website.' : 'At 0 the website says Sold out.';
}
async function edit(r, kind = 'single', name = '', quietly = false) { // quietly: the wide layout keeps the form ready without taking the focus
  if (quietly) $('#form').setAttribute('open', ''); else if (!(await openPane($('#form'), r ? 'item-' + r.id : 'add'))) return;
  row = r; added = 0; form.reset(); fill(form, r ?? { kind, game: 'magic', qty: 1, name });
  $('#again').textContent = r ? 'Save' : 'Save and add another'; $('#once').hidden = !!r; $('#last').replaceChildren();
  $('#hide').replaceChildren(...(r ? [quiet(r.hidden ? 'Put it back on the website' : 'Take off the website', (e) => flip(r, e.currentTarget)), h('a', { class: 'more', href: '/admin/log/?find=' + encodeURIComponent(r.name) }, 'Changes to this item')] : []));
  useForm(form, { area: 'items', row: r, live, async done(saved, by, sent) {
    if (r) { Object.assign(r, saved); await closePane(true); draw(); return after(r, sent ? 'Saved.' : 'Nothing was changed.'); }
    items.push(saved); fresh.unshift(saved); draw(); added++;
    if (by.id === 'once') { await closePane(true); return after(saved, 'Added.'); }
    form.reset(); fill(form, { kind: saved.kind, game: saved.game, set_name: saved.set_name, cond: saved.cond, qty: 1 }); live(); f.name.focus();
    const text = saved.name + ', ' + price(saved.price_cents) + (saved.qty === 1 ? '' : ', quantity ' + saved.qty) + '.'; $('#last').replaceChildren(h('b', {}, added + ' added. '), 'Last: ' + text); tell('Saved. ' + text);
  } });
  if (!quietly && !r) (name ? f.price_cents : f.game).focus();
}
function after(r, text, undo) { land('item-' + r.id); document.getElementById('item-' + r.id)?.closest('li').querySelector('.did').replaceChildren(h('span', {}, text), undo ? quiet('Undo', undo) : ''); tell(text); }
async function flip(r, btn, back) {
  const res = await act(btn, 'Saving', () => api('PATCH', 'items/' + r.id, { hidden: Number(!r.hidden) }));
  if (!res.ok) return back ? after(r, 'Not saved. ' + res.data.error) : $('.said', form).replaceChildren(problem(res, () => flip(r, btn)));
  Object.assign(r, res.data.row); if (!back) await closePane(); draw();
  after(r, back ? 'Put back.' : r.hidden ? 'It is off the website.' : 'It is on the website again.', back ? null : (e) => flip(r, e.currentTarget, true));
}
$('#add').onclick = () => edit(null); counts();
load($('#list'), 'items', () => api('GET', 'items'), async (data) => {
  items = data.rows; draw(); const q = asked('add'), kept = draft();
  if (kept) { await edit(items.find((r) => r.id === kept.id) ?? null); revive(form, kept); } else if (q.add) edit(null, KINDS[q.add] ? q.add : 'single'); else if (isWide()) edit(null, 'single', '', true);
});
