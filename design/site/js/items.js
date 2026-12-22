// Rows of the store's own list, and what to say when there are none. Used by Shop, a product page and Singles.
import { el } from './cards.js';
import { money } from './nights.js';
export const CONDS = { NM: 'Near mint', LP: 'Light play', MP: 'Medium play', HP: 'Heavy play', DMG: 'Damaged' };
export const price = (i) => (!i.qty ? 'Sold out' : i.price_cents ? money(i.price_cents) : 'Ask at the counter');
export const left = (i) => (i.qty ? i.qty + ' here' : '');
export function itemRow(i) { const li = el('li', i.qty ? '' : 'gone'), what = el('span', 'what'); what.append(el('span', 'name', i.name)); if (i.set_name) what.append(el('small', '', i.set_name)); li.append(what, el('span', i.qty && i.price_cents ? 'cost' : 'cost words', price(i)), el('span', 'left', left(i))); return li; }
// A link when "to" is an address, a button when it is something to do.
export function go(cls, text, to) { const b = el(typeof to === 'string' ? 'a' : 'button', cls, text); if (typeof to === 'string') b.href = to; else { b.type = 'button'; b.addEventListener('click', to); } return b; }
export function none(title, text, ...acts) { const n = el('div', 'none'); n.append(el('b', '', title), el('p', '', text), ...acts); return n; }
export function bones(n = 5) { const u = el('ul', 'bones'); u.append(...Array.from({ length: n }, () => el('li'))); return u; }
