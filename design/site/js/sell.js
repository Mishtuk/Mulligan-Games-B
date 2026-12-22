// Sell: a list of up to 40 cards. Rows come from one template; blank rows are left out when it is sent.
import { $, $$, goTo } from './shell.js';
import { startForm } from './forms.js';
import { checkTheme } from './theme.js';
import { MAX_ROWS, countLines, focusAfterRemove, showRemove } from '/public/js/sell-rows.js';

const list = $('.lines'), add = $('.add'), tally = $('.tally'), form = $('#buylist'), rows = () => [...list.children], name = (r) => r.querySelector('[name="item_name[]"]');
let made = 0;
function newRow() {
  const r = $('#line-t').content.firstElementChild.cloneNode(true); made += 1;
  for (const f of r.querySelectorAll('.field')) { const c = f.querySelector('input, select'), s = f.querySelector('small'); c.id = 'row-' + made + '-' + c.name.slice(5, -2); s.id = c.id + '-help'; f.querySelector('label').htmlFor = c.id; c.setAttribute('aria-describedby', s.id); }
  list.append(r); return r;
}
function number() {
  const all = rows(), n = countLines(all.map((r) => name(r).value)), full = all.length >= MAX_ROWS;
  all.forEach((r, i) => { r.setAttribute('aria-label', 'Card ' + (i + 1)); r.querySelector('.no').textContent = i + 1; const d = r.querySelector('.drop'); d.hidden = !showRemove(all.length); d.setAttribute('aria-label', 'Remove card ' + (i + 1)); });
  add.hidden = full; tally.textContent = full ? 'That is ' + MAX_ROWS + ', a full list. Bring the rest along.' : n ? n + (n === 1 ? ' card' : ' cards') + ' on the list' : ''; checkTheme();
}
function start() { list.replaceChildren(); for (let i = 0; i < (matchMedia('(min-width: 60rem)').matches ? 3 : 1); i++) newRow(); number(); }
function another() { if (rows().length >= MAX_ROWS) return; const r = newRow(); number(); name(r).focus(); }
add.addEventListener('click', another);
list.addEventListener('input', number);
list.addEventListener('click', (e) => { const b = e.target.closest('.drop'); if (!b) return; const r = b.closest('.one-card'), i = rows().indexOf(r); r.remove(); number(); name(rows()[focusAfterRemove(i, rows().length)]).focus(); });
// Enter goes to the next card instead of sending half a list.
list.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.target.matches('button, select')) return; e.preventDefault(); const next = e.target.closest('.one-card').nextElementSibling; if (next) name(next).focus(); else another(); });
start();
startForm(form, { reset: start,
  more() { const bad = []; for (const r of rows()) { const n = name(r), q = r.querySelector('[name="item_qty[]"]'), used = n.value.trim() || r.querySelector('[name="item_set[]"]').value.trim(); if (!n.value.trim() && used) bad.push([n, 'Type the name of this card.']); if (used && !(Number.isInteger(+q.value) && +q.value >= 1 && +q.value <= 99)) bad.push([q, '1 to 99.']); }
    if (!countLines(rows().map((r) => name(r).value)) && !bad.length) bad.push([name(rows()[0]), 'Type at least one card. Got too many to list? Bring the box.']); return bad; },
  done: ({ data }) => { const n = countLines(data.getAll('item_name[]')); return ['We have your list', (n === 1 ? '1 card' : n + ' cards') + ', for ' + (data.get('payout') === 'cash' ? 'cash' : 'store credit') + '.', 'Bring them in when we are open and we go through them together. If we have a question first, we write to you at ' + data.get('email') + '.']; } });
for (const a of $$('a[href="#list"]')) a.addEventListener('click', (e) => { e.preventDefault(); goTo($('#list')); });
