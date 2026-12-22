// Every card, from data and <template id="card-t">. Text goes in with textContent only.
import { fmtTime } from './hours.js';
import { isOut } from './releases.js';
import { draw, icon, inkFor, scene, suitOf, suitOfGame, suitsOf } from './art.js';
import { backOn, champLine, dayParts, dayWord, joins, kindLine, money, seatHref, seatText, seatWord, state, stateWord, wayFoot } from './nights.js';

export const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
export const link = (href, text, cls) => { const a = el('a', cls, text); a.href = href; return a; };
export const pic = (p) => ({ width: p.width, height: p.height, src: p.webp[0][0], srcset: p.webp.map(([u, w]) => u + ' ' + w + 'w').join(', ') });

export function card({ cls, ink, top, big, suits = [], art, lead, note, rows = [], foot, pick, tag }) {
  const c = document.getElementById('card-t').content.firstElementChild.cloneNode(true), $ = (s) => c.querySelector(s);
  c.className = 'card ink-' + ink + (cls ? ' ' + cls : ''); c.dataset.ink = ink;
  if (art) draw($('.art'), art); else $('.art').remove();
  $('.top').textContent = top; $('.big').textContent = big;
  if (suits.length) $('.pips').append(...suits.slice(0, 6).map(icon)); else $('.pips').remove();
  $('.lead').textContent = lead;
  if (note) $('.note').textContent = note; else $('.note').remove();
  if (rows.length) $('.ev').append(...rows); else $('.ev').remove();
  if (foot) $('.foot').append(...[foot].flat().map((f) => (f.nodeType ? f : el('span', '', f)))); else $('.foot').remove();
  if (pick) $('.pick').textContent = pick; else $('.pick').remove();
  if (tag) { $('.tag b').textContent = tag[0]; $('.tag span').textContent = tag[1]; } else $('.tag').remove();
  return c;
}

function eventRow(e, d, min, linked = true) {
  const s = state(e, !d.i, min, d.doors), li = el('li', 'st-' + s), word = stateWord(e, s, min), what = el('span'), facts = [money(e.fee_cents), s === 'full' ? 'Full' : s === 'free' ? seatText(e) : ''].filter(Boolean).join(', ');
  if (e.time) li.append(el('b', '', fmtTime(e.time))); else li.classList.add('untimed'); li.append(what);
  what.append(el('span', 'name', e.title), ' ');
  const small = el('small');
  if (word) small.append(word);
  else { if (!e.time) small.append('Time to be announced. '); if (facts) small.append(facts + '. '); if (!joins(e)) small.append('Just come in'); else if (linked) small.append(link(seatHref(e), seatWord(e), 'seat')); }
  what.append(small); return li;
}

// The more a card has to say, the smaller its drawing: the paper never cuts it. Under two thirds, the day you hold up shows one large object, and that is cut.
export function fit() {
  for (const c of document.querySelectorAll(':is(.night, .champ, .way):has(.art)')) { const t = c.querySelector('.txt'), a = c.querySelector('.art'), h = t.offsetTop / t.offsetWidth, k = t.offsetHeight ? (h + .06) * 1.08 : 1, s = c.s ??= a.lastChild.getAttribute('href'), one = k < .67 && c.matches('.hand .night.up'), z = one ? 1.36 / (h + .34) : 1;
    c.style.setProperty('--art', one || k > .92 ? 1 : k); a.setAttribute('viewBox', [one ? 286 - 340 * z : 0, 0, 340 * z, 490 * z]); a.lastChild.setAttribute('href', one ? s.replace(/#s-(\w+).*/, '#o-$1').replace('open', 'lamp') : s); }
}
// The backs in the page until the week is known.
export function dateBacks(box, week) {
  [...box.children].forEach((c, i) => { const d = week[i], date = d.mon + ' ' + d.dom; c.querySelector('.tag').replaceChildren(el('b', '', d.short), ' ', el('span', '', date)); c.append(el('span', 'vh', d.name + ', ' + date + ', not turned over yet')); });
}
export function dayCards(week, min) {
  let left = ''; const used = {}, seen = {};
  return week.map((d) => {
    const today = d.i === 0, when = d.name + ', ' + d.mon + ' ' + d.dom;
    if (d.shut) {
      left = 'night';
      return card({ cls: 'shut', ink: 'night', top: d.short, big: d.dom, art: [['s-closed']], lead: d.rest, note: [backOn(d), ...d.off].join(' '), foot: 'Closed ' + d.name, pick: 'Pick up ' + when + ', closed', tag: [d.short + ' ' + d.dom, 'Closed'] });
    }
    const suits = suitsOf(d.events), lead = suits[0] ?? 'fan'; let ink = inkFor(lead, [left]);
    if (used[ink]) { const other = inkFor(lead, [left, ink]); if (!used[other]) ink = other; }
    if (!suits.length) ink = left === 'yellow' ? 'blue' : 'yellow';
    used[ink] = 1; left = ink; seen[lead] = (seen[lead] ?? -1) + 1;
    const show = d.events.length > 5 ? d.events.slice(0, 4) : d.events, open = show.filter((e) => joins(e) && /free|full/.test(state(e, today, min, d.doors))), [next] = open, rows = show.map((e) => eventRow(e, d, min, show.length < 4 || e === next)); // a full card has room for one 48px link; the list has them all
    const more = d.events.length - show.length, jump = more > 0 ? '+' + more + ' more ' + (today ? dayWord(min).toLowerCase() : 'that day') : show.length > 3 && open.length > 1 ? 'More seats in the list' : '', foot = jump ? link('#day-' + d.date, jump, 'more') : d.doors.line;
    const c = card({ cls: 'night n' + Math.min(show.length, 5), ink, top: d.short, big: d.dom, suits, art: scene(d.events, seen[lead]), lead: today ? dayWord(min) : d.i === 1 ? 'Tomorrow' : d.name, rows, foot,
      note: d.events.length || !d.doors.open ? '' : 'Nothing is booked. Come in anyway.', pick: 'Pick up ' + when + ', ' + (d.events.map((e) => e.title).join(', ') || 'nothing booked') });
    return c;
  });
}

const gameInk = { magic: ['blue', 'orange'], pokemon: ['yellow', 'jade'], 'one-piece': ['red', 'blue'], riftbound: ['lime', 'jade'], hololive: ['orange', 'blue'] };
export const releaseInk = (r, left) => (gameInk[r.gameId] ?? ['jade', 'lime']).find((k) => k !== left);
const SCENE = { 'one-piece-op19': 's-ship-b', 'hololive-bouncer-bound': 's-mic-b', 'hololive-volume-vortex': 'o-mic' }; // another drawing where one game has more sets without a box
// The set's card, for the build too (SetCard.astro): its classes and its drawing. Rays stand behind a box or one large object.
export const RAYS = '43 59 272 392', OBJECT = { x: 58, y: 138, width: 290, height: 290 }, releaseArt = (r) => (r.product ? 'g-rays' : SCENE[r.id] ?? (/sunken|deep|sea|ocean|tide/i.test(r.name) ? 's-deep' : 's-' + suitOfGame(r.gameId)));
export const releaseKind = (r, p = r.product) => (!p ? 'nopic' : p.width / p.height > 1.5 ? 'boxcard wide' : p.width / p.height < .8 ? 'boxcard tall' : 'boxcard') + (releaseArt(r)[0] === 's' ? '' : ' rays');
export const holdLink = (r, a = el('a', 'seat')) => { a.href = '/shop/?hold=' + encodeURIComponent(r.id) + '#hold-' + encodeURIComponent(r.id); a.replaceChildren('Ask us to hold one', el('span', 'vh', ', ' + r.name)); return a; };
export function releaseCard(r, today, _, pick = true) { // always in its game's ink; the callers still send one
  const { mon, dom } = dayParts(r.releaseDate), out = isOut(r.releaseDate, today), art = releaseArt(r), p = r.product;
  const c = card({ cls: releaseKind(r), ink: releaseInk(r), top: mon, big: dom, suits: [suitOfGame(r.gameId)], art: [[art[0] === 's' ? art : 'g-rays']], lead: r.headline, note: (out ? 'Out now. ' : 'Out ' + mon + ' ' + dom + '. ') + r.line,
    foot: holdLink(r), pick: pick && 'Pick up ' + r.name + ', ' + (out ? 'out now' : mon + ' ' + dom) });
  if (art[0] !== 's') { const a = c.querySelector('.art'), u = a.lastChild; a.setAttribute('viewBox', RAYS); a.firstChild.remove(); if (!p) { const o = u.cloneNode(); for (const [k, v] of Object.entries({ href: '/img/art.svg#' + art, ...OBJECT })) o.setAttribute(k, v); a.append(o); } }
  if (p) { const i = el('img', 'pic'), b = el('span', 'cut-out'); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.sizes = '300px'; Object.assign(i, pic(p)); b.append(i); c.querySelector('.txt').prepend(b); } // it stands on the paper
  return c;
}
// One card per championship, with all its dates.
export function champCards(rows, hand = false, check = () => false) {
  const groups = new Map(); for (const e of rows) groups.set(e.title, [...groups.get(e.title) ?? [], e]); let left = '';
  return [...groups.values()].map((g) => {
    const on = g.filter((x) => !x.cancelled), e = on[0] ?? g[0], { mon, dom } = dayParts(e.date), suit = suitOf({ game: 'magic', title: e.title }), ink = inkFor(suit, [left]); left = ink;
    const list = (hand ? [e] : g).map((x) => { const p = dayParts(x.date), li = el('li', x.cancelled ? 'st-off' : ''), what = el('span'), { facts, word, href } = champLine(x, check(x.date));
      li.append(el('b', '', p.mon + ' ' + p.dom), what); if (facts) what.append(el('span', 'name', facts), ' '); const a = href ? link(href, word, 'seat') : el(x.cancelled ? 'small' : 'span', '', word); a.append(el('span', 'vh', (x.cancelled ? ': ' : ' for ') + x.title + ', ' + p.mon + ' ' + p.dom)); what.append(a); return li; });
    return card({ cls: 'champ n' + Math.min(g.length, 5), ink, top: mon, big: dom, suits: [suit], art: scene([{ game: 'magic', title: e.title }]), lead: e.title, rows: list,
      foot: on.some((x) => !x.time) ? 'Start time to be announced' : '', pick: hand && 'Pick up ' + e.title + ', ' + mon + ' ' + dom });
  });
}
const WAYS = [['crown', 'Commander'], ['pack', 'Draft'], ['banner', 'Standard'], ['coin', 'Pauper'], ['glass', 'Premodern'], ['die', 'Tabletop', kindLine({ game: 'tabletop', title: 'board game' })[1]],
  ['book', 'Magic Academy', 'Learn Magic from the start, or how to choose cards for a deck of your own.']];
export function wayCards(rows, today, openDays, check) {
  let left = '';
  return WAYS.map(([suit, name, line], i) => {
    const on = rows.filter((e) => !e.cancelled && suitOf(e) === suit);
    const ink = inkFor(suit, [left]); left = ink;
    return card({ cls: 'way', ink, top: '', big: name, suits: [suit], art: [['s-' + suit]], lead: name, note: line ?? kindLine({ game: 'magic', title: name })[1], foot: wayFoot(on, today, openDays, check), pick: 'Pick up ' + name });
  });
}
