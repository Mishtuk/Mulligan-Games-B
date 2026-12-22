// Rows of the store's own list, and what to say when there are none. Used by Shop, a set's page and Singles.
import { el } from './cards.js';
import { GAMES, money } from './nights.js';

export const price = (i) => (!i.qty ? 'Sold out' : i.price_cents ? money(i.price_cents) : 'Ask at the counter');
export const left = (i) => (i.qty ? i.qty + ' here' : '');
export function itemRow(i) { const li = el('li', i.qty ? '' : 'gone'), what = el('span', 'what'); what.append(el('span', 'name', i.name)); if (i.set_name) what.append(el('small', '', i.set_name)); li.append(what, el('span', i.qty && i.price_cents ? 'cost' : 'cost words', price(i)), el('span', 'left', left(i))); return li; }
// A link when "to" is an address, a button when it is something to do.
export function go(cls, text, to) { const b = el(typeof to === 'string' ? 'a' : 'button', cls, text); if (typeof to === 'string') b.href = to; else { b.type = 'button'; b.addEventListener('click', to); } return b; }
export function none(title, text, ...acts) { const n = el('div', 'none'); n.append(el('b', '', title), el('p', '', text), ...acts); return n; }
export function bones(n = 5) { const u = el('ul', 'bones'); u.append(...Array.from({ length: n }, () => el('li'))); return u; }
// Typed words that came in an address: one line, at most 100 letters. They only ever fill a field.
export const oneLine = (s) => (s ?? '').replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, 100);

export const WEAR = { NM: 'near mint', LP: 'light play', MP: 'medium play', HP: 'heavy play', DMG: 'damaged' };
export const HOLD = 'Hold one: '; // a line in the box on Shop that starts like this asks for something to be put aside
// One card as a line of the want list. The box takes 100 letters: the set is shortened first, then whole facts go. The name is never cut, so one too long for "Hold one: " goes alone.
export function askLine(i) {
  const f = [GAMES[i.game], oneLine(i.name), oneLine(i.set_name), WEAR[i.cond], i.foil && 'foil'], say = () => (i.qty ? HOLD : '') + f.filter(Boolean).join(', ');
  const room = f[2].length - (say().length - 100); if (room < f[2].length) f[2] = room > 3 ? f[2].slice(0, room - 1).trimEnd() + '…' : '';
  for (const k of [0, 4, 3]) if (say().length > 100) f[k] = '';
  return say().length > 100 ? f[1] : say();
}
// The hand as one request: a line for each card, and their game.
export const askHref = (hand) => '/shop/?' + new URLSearchParams([...hand.map((i) => ['want', askLine(i)]), ['game', hand.some((i) => i.game !== hand[0].game) ? 'other' : hand[0].game]]);
