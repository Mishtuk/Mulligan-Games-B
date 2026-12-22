// Shop: shelves by game, what the store has typed in, and the want list that also asks for a set.
import { stock } from './api.js';
import { el, pic, releaseCard, releaseInk } from './cards.js';
import { lineCount, startForm } from './forms.js';
import { bones, go, itemRow, none, oneLine } from './items.js';
import { dayParts } from './nights.js';
import { isOut, shownReleases } from './releases.js';
import { $, $$, fresh, read, today } from './shell.js';
import { checkTheme } from './theme.js';
import { drawSale } from './week.js';

const rows = read('releases-data'), sets = read('sets-data'), shown = shownReleases(rows, today), url = new URLSearchParams(location.search);
const GAMES = Object.fromEntries([...$('#f-game').options].slice(1).map((o) => [o.value, o.textContent]));
Object.assign($('.find'), { method: 'get', action: '/shop/singles/' }); // the preview takes both off every form

/* ---------- shelves: what is out first, then what comes next; a set without a box stands there as a card ---------- */
const say = (date) => { const d = dayParts(date); return d.mon + ' ' + d.dom; };
for (const shelf of $$('.shelf')) {
  const list = shown.filter((r) => r.gameId === shelf.dataset.game && shelf.querySelector('[data-set="' + r.id + '"]')); shelf.hidden = !list.length;
  shelf.querySelector('.goods').replaceChildren(...list.map((r) => { const li = shelf.querySelector('[data-set="' + r.id + '"]');
    li.querySelector('.date').textContent = isOut(r.releaseDate, today) ? 'Out now' : 'Out ' + say(r.releaseDate) + (r.prereleaseDate > today ? ', prerelease from ' + say(r.prereleaseDate) : '');
    if (!r.product) { const c = releaseCard(r, today, releaseInk(r, shelf.className.match(/ink-(\w+)/)[1]), false); for (const x of c.querySelectorAll('.txt, .back, .sheen')) x.remove(); const box = el('div', c.className); box.append(...c.childNodes); li.querySelector('.on-edge').replaceChildren(box); }
    return li; }));
}

/* ---------- at the counter now ---------- */
const box = $('#now');
async function drawStock() {
  box.replaceChildren(el('p', '', 'Getting the list.'), bones()); box.ariaBusy = 'true';
  const { ok, data } = await stock(); box.ariaBusy = null;
  if (!ok) { box.replaceChildren(none('The list did not load', 'Try once more, or ask at the counter.', go('btn dark', 'Try again', drawStock))); return; }
  const items = data.items.filter((i) => i.kind !== 'single'), singles = data.items.length - items.length, find = go('all', singles ? 'See ' + singles + (singles === 1 ? ' single' : ' singles') : 'Search singles', '/shop/singles/');
  if (!items.length) { box.replaceChildren(none('Ask what is on the shelf', 'Nothing is written up here yet. Come and look, or write down below what you are after.', go('btn dark', 'Write a list', '#want'), ...(singles ? [find] : []))); return; }
  const groups = new Map([...Object.values(GAMES), 'Everything else'].map((name) => [name, []])); // in the order of the shelves, the rest last
  for (const i of items.sort((a, b) => (b.qty > 0) - (a.qty > 0))) groups.get(i.kind === 'other' ? 'Everything else' : GAMES[i.game]).push(i);
  box.replaceChildren(...[...groups].filter(([, list]) => list.length).map(([name, list]) => { const s = el('section', 'lot'), ul = el('ul'); s.append(el('h3', '', name), ul); ul.append(...list.map(itemRow)); return s; }), find);
  checkTheme();
}

/* ---------- want list, and asking for a set ---------- */
// The page above gets shorter or longer when the list, the pictures and the fonts arrive. Until the visitor does something, the place we sent them to stays where it was.
let aim = null; new ResizeObserver(() => aim?.('instant')).observe($('.page')); for (const t of ['wheel', 'pointerdown', 'keydown']) addEventListener(t, () => { aim = null; }, { passive: true });
function land(n, block = 'start') { aim = (behavior = 'auto') => n.scrollIntoView({ block, behavior }); aim(); n.focus({ preventScroll: true }); }

const form = $('#request'), lines = $('#f-cards'), game = $('#f-game'), send = $('#request [type=submit]'), head = $('#want-h'), held = $('.held'), asked = new Map(); // the line we wrote for a set, and what it is called
const WORDS = [head.textContent, send.textContent, $('#request-sent button').textContent];
startForm(form, { reset() { held.replaceChildren(); asked.clear(); [head.textContent, send.textContent] = WORDS; }, done({ data }) {
  const list = data.get('cards').split('\n').map((l) => l.trim()), n = lineCount(data.get('cards')), mine = [...asked].filter(([line]) => list.includes(line)).map(([, name]) => name);
  $('#request-sent button').textContent = mine.length ? 'Ask for another' : WORDS[2];
  return mine.length ? ['Not held yet', 'The store has your request for ' + mine.join(' and ') + '.', 'It is yours once somebody at the store says so.', 'Message us on Instagram before you make a trip, or ask at the counter.']
    : ['We have your list', (n === 1 ? '1 line' : n + ' lines') + ', with ' + data.get('email') + '.', 'Nobody has checked the shelf yet. Want to know today? Ask at the counter.'];
} });

// Only a set we know fills the box, also one that has left the shelves. Its words come from our own data, never from the address.
function hold(id, boxId) {
  const r = rows.find((x) => x.id === id); $('#not-that').hidden = !!r; form.hidden = false; $('#request-sent').hidden = true;
  if (!r) { [head.textContent, send.textContent] = WORDS; held.replaceChildren(); land(lines, 'center'); return; }
  const { name, boxes } = sets[id], b = Object.hasOwn(boxes, boxId ?? '') ? boxes[boxId] : '', old = lines.value.trimEnd();
  const line = ('Hold one: ' + (b || GAMES[r.gameId] + ', ' + name)).replaceAll('‑', '-'); // the page's hyphen does not break, but nobody can type it in a search
  asked.set(line, b || name); if (!old.split('\n').includes(line)) lines.value = (old ? old + '\n' : '') + line; game.value = r.gameId;
  for (const f of [lines, game]) f.dispatchEvent(new Event('input', { bubbles: true })); // as if typed: an old mistake or refusal goes
  let x; if (r.product) { x = el('li', 'held-box'); const i = el('img'); const tall = r.product.width / r.product.height; i.sizes = '(min-width: 60rem) ' + Math.round(tall * 352) + 'px, min(80vw, ' + Math.round(tall * 288) + 'px)'; i.alt = ''; Object.assign(i, pic(r.product)); x.append(i); } else { x = releaseCard(r, today, releaseInk(r, ''), false); x.querySelector('.foot').remove(); }
  held.replaceChildren(x); head.textContent = 'Ask us to hold ' + (b || name); send.textContent = 'Ask us to hold it'; land(head);
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="/shop/?hold="]'); if (a) { e.preventDefault(); const q = new URL(a.href).searchParams; hold(q.get('hold'), q.get('box')); } });

drawStock(); fresh.then(({ ok, data }) => { if (ok) drawSale(data.sales, today); checkTheme(); });
if (url.has('want')) { lines.value = oneLine(url.get('want')); url.delete('want'); history.replaceState(null, '', location.pathname + (url + '' && '?' + url) + location.hash); land(head); }
if (url.has('hold')) hold(url.get('hold'), url.get('box'));
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
