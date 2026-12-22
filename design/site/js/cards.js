// Every card is made here from data and the page's <template id="card-t">. Text goes in with textContent only.
import { fmtTime } from '/public/js/hours.js';
import { isOut } from '/public/js/releases.js';
import { draw, icon, inkFor, layers, suitOf, suitOfGame, suitsOf } from './art.js';
import { dayParts, fold, joins, money, seatHref, seatText, seatWord, state } from './nights.js';

const tpl = document.getElementById('card-t');
export const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
export const link = (href, text, cls) => { const a = el('a', cls, text); a.href = href; return a; };
export const pic = (p) => ({ src: '/public' + p.webp[0][0], srcset: p.webp.map(([u, w]) => '/public' + u + ' ' + w + 'w').join(', ') });

export function card({ cls, ink, top, big, suits = [], art, lead, note, rows = [], foot, pick, tag }) {
  const c = tpl.content.firstElementChild.cloneNode(true), $ = (s) => c.querySelector(s);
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

function eventRow(e, isToday, min, linked = true) {
  const li = el('li', 'st-' + state(e, isToday, min)), s = state(e, isToday, min), what = el('span'), facts = [money(e.fee_cents), s === 'full' ? 'Full' : s === 'free' ? seatText(e) : ''].filter(Boolean).join(', ');
  if (e.time) li.append(el('b', '', fmtTime(e.time))); else li.classList.add('untimed'); li.append(what);
  what.append(el('span', 'name', e.title), ' ');
  const small = el('small');
  if (s === 'off') small.append('Cancelled'); else if (s === 'on') small.append('On now'); else if (s === 'past') small.append('Started earlier');
  else { if (!e.time) small.append('Time to be announced. '); if (facts) small.append(facts + '. '); if (!joins(e)) small.append('Just come in'); else if (linked) small.append(link(seatHref(e), seatWord(e), 'seat')); }
  what.append(small); return li;
}

export function dayCards(week, min) {
  let left = ''; const used = {};
  return week.map((d) => {
    const today = d.i === 0, when = d.name + ', ' + d.mon + ' ' + d.dom;
    if (!d.hours && !d.events.length) {
      const back = [...week.slice(d.i + 1), ...week].find((x) => x.hours), first = back?.events.find((e) => !e.cancelled); left = 'night';
      return card({ cls: 'shut', ink: 'night', top: d.short, big: d.dom, art: [['s-closed']], lead: d.name + 's we rest', note: back ? 'Back on ' + back.name + ' at ' + fmtTime(back.hours.open) + (first ? ' with ' + first.title + '.' : '.') : '', foot: 'Closed ' + d.name, pick: 'Pick up ' + when + ', closed', tag: [d.short + ' ' + d.dom, 'Closed'] });
    }
    const suits = suitsOf(d.events), lead = suits[0] ?? 'fan'; let ink = inkFor(lead, [left]);
    if (used[ink]) { const other = inkFor(lead, [left, ink]); if (!used[other]) ink = other; }
    if (!suits.length) ink = left === 'yellow' ? 'blue' : 'yellow';
    used[ink] = 1; left = ink;
    const show = d.events.length > 5 ? d.events.slice(0, 4) : d.events, open = show.filter((e) => joins(e) && /free|full/.test(state(e, today, min))), [next] = open, rows = show.map((e) => eventRow(e, today, min, show.length < 4 || e === next)); // a full card has room for one 48px link; the list has them all
    const more = d.events.length - show.length, jump = more > 0 ? '+' + more + (today ? ' more tonight' : ' more that day') : show.length > 3 && open.length > 1 ? 'Hold a seat for the others' : '', foot = jump ? link('#day-' + d.date, jump, 'more') : 'Open ' + d.open;
    const c = card({ cls: 'night n' + Math.min(show.length, 5), ink, top: d.short, big: d.dom, suits, art: layers(d.events, +d.dom + 1), lead: today ? 'Tonight' : d.i === 1 ? 'Tomorrow' : d.name, rows, foot,
      note: d.events.length ? '' : 'Nothing is booked. Free play, so come in and use a table.', pick: 'Pick up ' + when + ', ' + (d.events.map((e) => e.title).join(', ') || 'free play') });
    return c;
  });
}

const gameInk = { magic: ['blue', 'orange'], pokemon: ['yellow', 'jade'], 'one-piece': ['red', 'blue'], riftbound: ['lime', 'jade'], hololive: ['orange', 'blue'] };
export const releaseInk = (r, left) => (gameInk[r.gameId] ?? ['jade', 'lime']).find((k) => k !== left);
const SCENE = { 'one-piece-op19': 's-ship-b', 'hololive-bouncer-bound': 's-mic-b' }; // a second scene where one game has two sets without a picture
export const releaseArt = (r) => [[SCENE[r.id] ?? (/sunken|deep|sea|ocean|tide/i.test(r.name) ? 's-deep' : 's-' + suitOfGame(r.gameId))]];
export function releaseCard(r, today, ink, pick = true) {
  const { mon, dom } = dayParts(r.releaseDate), out = isOut(r.releaseDate, today), p = r.image ?? r.product;
  const c = card({ cls: r.image ? 'photo' : r.product ? 'boxcard' : 'nopic', ink, top: mon, big: dom, suits: p ? [] : [suitOfGame(r.gameId)], art: r.image ? null : r.product ? [['g-rays']] : releaseArt(r), lead: r.headline, note: (out ? 'Out now. ' : 'In store ' + mon + ' ' + dom + '. ') + r.line,
    foot: link('/shop/?hold=' + encodeURIComponent(r.id) + '#hold-' + encodeURIComponent(r.id), 'Hold one for me', 'seat'), pick: pick && 'Pick up ' + r.headline + ', ' + (out ? 'out now' : mon + ' ' + dom) });
  if (p) { const i = el('img', 'pic'); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.sizes = '380px'; Object.assign(i, pic(p)); c.querySelector('.face').prepend(i); }
  return c;
}
// One card per championship; dates of the same one share it.
export function champCards(oneoffs, today, hand = false) {
  const groups = Object.values(Object.groupBy(oneoffs.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)), (e) => e.title)); let left = '';
  return groups.map((g) => {
    const [e] = g, { mon, dom } = dayParts(e.date), suit = suitOf({ game: 'magic', title: e.title }), ink = inkFor(suit, [left]); left = ink;
    const rows = g.map((x) => { const p = dayParts(x.date), li = el('li'), what = el('span'), facts = [x.time ? 'Starts at ' + fmtTime(x.time) : '', x.fee ? '$' + x.fee : ''].filter(Boolean).join(', ');
      li.append(el('b', '', p.mon + ' ' + p.dom), what); if (facts) what.append(el('span', 'name', facts), ' '); const night = { id: x.id, signup_url: x.signup, seats: x.cap, fee_cents: x.fee * 100 }, a = joins(night) ? link(seatHref(night), seatWord(night), 'seat') : el('span', '', seatWord(night)); a.append(el('span', 'vh', ' for ' + x.title + ', ' + p.mon + ' ' + p.dom)); what.append(a); return li; });
    return card({ cls: 'champ n' + Math.min(g.length, 5), ink, top: mon, big: dom, suits: [suit], art: layers([{ game: 'magic', title: e.title }]), lead: e.title, rows: hand ? rows.slice(0, 1) : rows,
      foot: g.some((x) => !x.time) ? 'Start time to be announced' : '', pick: hand && 'Pick up ' + e.title + ', ' + mon + ' ' + dom });
  });
}
const WAYS = [['crown', 'Commander', 'Four players, 100-card decks, one legendary creature in charge.'], ['pack', 'Draft', 'Open a pack, keep one card, pass the rest. Build a deck from what you kept.'], ['banner', 'Standard', 'Decks built from Magic’s newest sets.'],
  ['coin', 'Pauper', 'Every card in the deck is a common.'], ['glass', 'Premodern', 'Only cards from 1995 to 2003.'], ['die', 'Tabletop', 'Avalon Hill board games at an open table.'], ['book', 'Magic Academy', 'Never played Magic? Start here. Come as you are.']];
export function wayCards(rows, openDays) {
  let left = '';
  return WAYS.map(([suit, name, line], i) => {
    const on = rows.filter((e) => !e.cancelled && suitOf(e) === suit), days = new Set(on.map((e) => new Date(e.date + 'T12:00:00Z').getUTCDay()));
    const ink = inkFor(suit, [left]); left = ink;
    return card({ cls: 'way', ink, top: '', big: name, suits: [suit], art: [['s-' + suit]], lead: name, note: line, foot: !on.length ? 'Ask at the counter' : openDays.every((d) => days.has(d)) ? 'Every day we are open' : fold(on), pick: 'Pick up ' + name });
  });
}
