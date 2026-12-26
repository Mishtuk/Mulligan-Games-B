// Shop: shelves by game, what the store has typed in, and the want list that also asks for a set.
import { stock } from './api.js';
import { el } from './cards.js';
import { startForm } from './forms.js';
import { HOLD, bones, go, itemRow, none, oneLine } from './items.js';
import { dateText, dayParts } from './nights.js';
import { isOut, shownReleases } from './releases.js';
import { $, $$, fresh, read, today } from './shell.js';
import { checkTheme, news, swap } from './theme.js';
import { drawSale } from './week.js';

const rows = read('releases-data'), sets = read('sets-data'), shown = shownReleases(rows, today), url = new URLSearchParams(location.search);
const GAMES = Object.fromEntries([...$('#f-game').options].slice(1).map((o) => [o.value, o.textContent]));
Object.assign($('.find'), { method: 'get', action: '/shop/singles/' }); // the preview takes both off every form

/* ---------- shelves: what is out first, then what comes next. The cards are in the page as built ---------- */
const say = (date) => dateText(dayParts(date));
for (const shelf of $$('.shelf')) {
  const list = shown.filter((r) => r.gameId === shelf.dataset.game && shelf.querySelector('[data-set="' + r.id + '"]')); shelf.hidden = $('.picks [href="#' + shelf.id + '"]').hidden = !list.length;
  shelf.querySelector('.goods').replaceChildren(...list.map((r) => { const li = shelf.querySelector('[data-set="' + r.id + '"]');
    li.querySelector('.date').textContent = isOut(r.releaseDate, today) ? 'Out now' : 'Out ' + say(r.releaseDate); return li; }));
}

/* ---------- at the counter now ---------- */
const box = $('#now');
async function drawStock() {
  box.replaceChildren(el('p', '', 'Getting the list.'), bones()); box.ariaBusy = 'true';
  const { ok, data } = await stock(); box.ariaBusy = null; news(() => {
  if (!ok) { box.replaceChildren(none('The list did not load', 'Try once more, or ask at the counter.', go('btn dark', 'Try again', drawStock))); return; }
  const items = data.items.filter((i) => i.kind !== 'single'), singles = data.items.length - items.length, find = go('all', singles ? 'See ' + singles + (singles === 1 ? ' single' : ' singles') : 'Search singles', '/shop/singles/');
  if (!items.length) { box.replaceChildren(none('Ask what is on the shelf', 'Nothing is written up here yet. Come and look, or write down below what you are after.', go('btn dark', 'Write a list', '#want'), ...(singles ? [find] : []))); return; }
  const groups = new Map([...Object.values(GAMES), 'Everything else'].map((name) => [name, []])); // in the order of the shelves, the rest last
  for (const i of items.sort((a, b) => (b.qty > 0) - (a.qty > 0))) groups.get(i.kind === 'other' ? 'Everything else' : GAMES[i.game]).push(i);
  box.replaceChildren(...[...groups].filter(([, list]) => list.length).map(([name, list]) => { const s = el('section', 'lot'), ul = el('ul'); s.append(el('h3', '', name), ul); ul.append(...list.map(itemRow)); return s; }), find);
  checkTheme(); });
}

/* ---------- want list, and asking for a set or for cards from Singles ---------- */
// The page above gets shorter or longer when the list, the pictures and the fonts arrive. Until the visitor does something, the place we sent them to stays where it was.
let aim = null; new ResizeObserver(() => aim?.('instant')).observe($('.page')); for (const t of ['wheel', 'pointerdown', 'keydown']) addEventListener(t, () => { aim = null; }, { passive: true });
let first = 'instant'; // somebody who comes for the form does not see the page go by
function land(n, block = 'start') {
  const early = page.matches('.asks');
  // Somebody who came for the form has it on the screen already, and maybe in use: the shelves come in below it, so it stays where it is.
  if (early) { $('#want').after(...$$('.shop-top, .shelves, .counter')); page.classList.remove('asks'); }
  if (!inUse()) n.focus({ preventScroll: true }); if (early) return;
  aim = (behavior) => n.scrollIntoView({ block, behavior }); aim('instant');
}
const page = document.documentElement, inUse = () => first === 'instant' && form.contains(document.activeElement); // somebody was faster than this script: what they typed and where they are stays, and our lines go above it
function add(text) { if (inUse() && document.activeElement === lines) lines.setRangeText(text + '\n', 0, 0, 'preserve'); else { const old = lines.value.trimEnd(); lines.value = (old ? old + '\n' : '') + text; } }

const form = $('#request'), lines = $('#f-cards'), game = $('#f-game'), send = $('#request [type=submit]'), head = $('#want-h'), held = $('.held'), asked = new Map(), which = $('#f-which'); // the line we wrote for a set, and what it is called
let mine = null; // the last set asked for, while the question which of its products it is stands above the lines
const sure = (text) => (HOLD + text).replaceAll('‑', '-'); // the page's hyphen does not break, but nobody can type it in a search
const WORDS = [head.dataset.was ?? head.textContent, send.textContent, $('#request-sent button').textContent];
// What the lines ask for. A set goes by its name in our own data, also with a word written after it; every other line that asks to hold is a card, and cards are only counted.
function count(text) {
  const all = text.split('\n').map((l) => l.trim()).filter(Boolean), holds = all.filter((l) => l.startsWith(HOLD)), names = holds.map((l) => asked.get(l) ?? asked.get([...asked.keys()].filter((k) => l.startsWith(k + ' ') || l.startsWith(k + ',')).pop()));
  return { n: all.length, holds: holds.length, sets: [...new Set(names.filter(Boolean))], cards: names.filter((x) => !x).length };
}
// Head and button go by the lines in the box, and follow them. Of several sets the head names the one pressed last, whose card and question stand there: its line may be further up.
function title() {
  const { n, holds, sets, cards } = count(lines.value), all = holds > 0 && holds === n, now = asked.get(steps[step]?.line); if (!sets.length) { held.replaceChildren(); page.classList.remove('short'); }
  if (sets.length) head.replaceChildren('Ask us to hold ', el('span', '', sets.includes(now) ? now : sets.at(-1))); else head.textContent = !all ? WORDS[0] : cards === 1 ? 'Ask us to hold this card' : 'Ask us to hold these ' + cards + ' cards';
  send.textContent = !all ? WORDS[1] : holds === 1 ? 'Ask us to hold it' : 'Ask us to hold them';
}
lines.addEventListener('input', title);
which.addEventListener('change', () => swap(() => { // only the line we wrote follows. Changed or gone, it is the visitor's, and a new one is added
  const { name, boxes, line } = mine, b = boxes[which.value], next = b ? sure(b) : mine.open, all = lines.value.split('\n'), i = all.indexOf(line);
  asked.set(next, b ?? name); mine.line = next; mine.pick = which.value; picture(mine.r, which.value); if (i < 0) add(next); else { all[i] = next; lines.value = all.join('\n'); } lines.dispatchEvent(new Event('input', { bubbles: true }));
}));
startForm(form, { reset() { asked.clear(); steps.length = 0; question(null); title(); }, done({ data }) {
  const { n, holds, sets, cards } = count(data.get('cards')), rest = n - holds;
  $('#request-sent button').textContent = holds ? 'Ask for another' : WORDS[2];
  return holds ? ['We have your request', [...sets, cards && (cards === 1 ? '1 card' : cards + ' cards')].filter(Boolean).join(' and ') + ', with ' + data.get('email') + '.', rest && (rest === 1 ? '1 more line is' : rest + ' more lines are') + ' on your want list.',
    'Not held yet: ' + (holds === 1 ? 'it is' : 'they are') + ' yours once somebody at the store says so.', 'Heard nothing? Message us on Instagram before you make a trip, or ask at the counter.'].filter(Boolean)
    : ['We have your list', (n === 1 ? '1 line' : n + ' lines') + ', with ' + data.get('email') + '.', 'Nobody has checked the shelf yet.', 'Heard nothing? Message us on Instagram before you make a trip, or ask at the counter.'];
} });

function question(set) { mine = set; page.classList.toggle('which', !!set); which.replaceChildren(which.options[0], ...Object.entries(set?.boxes ?? {}).map(([k, name]) => { const o = el('option', '', name); o.value = k; return o; })); which.value = ''; }
// The same card as on the shelf; one that has left it goes by its name alone. Its photo shows one box: with another one chosen the card stands there as drawn. Without the mark: only the card on the shelf can travel.
function picture(r, b) {
  const c = $('.shelves [data-set="' + CSS.escape(r.id) + '"] .card')?.cloneNode(true), li = el('li'); held.replaceChildren(...(c ? [li] : [])); if (!c) return;
  if (r.product && b && b !== sets[r.id].photo) { $('.cut-out', c).remove(); c.className = c.className.replace(/boxcard.*/, 'nopic unboxed'); $('.art', c).setAttribute('viewBox', '0 0 340 490'); $('.art use', c).setAttribute('href', '/img/art.svg#' + sets[r.id].art); }
  delete c.dataset.card; li.dataset.set = r.id; li.append(c);
}
// What we know already is out of sight, until the visitor wants to add to it.
$('.add button').addEventListener('click', () => swap(() => { page.classList.remove('short'); lines.focus(); lines.setSelectionRange(lines.value.length, lines.value.length); }));
// Each press is a step in the browser's history: where we are among them, and what each one asked for, { r, name, boxes, line, open, pick }, with the game before (was) and after it (game).
let step = history.state?.n ?? 0; const steps = [];
// Only a set we know fills the box, also one that has left the shelves. Its words come from our own data, never from the address.
function hold(id, boxId, stay) { // stay: written down without going to the form
  if (form.hidden) { lines.value = ''; asked.clear(); steps.length = 0; } // sent: the store has those lines already
  const r = rows.find((x) => x.id === id); $('#not-that').hidden = !!r; form.hidden = false; $('#request-sent').hidden = true;
  if (!r) { title(); if (!stay) land(lines, 'center'); return; }
  const { name, boxes } = sets[id], b = Object.hasOwn(boxes, boxId ?? '') ? boxes[boxId] : '', open = !b && Object.keys(boxes).length > 1, old = lines.value.trim() || inUse();
  const line = sure(b || GAMES[r.gameId] + ', ' + name + (open ? ', not sure which one' : ''));
  const has = (l) => lines.value.split('\n').includes(l), same = steps.slice(0, step).find((s) => s?.r === r && (!b || s.line === line) && has(s.line)), was = game.value; asked.set(line, b || name); if (!same && !has(line)) add(line); game.value = old && was && was !== r.gameId ? 'other' : r.gameId;
  show(steps[step] = same || { r, name, boxes, line, open: open && line, pick: b ? boxId : '', was, game: game.value }); if (!stay) land(head); // the same set again is the same request, also with its answer
}
function typed() { for (const f of [lines, game]) f.dispatchEvent(new Event('input', { bubbles: true })); } // as if typed: an old mistake or refusal goes
// Heading, question, card and what is out of sight, for one request.
function show(s) { question(s.open ? s : null); which.value = s.open ? s.pick : ''; page.classList.toggle('short', lines.value.trim() === s.line); typed(); picture(s.r, s.pick); }
// Back: our line leaves the list, unless an earlier step asked for the same or the visitor changed it (kept), and the game is what it was.
function undo(s, n) {
  if (!s || steps.indexOf(s) < n) return; const all = lines.value.split('\n'); s.kept = !all.includes(s.line); if (s.kept) return;
  lines.value = all.filter((l) => l !== s.line).join('\n'); if (game.value === s.game) game.value = s.was;
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="/shop/?hold="]'); if (a) { e.preventDefault(); history.replaceState({ n: step, at: a.href, y: a.getBoundingClientRect().top }, ''); steps.length = ++step; history.pushState({ n: step }, '', a.href); swap(() => holdFrom(a)); } });
const holdFrom = (a, stay) => { const q = new URL(a.href).searchParams; hold(q.get('hold'), q.get('box'), stay); };
// Back takes a request out again and leaves the form as the one before it had it, and returns to the shelf, also while the page still glides, with the focus on the link that was pressed. Forward asks again. A link to a part of the page has no state.
addEventListener('popstate', ({ state }) => { if (!state) { aim = null; return; } swap(() => {
  aim = null; const { n } = state, from = step, a = n < from && $$('.shelf .all').find((x) => x.href === state.at);
  while (step < n) { const s = steps[++step]; if (s?.kept && lines.value.trim()) land(head); else { if (step === n) holdFrom(location); else if (s) hold(s.r.id, s.open ? '' : s.pick, true); if (s?.open && s.pick) { which.value = s.pick; which.dispatchEvent(new Event('change')); } } }
  const left = steps.slice(n + 1, from + 1).filter(Boolean); while (step > n) { if (!form.hidden) undo(steps[step], step); step--; }
  if (left.length && !form.hidden && !left.some((s) => s.kept)) { // after "Ask for another" nothing of ours is left, and what was sent is not asked for again
    if (!steps[n] && new URLSearchParams(location.search).has('hold')) holdFrom(location, true); // the page was read again in between
    else if (steps[n] && count(lines.value).sets.length) show(steps[n]); else { question(null); held.replaceChildren(); typed(); }
  }
  if (a) requestAnimationFrame(() => { a.focus({ preventScroll: true }); scrollTo({ top: scrollY + a.getBoundingClientRect().top - state.y, behavior: 'instant' }); }); // after the browser has gone to the old place, where the shelf no longer is once the page was read again, and to the #part in the address, which takes the focus away
  else if (aim) requestAnimationFrame(() => { scrollBy({ top: -1, behavior: 'instant' }); aim?.('instant'); }); // Forward: the browser glides to the old place too, and that was the shelf. Who stands at the form already does not stop it without the step aside
}); });

drawStock(); fresh.then(({ ok, data }) => { if (ok) drawSale(data.sales, today); checkTheme(); });
// Words from an address only fill the box, up to a full hand of them, and pick a game we know.
if (url.has('want')) {
  const all = url.getAll('want').slice(0, 7).map(oneLine).filter(Boolean).join('\n'), g = url.get('game'); if (all) add(all); if (!(inUse() && game.value) && [...game.options].some((o) => o.value === g)) game.value = g; title();
  for (const k of ['want', 'game']) url.delete(k); history.replaceState(null, '', location.pathname + (url + '' && '?' + url) + location.hash); land(head);
}
if (url.has('hold')) hold(url.get('hold'), url.get('box'));
first = 'auto';
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
