// Shop: shelves by game, what the store has typed in, and the want list that also asks for a set.
import { stock } from './api.js';
import { el } from './cards.js';
import { startForm } from './forms.js';
import { HOLD, bones, go, itemRow, none, oneLine } from './items.js';
import { dateText, dayParts } from './nights.js';
import { isOut, shownReleases } from './releases.js';
import { $, $$, fresh, read, today } from './shell.js';
import { checkTheme } from './theme.js';
import { drawSale } from './week.js';

const rows = read('releases-data'), sets = read('sets-data'), shown = shownReleases(rows, today), url = new URLSearchParams(location.search);
const GAMES = Object.fromEntries([...$('#f-game').options].slice(1).map((o) => [o.value, o.textContent]));
Object.assign($('.find'), { method: 'get', action: '/shop/singles/' }); // the preview takes both off every form

/* ---------- shelves: what is out first, then what comes next. The cards are in the page as built ---------- */
const say = (date) => dateText(dayParts(date));
for (const shelf of $$('.shelf')) {
  const list = shown.filter((r) => r.gameId === shelf.dataset.game && shelf.querySelector('[data-set="' + r.id + '"]')); shelf.hidden = !list.length;
  shelf.querySelector('.goods').replaceChildren(...list.map((r) => { const li = shelf.querySelector('[data-set="' + r.id + '"]');
    li.querySelector('.date').textContent = isOut(r.releaseDate, today) ? 'Out now' : 'Out ' + say(r.releaseDate); return li; }));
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

/* ---------- want list, and asking for a set or for cards from Singles ---------- */
// The page above gets shorter or longer when the list, the pictures and the fonts arrive. Until the visitor does something, the place we sent them to stays where it was.
let aim = null; new ResizeObserver(() => aim?.('instant')).observe($('.page')); for (const t of ['wheel', 'pointerdown', 'keydown']) addEventListener(t, () => { aim = null; }, { passive: true });
let first = 'instant'; // somebody who comes for the form does not see the page go by
function land(n, block = 'start') {
  const page = document.documentElement, early = page.matches('.asks');
  // Somebody who came for the form has it on the screen already, and maybe in use: the shelves come in below it, so it stays where it is.
  if (early) { $('#want').after(...$$('.shop-top, .shelves, .counter')); page.classList.remove('asks'); }
  if (!inUse()) n.focus({ preventScroll: true }); if (early) return;
  aim = (behavior) => n.scrollIntoView({ block, behavior }); aim(first);
}
const inUse = () => first === 'instant' && form.contains(document.activeElement); // somebody was faster than this script: what they typed and where they are stays, and our lines go above it
function add(text) { if (inUse() && document.activeElement === lines) lines.setRangeText(text + '\n', 0, 0, 'preserve'); else { const old = lines.value.trimEnd(); lines.value = (old ? old + '\n' : '') + text; } }

const form = $('#request'), lines = $('#f-cards'), game = $('#f-game'), send = $('#request [type=submit]'), head = $('#want-h'), held = $('.held'), asked = new Map(), which = $('#f-which'); // the line we wrote for a set, and what it is called
let mine = null; // the last set asked for: { name, boxes, line }, while the question which of its products it is stands above the lines
const sure = (text) => (HOLD + text).replaceAll('‑', '-'); // the page's hyphen does not break, but nobody can type it in a search
const WORDS = [head.textContent, send.textContent, $('#request-sent button').textContent];
// What the lines ask for. A set goes by its name in our own data, also with a word written after it; every other line that asks to hold is a card, and cards are only counted.
function count(text) {
  const all = text.split('\n').map((l) => l.trim()).filter(Boolean), holds = all.filter((l) => l.startsWith(HOLD)), names = holds.map((l) => asked.get(l) ?? asked.get([...asked.keys()].filter((k) => l.startsWith(k + ' ') || l.startsWith(k + ',')).pop()));
  return { n: all.length, holds: holds.length, sets: [...new Set(names.filter(Boolean))], cards: names.filter((x) => !x).length };
}
// Head and button go by the lines in the box, and follow them.
function title() {
  const { n, holds, sets, cards } = count(lines.value), all = holds > 0 && holds === n; if (!sets.length) held.replaceChildren();
  head.textContent = sets.length ? 'Ask us to hold ' + sets.at(-1) : !all ? WORDS[0] : cards === 1 ? 'Ask us to hold this card' : 'Ask us to hold these ' + cards + ' cards';
  send.textContent = !all ? WORDS[1] : holds === 1 ? 'Ask us to hold it' : 'Ask us to hold them';
}
lines.addEventListener('input', title);
which.addEventListener('change', () => { // only the line we wrote follows. Changed or gone, it is the visitor's, and a new one is added
  const { name, boxes, line } = mine, b = boxes[which.value], next = b ? sure(b) : mine.open, all = lines.value.split('\n'), i = all.indexOf(line);
  asked.set(next, b ?? name); mine.line = next; if (i < 0) add(next); else { all[i] = next; lines.value = all.join('\n'); } lines.dispatchEvent(new Event('input', { bubbles: true }));
});
startForm(form, { reset() { asked.clear(); question(null); title(); }, done({ data }) {
  const { n, holds, sets, cards } = count(data.get('cards')), rest = n - holds;
  $('#request-sent button').textContent = holds ? 'Ask for another' : WORDS[2];
  return holds ? ['Not held yet', 'The store has your request for ' + [...sets, cards && (cards === 1 ? '1 card' : cards + ' cards')].filter(Boolean).join(' and ') + '.', (holds === 1 ? 'It is' : 'They are') + ' yours once somebody at the store says so.',
    rest && (rest === 1 ? '1 more line is' : rest + ' more lines are') + ' on your want list.', 'Message us on Instagram before you make a trip, or ask at the counter.'].filter(Boolean)
    : ['We have your list', (n === 1 ? '1 line' : n + ' lines') + ', with ' + data.get('email') + '.', 'Nobody has checked the shelf yet. Want to know today? Ask at the counter.'];
} });

function question(set) { mine = set; document.documentElement.classList.toggle('which', !!set); which.replaceChildren(which.options[0], ...Object.entries(set?.boxes ?? {}).map(([k, name]) => { const o = el('option', '', name); o.value = k; return o; })); which.value = ''; }
// Only a set we know fills the box, also one that has left the shelves. Its words come from our own data, never from the address.
function hold(id, boxId) {
  const r = rows.find((x) => x.id === id); $('#not-that').hidden = !!r; form.hidden = false; $('#request-sent').hidden = true;
  if (!r) { title(); land(lines, 'center'); return; }
  const { name, boxes } = sets[id], b = Object.hasOwn(boxes, boxId ?? '') ? boxes[boxId] : '', open = !b && Object.keys(boxes).length > 1, old = lines.value.trim() || inUse();
  const line = sure(b || GAMES[r.gameId] + ', ' + name + (open ? ', not sure which one' : ''));
  asked.set(line, b || name); if (!lines.value.split('\n').includes(line)) add(line); question(open ? { name, boxes, line, open: line } : null); game.value = old && game.value && game.value !== r.gameId ? 'other' : r.gameId;
  for (const f of [lines, game]) f.dispatchEvent(new Event('input', { bubbles: true })); // as if typed: an old mistake or refusal goes
  // The same card as on the shelf; one that has left it goes by its name alone. Without the mark: only the card on the shelf can travel.
  const c = $('[data-set="' + CSS.escape(id) + '"] .card')?.cloneNode(true), li = el('li'); if (c) { delete c.dataset.card; li.dataset.set = id; li.append(c); }
  held.replaceChildren(...(c ? [li] : [])); land(head);
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="/shop/?hold="]'); if (a) { e.preventDefault(); const q = new URL(a.href).searchParams; hold(q.get('hold'), q.get('box')); } });

drawStock(); fresh.then(({ ok, data }) => { if (ok) drawSale(data.sales, today); checkTheme(); });
// Words from an address only fill the box, up to a full hand of them, and pick a game we know.
if (url.has('want')) {
  const all = url.getAll('want').slice(0, 7).map(oneLine).filter(Boolean).join('\n'), g = url.get('game'); if (all) add(all); if (!(inUse() && game.value) && [...game.options].some((o) => o.value === g)) game.value = g; title();
  for (const k of ['want', 'game']) url.delete(k); history.replaceState(null, '', location.pathname + (url + '' && '?' + url) + location.hash); land(head);
}
if (url.has('hold')) hold(url.get('hold'), url.get('box'));
first = 'auto';
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
