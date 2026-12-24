// Picks a drawing and an ink for a card. The drawings live in art.svg: s- full scenes, g- grounds, i- small suits.
import { LESSON } from './nights.js';

const NS = 'http://www.w3.org/2000/svg', FILE = '/img/art.svg#';
// Magic nights go by their title, first match wins. Every other game has one suit.
const TITLES = [['book', LESSON], ['crown', /\b(c?edh|commander)\b/i], ['glass', /pre-?modern/i], ['coin', /pauper/i], ['head', /legacy|old-heads|vintage/i], ['pack', /draft|sealed|pre-?release|fnm/i], ['banner', /standard|showdown|modern|pioneer/i]];
const GAMES = { magic: 'hat', pokemon: 'beast', 'one-piece': 'ship', riftbound: 'rift', hololive: 'mic', tabletop: 'die', dnd: 'd20', other: 'fan' };
const INKS = { crown: ['blue', 'red'], pack: ['orange', 'blue'], banner: ['jade', 'yellow'], coin: ['lime', 'jade'], glass: ['red', 'yellow'], head: ['yellow', 'lime'], book: ['yellow', 'red'],
  hat: ['orange', 'blue'], beast: ['jade', 'yellow'], ship: ['red', 'yellow'], rift: ['lime', 'jade'], mic: ['blue', 'lime'], die: ['jade', 'lime'], d20: ['red', 'orange'], fan: ['lime', 'blue'] };

export const suitOf = (e) => (e.game && e.game !== 'magic' ? GAMES[e.game] ?? 'fan' : TITLES.find(([, re]) => re.test(e.title ?? ''))?.[0] ?? 'hat');
export const suitOfGame = (g) => GAMES[g] ?? 'fan';
// What the filter on Events and a day's line on Home call them.
export const SUITS = { crown: 'Commander', pack: 'Draft', banner: 'Standard', coin: 'Pauper', glass: 'Premodern', book: 'Academy', head: 'Legacy', hat: 'Magic', beast: 'Pokemon', ship: 'One Piece', rift: 'Riftbound', mic: 'Hololive', die: 'Tabletop', d20: 'D&D', fan: 'Other' };
// First ink nobody next to it is using; then its second; then any that is free.
export const inkFor = (suit, taken = []) => [...INKS[suit], 'orange', 'blue', 'lime', 'yellow', 'red', 'jade'].find((k) => !taken.includes(k));
// The ground a game's sets stand on; Shop's shelves in this order. A set's card has another ink, or it looks like an empty frame.
export const INK = { magic: 'blue', pokemon: 'yellow', 'one-piece': 'red', riftbound: 'lime', hololive: 'orange' }, gameInk = (g) => INK[g] ?? 'jade';
const CARDS = { magic: 'orange', pokemon: 'red', 'one-piece': 'yellow', riftbound: 'blue', 'mtg-star-trek': 'night', 'mtg-nauctis': 'jade' };
export const releaseInk = (r) => CARDS[r.id] ?? CARDS[r.gameId] ?? 'lime';
// The suits on a night, the rarest first: a championship or cEDH, a fee, the others, plain Commander.
export function suitsOf(events) {
  const rank = (e) => (/championship|cedh/i.test(e.title) ? 0 : suitOf(e) === 'crown' ? 3 : e.fee_cents > 0 ? 1 : 2);
  return [...new Set(events.filter((e) => !e.cancelled).sort((a, b) => rank(a) - rank(b)).map(suitOf))];
}
// The signs of a day, six at most: the kind chosen, then the crown, which Visit tells people to look for. Neither is the one left out.
export function signsOf(events, fits = () => true) {
  const rank = (s) => !events.some((e) => suitOf(e) === s && fits(e)) * 2 + (s !== 'crown');
  return suitsOf(events).sort((a, b) => rank(a) - rank(b)).slice(0, 6);
}
// One scene a card, for the first suit. n = cards of this week that show it already: crown and pack have a second drawing.
export function scene(events, n = 0) {
  const [s] = suitsOf(events); if (!s) return [['s-open']];
  const champ = events.some((e) => !e.cancelled && suitOf(e) === s && /championship/i.test(e.title));
  return [['s-' + s + (champ && ['crown', 'coin'].includes(s) ? '-champ' : n % 2 && ['crown', 'pack'].includes(s) ? '-b' : '')]];
}
export function draw(svg, [[id]]) {
  const u = document.createElementNS(NS, 'use'); u.setAttribute('href', FILE + id); u.setAttribute('width', 340); u.setAttribute('height', 340);
  svg.setAttribute('viewBox', '0 0 340 490'); svg.replaceChildren(u);
}
export function icon(id) { const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', FILE + 'i-' + id); s.append(u); return s; }
