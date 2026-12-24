// The sets: which are out, coming or too old (90 days), and the set's card. Dates are YYYY-MM-DD, today is the store's. Events does not load this file.
import { releaseInk, suitOfGame } from './art.js';
import { card, el, pic } from './cards.js';
import { dateText, dayParts } from './nights.js';

const n = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5;
export const isOut = (d, t) => d <= t;
// The prerelease date to show: from the first news until the set is out, so also on the day itself.
export const preOf = (r, t) => (r.prereleaseDate && !isOut(r.releaseDate, t) ? r.prereleaseDate : null);
export const isStale = (d, t) => n(t) - n(d) > 90;
// Not too old; out now first (newest first), then coming (soonest first).
export const shownReleases = (rows, t) => rows.filter((r) => !isStale(r.releaseDate, t)).sort((a, b) => {
  const x = isOut(a.releaseDate, t), y = isOut(b.releaseDate, t);
  return x !== y ? (x ? -1 : 1) : x ? b.releaseDate.localeCompare(a.releaseDate) : a.releaseDate.localeCompare(b.releaseDate);
});

// The one Home shows beside the hand: the newest that is out and has a picture of its box. rows as shownReleases sorts them.
export const newest = (rows, t) => rows.find((r) => r.product && isOut(r.releaseDate, t));
// The box by its picture: only a wide one leaves the drawing in sight. A nearly square one hides it, and a tall one would stand before half of it.
const shape = ({ width: w, height: h }) => (w / h > 1.5 ? 'wide' : w / h < .8 ? 'tall' : '');
const SCENE = { 'mtg-star-trek': 's-planet', 'one-piece-st37-38': 's-decks', 'one-piece-eb06': 's-isle', 'one-piece-op19': 's-ship-b', 'hololive-bouncer-bound': 's-mic-b', 'hololive-volume-vortex': 'o-mic' }; // a set's own drawing, where the game's stands beside it or does not fit
// The set's card, for the build too (SetCard.astro): its classes and its drawing, the same wherever it stands. Rays stand behind a square or tall box or one large object.
export const RAYS = '43 59 272 392', OBJECT = { x: 58, y: 138, width: 290, height: 290 }, releaseArt = (r) => (r.product && shape(r.product) !== 'wide' ? 'g-rays' : SCENE[r.id] ?? (/sunken|deep|sea|ocean|tide/i.test(r.name) ? 's-deep' : 's-' + suitOfGame(r.gameId)));
export const releaseKind = (r, p = r.product) => (p ? ('boxcard ' + shape(p)).trim() : 'nopic') + (releaseArt(r)[0] === 's' ? '' : ' rays');
export const holdLink = (r, a = el('a', 'seat')) => { a.href = '/shop/?hold=' + encodeURIComponent(r.id) + '#hold-' + encodeURIComponent(r.id); a.replaceChildren('Ask us to hold one', el('span', 'vh', ', ' + r.name)); return a; };
export function releaseCard(r, today, _, pick = true) { // the callers still send an ink; releaseInk decides
  const { mon, dom } = dayParts(r.releaseDate), out = isOut(r.releaseDate, today), art = releaseArt(r), p = r.product;
  const c = card({ cls: releaseKind(r), ink: releaseInk(r), top: mon, big: dom, suits: [suitOfGame(r.gameId)], art: [[art[0] === 's' ? art : 'g-rays']], lead: r.headline, note: (out ? 'Out now. ' : 'Out ' + dateText(dayParts(r.releaseDate)) + '. ') + r.line,
    foot: holdLink(r), pick: pick && 'Pick up ' + r.name + ', ' + (out ? 'out now' : dateText(dayParts(r.releaseDate))) });
  if (art[0] !== 's') { const a = c.querySelector('.art'), u = a.firstChild; a.setAttribute('viewBox', RAYS); if (!p) { const o = u.cloneNode(); for (const [k, v] of Object.entries({ href: '/img/art.svg#' + art, ...OBJECT })) o.setAttribute(k, v); a.append(o); } }
  if (p) { const i = el('img', 'pic'), b = el('span', 'cut-out'); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.sizes = '300px'; Object.assign(i, pic(p)); b.append(i); c.querySelector('.txt').prepend(b); } // it stands on the paper
  c.dataset.card = ''; return c;
}
