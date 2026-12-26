// Singles: the whole list comes once and is searched here, in the page. The cards you pick stand in your hand and go to Shop's form together. The hand is stored nowhere.
import { stock } from './api.js';
import { gameInk, icon, suitOfGame } from './art.js';
import { el, link } from './cards.js';
import { WEAR, askHref, bones, go, left, none, oneLine, price } from './items.js';
import { $, $$ } from './shell.js';
import { checkTheme, swap } from './theme.js';

const STEP = 50, MOST = 7, ART = '/img/art.svg#';
const look = $('#look'), box = $('#cards'), q = $('#q'), tally = $('#tally'), url = new URLSearchParams(location.search), buttons = $$('.picks button');
// Any letter case, without accents, and the straight apostrophe for the curly one a phone types.
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase();
let all = null, show = STEP, game = buttons.some((b) => b.dataset.game === url.get('game')) ? url.get('game') : '', timer = 0;
if (!q.value) q.value = oneLine(url.get('q')); look.method = 'get'; // typed before this file was here: that stays. "get": // the preview takes it off every form
for (const b of buttons) { b.ariaPressed = b.dataset.game === game; b.addEventListener('click', () => { game = b.dataset.game; show = STEP; swap(() => { for (const x of buttons) x.ariaPressed = x === b; draw(); }); }); }
q.addEventListener('input', () => { show = STEP; draw(); });
look.addEventListener('submit', (e) => { if (look.className === 'bare') return; e.preventDefault(); $('#found').scrollIntoView(); });
// With no singles on the list a search finds nothing, so the same field writes on the want list instead.
// No #want here: ?want= already goes there, and the browser's own jump would take the focus away.
function bare() { look.className = 'bare'; look.action = '/shop/'; q.name = 'want'; q.enterKeyHint = 'go'; tally.textContent = ''; box.replaceChildren(none('No singles are listed yet.', 'Tell us the card you want.')); checkTheme(); }

// The typed name travels in a small form, so it is only ever a value, never part of a link. It says "get" itself: the preview turns every form in the page into one that sends nothing.
function want(name) { const f = el('form'), b = el('button', 'btn dark', name ? 'Put it on my want list' : 'Write a want list'); f.action = '/shop/'; f.method = 'get';
  for (const [k, v] of [['want', name], ['game', game]]) { const h = el('input'); h.type = 'hidden'; h.name = k; h.value = v; f.append(h); } f.append(b); return f; }

/* ---------- the hand: the last card stands there whole, the row it came from lies open on a phone ---------- */
const mine = $('#mine'), fan = $('.fan'), start = $('.start'), ask = $('.ask'), hand = []; let open = null;
new IntersectionObserver((seen) => document.body.classList.toggle('at-foot', seen.at(-1).isIntersecting), { rootMargin: '0px 0px -60px' }).observe($('.foot-bar')); // the strip ends where the foot begins: from there on the sun button goes down to its usual place
const copy = (id) => $(id).content.cloneNode(true), inkOf = (i) => gameInk(i.game);
function tell(n, text) { if (text) n.textContent = text; else n.remove(); }
function cost(n, i) { n.textContent = price(i); n.classList.toggle('words', !i.price_cents); }
function facts(i, inRow) {
  const f = copy('#facts-t'), back = $('.put-back', f);
  if (WEAR[i.cond]) $('.worn', f).setAttribute('href', ART + 'w-' + i.cond.toLowerCase()); else $('.wear', f).remove();
  tell($('.from', f), i.set_name); tell($('.cond', f), WEAR[i.cond] && 'Wear: ' + WEAR[i.cond]); tell($('.how-many', f), [inRow && i.foil && 'Foil', left(i)].filter(Boolean).join(', ')); // the card has a star for the foil
  back.ariaLabel = 'Put ' + i.name + ' back'; back.addEventListener('click', (e) => swap(() => putBack(i, e))); return f;
}
function card(i, how) {
  const c = copy('#picked-t').firstElementChild, suit = suitOfGame(i.game), b = $('.pick', c); c.className = 'card ink-' + inkOf(i) + ' ' + how;
  $('.suit use', c).setAttribute('href', ART + 'i-' + suit); $('.pips', c).append(icon(suit)); cost($('.price', c), i); if (!i.price_cents) $('.price', c).replaceChildren('Ask', el('span', '', ' at the counter')); // tucked, the strip has room for "Ask"
  $('.name', c).append(el('span', '', i.name.replace(/\.(?=\p{Lu})/gu, '.' + String.fromCharCode(8203)))); // "Monkey.D.Luffy" may break after a point
  if (!i.foil) $('.foil', c).remove(); $('.txt', c).append(facts(i)); b.textContent = 'Show ' + i.name + ', ' + price(i);
  b.addEventListener('click', () => swap(() => { const was = open; hand.push(...hand.splice(hand.indexOf(i), 1)); open = i; c.classList.remove('drawn', 'turned'); fan.append(c); mark(was); mark(i); update(); $('.put-back', c).focus({ preventScroll: true }); }));
  return c;
}
// A row says whether its card is in the hand. The link after it is for the keyboard: from a picked card straight to the button, not past the rest of the list.
function mark(i) {
  if (!i?.row) return; const r = i.row, on = hand.includes(i), take = $('.take', r); r.classList.toggle('picked', on); r.classList.toggle('open', i === open); take.ariaPressed = on;
  $('.opened', r)?.remove(); $('.to-hand', r)?.remove(); if (!on) return;
  const a = link('#mine', 'Your hand', 'to-hand'); a.addEventListener('click', (e) => { e.preventDefault(); ask.focus(); }); take.after(a);
  if (i === open) { const d = el('td', 'opened'); d.role = 'cell'; d.append(facts(i, true)); r.append(d); }
}
// What stands around the hand, and the size its name fits in. full = somebody tried an eighth.
function update(full) {
  const n = hand.length, note = $('.note', mine), first = !n && !!$('tbody', box);
  for (const x of [$('.how-to'), $('.first-pick', start), $('.up-to')]) x.hidden = !first;
  if (full) note.textContent = 'Seven is a full hand. Put one back to pick another.'; note.hidden = !full; /* the words stay while it folds away */
  $('.count', mine).textContent = n + (n === 1 ? ' card' : ' cards'); ask.hidden = !n;
  if (n) { ask.textContent = 'Ask us to hold ' + (n > 1 ? 'them' : 'it'); ask.href = askHref(hand); }
  fit(); checkTheme();
}
function fit() { const n = $('.card:last-child .name', fan); if (n) for (let f = 1; f < 9; f++) { n.className = 'name f' + f; if (n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1) break; } }
document.fonts.ready.then(fit); addEventListener('resize', fit);
// The row under your finger stays there while rows above it open and close.
function steady(i, change) { const top = () => (i.row?.isConnected ? i.row.getBoundingClientRect().top : 0), was = top(); change(); scrollBy({ top: top() - was, behavior: 'instant' }); }
const say = (i, what) => { $('#said').textContent = i.name + ' ' + what + ', ' + hand.length + ' in your hand.'; };
function pick(i) {
  if (hand.length === MOST) { update(true); $('#said').textContent = $('.note', mine).textContent; return; }
  steady(i, () => { const was = open; hand.push(i); open = i; i.card = card(i, hand.length > 1 ? 'drawn' : 'turned'); if (hand.length > 1) fan.append(i.card); else start.replaceWith(i.card); mark(was); mark(i); update(); });
  say(i, 'picked'); if ($('.opened', i.row).offsetHeight) i.row.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
function putBack(i, e) {
  if (!hand.includes(i)) return; // pressed twice before the page changed
  steady(i, () => { hand.splice(hand.indexOf(i), 1); if (open === i) open = null; if (hand.length) i.card.remove(); else i.card.replaceWith(start); mark(i); update(); });
  say(i, 'put back'); if (!hand.length) $('#said').textContent = 'Your hand is empty.';
  (i.row.isConnected ? $('.take', i.row) : hand.length ? ask : q).focus({ preventScroll: e.detail > 0 }); // its row, unless a search has it out of the list; a mouse does not move the list
}

/* ---------- the list ---------- */
function row(i) {
  const r = i.row = copy('#single-t').firstElementChild, take = $('.take', r), from = [i.set_name, WEAR[i.cond], i.foil && 'foil'].filter(Boolean).join(', ');
  r.className = 'ink-' + inkOf(i) + (i.foil ? ' is-foil' : ''); $('.mini', r).append(icon(suitOfGame(i.game))); $('.name', r).textContent = i.name; tell($('.from', r), from && from[0].toUpperCase() + from.slice(1));
  cost($('.cost', r), i); $('.left', r).textContent = left(i); take.classList.toggle('long', i.name.length > 24); mark(i);
  r.addEventListener('click', (e) => { if (!e.target.closest('.opened, .to-hand')) swap(() => (hand.includes(i) ? putBack(i, e) : pick(i))); }); return r; // the whole row takes the card; the keyboard has the button in it
}
function table(rows) {
  const t = el('table', 'singles'), b = el('tbody'), h = el('thead'), hr = el('tr'); t.role = 'table'; b.role = h.role = 'rowgroup'; hr.role = 'row';
  for (const c of ['Card', 'Price', 'How many']) { const th = el('th', '', c); th.scope = 'col'; th.role = 'columnheader'; hr.append(th); }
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
  else box.replaceChildren(table(hits.slice(0, show)), ...(hits.length > show ? [go('btn dark', 'Show ' + Math.min(STEP, hits.length - show) + ' more', () => swap(() => { const at = show; show += STEP; draw(); const next = box.querySelectorAll('tbody tr')[at]; next.tabIndex = -1; next.focus({ preventScroll: true }); }))] : []));
  update();
}
async function load() {
  tally.textContent = 'Getting the list.'; box.replaceChildren(bones(8)); const { ok, data } = await stock(); swap(() => { mine.hidden = true;
  if (!ok) { look.className = ''; tally.textContent = ''; box.replaceChildren(none('The list did not load', 'What you typed is still there. Try once more, or ask at the counter.', go('btn dark', 'Try again', load))); return; }
  all = data.items.filter((i) => i.kind === 'single').map((i) => ({ ...i, find: plain(i.name + ' ' + i.set_name) })); if (!all.length) return bare(); look.className = ''; mine.hidden = false; draw(); });
}
load();
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
