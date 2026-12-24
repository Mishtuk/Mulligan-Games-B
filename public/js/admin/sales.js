// Sales: running, coming, off the website and ended, each drawn as the public page draws it.
import { $, BEFORE, act, api, asked, chip, closePane, counts, did, draft, fill, h, isWide, keep, land, load, openPane, problem, quiet, read, revive, tell, today, useForm } from './ui.js';
import { saleLine } from '../nights.js';
import { md, n, span } from './words.js';

let sales = [], flash = null;
const T = today(), form = $('#form form'), stage = (s) => (s.ends_on < T ? 'Ended' : s.hidden ? 'Off the website' : s.starts_on > T ? 'Coming' : 'Running now');
// As drawSale in week.js has it. Without a last day, while somebody types, only the details.
const asSite = (s) => h('p', { class: s.hidden ? 'sale quiet' : 'sale' }, h('b', {}, s.title || 'Title'), ' ', h('span', {}, s.ends_on ? saleLine(s) : s.details));
// After a save. Without the new list the page draws what it knows and says so.
async function refresh() { const res = await api('GET', 'sales'); if (res.ok) sales = res.data.rows; draw(); if (!res.ok) $('#list').prepend(problem(res, refresh, 'Not loaded')); }
// Home has room for one: of those running, the first of this order (src/worker/public.js).
const behind = (s) => stage(s) === 'Running now' && sales.some((x) => x !== s && stage(x) === 'Running now' && x.ends_on + x.title < s.ends_on + s.title);
function draw() {
  const group = (g) => { const rows = sales.filter((s) => stage(s) === g); return ['Off the website', 'Ended'].includes(g) && !rows.length ? '' : h('section', {}, h('h2', {}, g), rows.length ? h('ul', { class: 'lines' }, rows.map(line)) : h('p', { class: 'wait' }, g === 'Coming' ? 'No sale is planned.' : 'No sale today, so the website shows none.')); };
  $('#list').replaceChildren(...(sales.length ? ['Running now', 'Coming', 'Off the website', 'Ended'].map(group) : [h('p', { class: 'wait' }, 'No sales yet.'), quiet('Add a sale', () => edit(null))]));
}
const line = (s) => h('li', { class: 'sale-line' }, asSite(s), h('p', { class: 'sub' }, span(s.starts_on, s.ends_on) + ', ' + n(Math.round((Date.parse(s.ends_on) - Date.parse(s.starts_on)) / 864e5) + 1, 'day')), behind(s) ? h('p', { class: 'sub' }, 'Home shows one sale at a time: the one that ends first.') : null,
  h('div', { class: 'acts' }, s.hidden && stage(s) === 'Ended' ? chip(['Off the website', 'night']) : null, quiet('Change', () => edit(s), { id: 'sale-' + s.id, 'aria-label': 'Change ' + s.title }), quiet(s.hidden ? 'Put back on the website' : 'Take off the website', (e) => flip(s, e.currentTarget), { 'aria-label': (s.hidden ? 'Put back on the website: ' : 'Take off the website: ') + s.title })),
  flash?.id !== s.id ? null : flash.res ? problem(flash.res, flash.again) : did(flash.text, flash.undo));
async function flip(s, btn, back) {
  await act(btn, 'Saving', async () => { // busy until the list is drawn again: a second tap before that would turn it back
    const res = await api('PATCH', 'sales/' + s.id, { hidden: Number(!s.hidden) });
    if (!res.ok) { flash = { id: s.id, res, again: (e) => flip(s, e.currentTarget, back) }; return draw(); }
    const saved = res.data.row; flash = { id: s.id, text: back ? 'Put back.' : saved.hidden ? 'Off the website.' : 'Back on the website, on its own dates.', undo: back ? null : (e) => flip(saved, e.currentTarget, true) }; keep(sales, saved); await refresh(); land('sale-' + s.id); tell(flash.text);
  });
}
async function edit(s, quietly = false) { // quietly: the wide layout keeps the form ready without taking the focus
  if (quietly) $('#form').setAttribute('open', ''); else if (!(await openPane($('#form'), s ? 'sale-' + s.id : 'add'))) return;
  const live = () => {
    const { v, errors } = read(form, 'sales', s ?? {}); $('#as-site').replaceChildren(asSite(v));
    $('#state').textContent = errors.starts_on || errors.ends_on ? 'The website shows it from the start to the end, both days included.' : { 'Running now': 'Running now: the website shows it as soon as you save.', Coming: 'Coming: the website shows it from ' + md(v.starts_on) + '.', 'Off the website': 'Off the website: nobody sees it until you put it back.', Ended: 'Ended: the website will not show it.' }[stage(v)];
  };
  form.reset(); fill(form, s ?? { starts_on: T }); $('#form h2').textContent = s ? 'Change this sale' : 'Add a sale';
  useForm(form, { area: 'sales', row: s, rows: () => sales, found: refresh, live, async done(saved, by, sent) { await closePane(true); keep(sales, saved); flash = { id: saved.id, text: !sent ? 'Nothing was changed.' : s ? 'Saved.' : sent === 'before' ? 'Added. ' + BEFORE : 'Added.' }; await refresh(); land('sale-' + saved.id); tell(flash.text); } });
  if (!s && !quietly) form.elements.title.focus();
}
$('#add').onclick = () => edit(null); counts();
load($('#list'), 'sales', () => api('GET', 'sales'), async (data) => {
  sales = data.rows; draw(); const q = asked('add'), kept = draft();
  if (kept) { await edit(sales.find((s) => s.id === kept.id) ?? null); revive(form, kept); } else if (q.add) edit(null); else if (isWide()) edit(null, true);
});
