// Singles: the whole list comes once and is searched here, in the page.
import { stock } from './api.js';
import { el } from './cards.js';
import { bones, go, left, none, oneLine, price } from './items.js';
import { $, $$ } from './shell.js';
import { checkTheme } from './theme.js';

const CONDS = { NM: 'Near mint', LP: 'Light play', MP: 'Medium play', HP: 'Heavy play', DMG: 'Damaged' }, STEP = 50;
const look = $('#look'), box = $('#cards'), q = $('#q'), tally = $('#tally'), url = new URLSearchParams(location.search), buttons = $$('.picks button');
// Any letter case, without accents, and the straight apostrophe for the curly one a phone types.
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase();
let all = null, show = STEP, game = buttons.some((b) => b.dataset.game === url.get('game')) ? url.get('game') : '', timer = 0;
q.value = oneLine(url.get('q')); look.method = 'get'; // the preview takes it off every form
for (const b of buttons) { b.ariaPressed = b.dataset.game === game; b.addEventListener('click', () => { game = b.dataset.game; for (const x of buttons) x.ariaPressed = x === b; show = STEP; draw(); }); }
q.addEventListener('input', () => { show = STEP; draw(); });
look.addEventListener('submit', (e) => { if (look.className === 'bare') return; e.preventDefault(); $('#found').scrollIntoView(); });
// With no singles on the list a search finds nothing, so the same field writes on the want list instead.
// No #want here: ?want= already goes there, and the browser's own jump would take the focus away.
function bare() { look.className = 'bare'; look.action = '/shop/'; q.name = 'want'; q.enterKeyHint = 'go'; tally.textContent = ''; box.replaceChildren(none('No singles are listed yet.', 'Tell us the card you want.')); checkTheme(); }

// The typed name travels in a small form, so it is only ever a value, never part of a link. It says "get" itself: the preview turns every form in the page into one that sends nothing.
function want(name) { const f = el('form'), h = el('input'), b = el('button', 'btn dark', name ? 'Put it on my want list' : 'Write a want list'); f.action = '/shop/'; f.method = 'get'; h.type = 'hidden'; h.name = 'want'; h.value = name; f.append(h, b); return f; }
function row(i) {
  const r = el('tr'), cell = (cls, text, tag = 'td') => { const c = el(tag, cls, text); c.role = tag === 'th' ? 'rowheader' : 'cell'; return c; }; r.role = 'row';
  const n = cell('name', i.name, 'th'); n.scope = 'row'; r.append(n, cell('from', i.set_name), cell('cond', CONDS[i.cond] ?? ''), cell('foil', i.foil ? 'Foil' : ''), cell(i.price_cents ? 'cost' : 'cost words', price(i)), cell('left', left(i))); return r;
}
function table(rows) {
  const t = el('table', 'singles'), b = el('tbody'), h = el('thead'), hr = el('tr'); t.role = 'table'; b.role = h.role = 'rowgroup'; hr.role = 'row';
  for (const c of ['Card', 'Set', 'Condition', 'Foil', 'Price', 'How many']) { const th = el('th', '', c); th.scope = 'col'; th.role = 'columnheader'; hr.append(th); }
  h.append(hr); b.append(...rows.map(row)); t.append(h, b); return t;
}
// The search can be shared or come back to. Once typing stops: a browser refuses too many of these.
function note(typed) {
  for (const [k, v] of [['q', typed], ['game', game]]) if (v) url.set(k, v); else url.delete(k);
  try { history.replaceState(null, '', location.pathname + (url + '' && '?' + url)); } catch { /* the list is right all the same */ }
}
function draw() {
  if (!all?.length) return; // still loading, failed, or none listed: the page says so
  const typed = q.value.trim(), words = plain(typed).split(/\s+/).filter(Boolean), name = buttons.find((b) => b.dataset.game === game).textContent;
  const hits = all.filter((i) => (!game || i.game === game) && words.every((w) => i.find.includes(w)));
  clearTimeout(timer); timer = setTimeout(note, 400, typed);
  tally.textContent = hits.length === 1 ? '1 card' : hits.length + ' cards' + (hits.length > show ? ', first ' + show + ' shown' : '');
  if (!hits.length) box.replaceChildren(none(typed ? 'No “' + typed + '” on the list' : 'No ' + name + ' singles on the list', 'It may be here and not typed in yet. Ask at the counter, or put it on your want list.', want(typed), go('all', 'Show every card', () => { q.value = ''; buttons[0].click(); q.focus(); })));
  else box.replaceChildren(table(hits.slice(0, show)), ...(hits.length > show ? [go('btn dark', 'Show ' + Math.min(STEP, hits.length - show) + ' more', () => { const at = show; show += STEP; draw(); const next = box.querySelectorAll('tbody tr')[at]; next.tabIndex = -1; next.focus({ preventScroll: true }); })] : []));
  checkTheme();
}
async function load() {
  tally.textContent = 'Getting the list.'; box.replaceChildren(bones(8)); const { ok, data } = await stock();
  if (!ok) { look.className = ''; tally.textContent = ''; box.replaceChildren(none('The list did not load', 'What you typed is still there. Try once more, or ask at the counter.', go('btn dark', 'Try again', load))); return; }
  all = data.items.filter((i) => i.kind === 'single').map((i) => ({ ...i, find: plain(i.name + ' ' + i.set_name) })); if (!all.length) return bare(); look.className = ''; draw();
}
load();
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
