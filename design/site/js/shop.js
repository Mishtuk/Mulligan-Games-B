// Shop: shelves by game, what the store has typed in, and the want list that also holds a set.
import { live, stock } from './fixtures.js';
import { $, $$, goTo, read, today } from './shell.js';
import { el, pic, releaseCard, releaseInk } from './cards.js';
import { lineCount, startForm } from './forms.js';
import { bones, go, itemRow, none } from './items.js';
import { dayParts } from './nights.js';
import { drawSale } from './week.js';
import { isOut, shownReleases } from '/public/js/releases.js';

const rows = read('releases-data'), sets = read('sets-data'), shown = shownReleases(rows, today), url = new URLSearchParams(location.search);
const GAMES = Object.fromEntries([...$('#f-game').options].slice(1).map((o) => [o.value, o.textContent]));
/* ---------- shelves: what is out first, then what comes next; a set without a box stands there as a card ---------- */
for (const shelf of $$('.shelf')) {
  const sets = shown.filter((r) => r.gameId === shelf.dataset.game), list = shelf.querySelector('.goods'); shelf.hidden = !sets.length;
  list.replaceChildren(...sets.map((r) => { const li = shelf.querySelector('[data-set="' + r.id + '"]'), out = isOut(r.releaseDate, today), d = dayParts(r.releaseDate), pre = r.prereleaseDate > today ? dayParts(r.prereleaseDate) : null;
    li.querySelector('.date').textContent = out ? 'Out now' : 'In store ' + d.mon + ' ' + d.dom + (pre ? ', prerelease ' + pre.mon + ' ' + pre.dom : ''); li.classList.toggle('soon', !out);
    if (!r.product) { const c = releaseCard(r, today, releaseInk(r, shelf.className.match(/ink-(\w+)/)[1]), false); for (const x of c.querySelectorAll('.txt, .back, .sheen')) x.remove(); const box = el('div', c.className); box.append(...c.childNodes); li.querySelector('.on-edge').replaceChildren(box); }
    return li; }));
}
/* ---------- at the counter now ---------- */
const box = $('#now');
async function drawStock() {
  box.replaceChildren(el('p', '', 'Getting the list.'), bones()); box.ariaBusy = 'true';
  const { ok, data } = await stock(); box.ariaBusy = null;
  if (!ok) { box.replaceChildren(none('The list did not load', 'Try once more, or ask at the counter.', go('btn dark', 'Try again', drawStock))); return; }
  const items = data.items.filter((i) => i.kind !== 'single'), singles = data.items.length - items.length, OTHER = 'Sleeves, dice and the rest';
  if (!items.length) { box.replaceChildren(none('Ask what is on the shelf', 'Nothing is written up here yet. Come and look, or send us your list below and we will check.', go('btn dark', 'Write a list', '#want'))); return; }
  const groups = [...Map.groupBy(items.sort((a, b) => (b.qty > 0) - (a.qty > 0)), (i) => (i.kind === 'other' ? OTHER : GAMES[i.game] ?? 'More'))].sort(([a], [b]) => (a === OTHER) - (b === OTHER));
  box.replaceChildren(...groups.map(([name, list]) => { const s = el('section', 'lot'), ul = el('ul'); s.append(el('h3', '', name), ul);
    ul.append(...list.map(itemRow)); return s; }),
    go('all', singles ? 'See ' + singles + (singles === 1 ? ' single' : ' singles') : 'Search singles', '/shop/singles/'));
}
// The page above gets shorter or longer when the list and the fonts arrive. Until the visitor does something, the place we sent them to stays where it was.
let aim = null; new ResizeObserver(() => aim?.()).observe($('main')); for (const t of ['wheel', 'pointerdown', 'keydown']) addEventListener(t, () => { aim = null; }, { passive: true });
function land(n, block = 'start') { goTo(n, block); aim = () => n.scrollIntoView({ block }); }
drawStock();
/* ---------- want list, and holding a set ---------- */
const lines = $('#f-cards'), held = $('.held');
const form = startForm($('#request'), { reset: () => held.replaceChildren(), done: ({ data }) => ['We have your list', lineCount(data.get('cards')) === 1 ? 'We write to you at ' + data.get('email') + ' if we have it.' : lineCount(data.get('cards')) + ' lines. We write to you at ' + data.get('email') + ' about the ones we have.', 'Want to know today? Ask at the counter.'] });
// Only a set we know fills the box. Its words come from our own data, never from the address.
function hold(id, boxId) {
  const r = shown.find((x) => x.id === id), { name, boxes } = (r && sets[r.id]) ?? {}, b = r && Object.hasOwn(boxes, boxId ?? '') ? boxes[boxId] : ''; $('#not-that').hidden = !!r; $('#request').hidden = false; $('#request-sent').hidden = true;
  if (r) {
    const line = 'Hold one: ' + (b || GAMES[r.gameId] + ', ' + name), old = lines.value.trimEnd(); if (!old.split('\n').includes(line)) lines.value = (old ? old + '\n' : '') + line; $('#f-game').value = r.gameId; form.mark(lines, ''); form.mark($('#f-game'), '');
    let x; if (r.product) { x = el('li', 'held-box'); const i = el('img'); i.sizes = '40vw'; i.alt = ''; i.width = r.product.width; i.height = r.product.height; Object.assign(i, pic(r.product)); x.append(i); } else { x = releaseCard(r, today, releaseInk(r, ''), false); x.querySelector('.foot')?.remove(); } held.replaceChildren(x);
  }
  $('#want-h').textContent = r ? 'Hold ' + (b || name) + ' for me' : 'Tell us what you are after'; if (r) land($('#want-h')); else land(lines, 'center');
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="/shop/?hold="]'); if (a) { e.preventDefault(); const q = new URL(a.href).searchParams; hold(q.get('hold'), q.get('box')); } });
if (url.has('want')) { lines.value = url.get('want').slice(0, 100); land($('#want-h')); }
if (url.has('hold')) hold(url.get('hold'), url.get('box'));
live().then(({ ok, data }) => { if (ok) drawSale(data.sales, today); });
