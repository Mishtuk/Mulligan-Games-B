// Picks a drawing and an ink for a card. The drawings live in art.svg: s- full scenes, g- grounds, i- small suits.
const NS = 'http://www.w3.org/2000/svg', FILE = '/img/art.svg#';
// Magic nights go by their title, first match wins. Every other game has one suit.
const TITLES = [['book', /academy|learn|teach|workshop|beginner/i], ['crown', /\b(c?edh|commander)\b/i], ['glass', /pre-?modern/i], ['coin', /pauper/i], ['head', /legacy|old-heads|vintage/i], ['pack', /draft|sealed|pre-?release|fnm/i], ['banner', /standard|showdown|modern|pioneer/i]];
const GAMES = { magic: 'hat', pokemon: 'beast', 'one-piece': 'ship', riftbound: 'rift', hololive: 'mic', tabletop: 'die', dnd: 'd20', other: 'fan' };
const INKS = { crown: ['blue', 'red'], pack: ['orange', 'blue'], banner: ['jade', 'yellow'], coin: ['lime', 'jade'], glass: ['red', 'yellow'], head: ['yellow', 'orange'], book: ['yellow', 'red'],
  hat: ['orange', 'blue'], beast: ['jade', 'yellow'], ship: ['red', 'blue'], rift: ['lime', 'jade'], mic: ['blue', 'orange'], die: ['jade', 'lime'], d20: ['red', 'orange'], fan: ['lime', 'red'] };
// What the ground turns into under the drawing, where the paper panel starts.
const FLOOR = { 's-crown-b': 'g', 's-pack': 'g', 's-pack-b': 'g', 's-coin': 'd', 's-coin-champ': 'g', 's-book': 'g', 's-hat': 'g', 's-die': 'l', 's-open': 'd', 's-closed': 'd', 'g-rays': 'g' };

export const suitOf = (e) => (e.game && e.game !== 'magic' ? GAMES[e.game] ?? 'fan' : TITLES.find(([, re]) => re.test(e.title ?? ''))?.[0] ?? 'hat');
export const suitOfGame = (g) => GAMES[g] ?? 'fan';
// What the filter on Events and a day's line on Home call them.
export const SUITS = { crown: 'Commander', pack: 'Draft', banner: 'Standard', coin: 'Pauper', glass: 'Premodern', book: 'Academy', head: 'Legacy', hat: 'Magic', beast: 'Pokemon', ship: 'One Piece', rift: 'Riftbound', mic: 'Hololive', die: 'Tabletop', d20: 'D&D', fan: 'Other' };
// The filter on Events: one button for each kind of night that is on, the most frequent first. The build writes the first ones (events.astro), so they stand from the first frame.
export function suitIds(rows) {
  const count = {}; for (const e of rows) if (!e.cancelled) count[suitOf(e)] = (count[suitOf(e)] ?? 0) + 1;
  return Object.keys(SUITS).filter((s) => count[s]).sort((a, b) => count[b] - count[a]);
}
// First ink nobody next to it is using; then its second; then any that is free.
export const inkFor = (suit, taken = []) => [...INKS[suit], 'orange', 'blue', 'lime', 'yellow', 'red', 'jade'].find((k) => !taken.includes(k));
const gameInk = { magic: ['blue', 'orange'], pokemon: ['yellow', 'jade'], 'one-piece': ['red', 'blue'], riftbound: ['lime', 'jade'], hololive: ['orange', 'blue'] };
export const releaseInk = (r, left) => (gameInk[r.gameId] ?? ['jade', 'lime']).find((k) => k !== left);
// The suits on a night, the rarest first: a championship or cEDH, a fee, the others, plain Commander.
export function suitsOf(events) {
  const rank = (e) => (/championship|cedh/i.test(e.title) ? 0 : suitOf(e) === 'crown' ? 3 : e.fee_cents > 0 ? 1 : 2);
  return [...new Set(events.filter((e) => !e.cancelled).sort((a, b) => rank(a) - rank(b)).map(suitOf))];
}
// One scene a card, for the first suit. n = cards of this week that show it already: crown and pack have a second drawing.
export function scene(events, n = 0) {
  const [s] = suitsOf(events); if (!s) return [['s-open']];
  const champ = events.some((e) => !e.cancelled && suitOf(e) === s && /championship/i.test(e.title));
  return [['s-' + s + (champ && ['crown', 'coin'].includes(s) ? '-champ' : n % 2 && ['crown', 'pack'].includes(s) ? '-b' : '')]];
}
export function draw(svg, [[id]]) {
  const u = document.createElementNS(NS, 'use'); u.setAttribute('href', FILE + id); u.setAttribute('width', 340); u.setAttribute('height', 340);
  svg.setAttribute('viewBox', '0 0 340 490'); svg.replaceChildren(u, rect(id)); // the floor last: it hides the drawing's foot, where every shape is cut a little differently
}
function rect(id) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('y', 338); r.setAttribute('width', 340); r.setAttribute('height', 160); r.setAttribute('class', 'floor-' + (FLOOR[id] ?? 'k')); return r; }
export function icon(id) { const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', FILE + 'i-' + id); s.append(u); return s; }
