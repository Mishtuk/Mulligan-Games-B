// Picks a drawing and an ink for a card. The drawings live in art.svg: s- full scenes, o- single objects, g- grounds, i- small suits.
const NS = 'http://www.w3.org/2000/svg', FILE = '/design/site/art.svg#';
// Magic nights are told apart by their title, first match wins. Every other game has one suit of its own.
const TITLES = [['book', /academy|learn|teach|workshop|beginner/i], ['crown', /\b(c?edh|commander)\b/i], ['glass', /pre-?modern/i], ['coin', /pauper/i], ['head', /legacy|old-heads|vintage/i], ['pack', /draft|sealed|pre-?release|fnm/i], ['banner', /standard|showdown|modern|pioneer/i]];
const GAMES = { magic: 'hat', pokemon: 'beast', 'one-piece': 'ship', riftbound: 'rift', hololive: 'mic', tabletop: 'die', dnd: 'd20', other: 'fan' };
const INKS = { crown: ['blue', 'red'], pack: ['orange', 'blue'], banner: ['jade', 'yellow'], coin: ['lime', 'jade'], glass: ['red', 'yellow'], head: ['yellow', 'orange'], book: ['yellow', 'red'],
  hat: ['orange', 'blue'], beast: ['jade', 'yellow'], ship: ['red', 'blue'], rift: ['lime', 'jade'], mic: ['blue', 'orange'], die: ['jade', 'lime'], d20: ['red', 'orange'], fan: ['lime', 'red'] };
// What the ground turns into under the drawing, where the paper panel starts.
const FLOOR = { 's-crown-b': 'g', 's-pack': 'g', 's-pack-b': 'g', 's-coin': 'd', 's-coin-champ': 'g', 's-book': 'g', 's-hat': 'g', 's-die': 'l', 's-open': 'd', 's-closed': 'd', 'g-rays': 'g', 'g-sun': 'd', 'g-split': 'g' };

export const suitOf = (e) => (e.game && e.game !== 'magic' ? GAMES[e.game] ?? 'fan' : TITLES.find(([, re]) => re.test(e.title ?? ''))?.[0] ?? 'hat');
export const suitOfGame = (g) => GAMES[g] ?? 'fan';
// First ink nobody next to it is using; then its second; then any that is free.
export const inkFor = (suit, taken = []) => [...INKS[suit], 'orange', 'blue', 'lime', 'yellow', 'red', 'jade'].find((k) => !taken.includes(k));
// The suits on a night, once each, the one to shout about first: a night with a fee beats open play, anything beats another crown.
export function suitsOf(events) {
  const live = events.filter((e) => !e.cancelled), rank = (e) => (e.fee_cents > 0 ? 0 : 2) + (suitOf(e) === 'crown' ? 1 : 0);
  return [...new Set([...live].sort((a, b) => rank(a) - rank(b)).map(suitOf))];
}

// Layers: [symbol, x, y, size, turn], back to front, on a 340 square whose top left corner belongs to the date.
const two = [
  (a, b) => [['g-rays'], ['o-' + a, 106, 132, 192, -4], ['o-' + b, 126, -4, 156, 4]],
  (a, b) => [['g-sun'], ['o-' + b, 100, 12, 206, -7], ['o-' + a, 208, 118, 138, 13]],
  (a, b) => [['g-split'], ['o-' + b, 186, 8, 146, 9], ['o-' + a, 88, 88, 180, -9]],
];
export function layers(events, n = 0) {
  const s = suitsOf(events), champ = events.some((e) => /championship/i.test(e.title ?? ''));
  if (!s.length) return [['s-open']];
  if (s.length === 1) return [['s-' + s[0] + (champ && ['crown', 'coin'].includes(s[0]) ? '-champ' : n % 2 && ['crown', 'pack'].includes(s[0]) ? '-b' : '')]];
  if (s.length === 2) return two[n % 3](...s);
  if (s.length === 3) return [['g-stage'], ['o-' + s[1], 92, 70, 104, -9], ['o-' + s[2], 236, 62, 100, 9], ['o-' + s[0], 154, 22, 124, 2]];
  if (s.length === 4) return [['g-table'], ['o-' + s[1], 98, 8, 104, -8], ['o-' + s[2], 236, 6, 104, 9], ['o-' + s[3], 84, 128, 124, -6], ['o-' + s[0], 156, 34, 130, 3]];
  return [['g-rays'], ['o-' + s[4], 96, -6, 92, -12], ['o-' + s[3], 252, -4, 94, 13], ['o-' + s[1], 100, 74, 104, -8], ['o-' + s[2], 238, 76, 104, 9], ['o-' + s[0], 158, 10, 124, 2]];
}
export function draw(svg, list) {
  svg.setAttribute('viewBox', '0 0 340 490');
  svg.replaceChildren(rect(list[0][0]), ...list.map(([id, x = 0, y = 0, size = 340, turn = 0]) => {
    const u = document.createElementNS(NS, 'use'); u.setAttribute('href', FILE + id); u.setAttribute('width', size); u.setAttribute('height', size);
    u.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + turn + ' ' + size / 2 + ' ' + size / 2 + ')'); return u; }));
}
function rect(id) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('y', 338); r.setAttribute('width', 340); r.setAttribute('height', 160); r.setAttribute('class', 'floor-' + (FLOOR[id] ?? 'k')); return r; }
export function icon(id) { const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', FILE + 'i-' + id); s.append(u); return s; }
