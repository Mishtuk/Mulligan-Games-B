// Every card, from data and <template id="card-t">. Text goes in with textContent only.
import { fmtTime } from './hours.js';
import { draw, icon, inkFor, scene, signsOf, suitOf, suitsOf } from './art.js';
import { backOn, champLine, dateText, dayParts, dayWord, joins, money, seatHref, seatText, seatWord, state, stateWord, teacher } from './nights.js';

export const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
export const link = (href, text, cls) => { const a = el('a', cls, text); a.href = href; return a; };
// "Never played?": the lesson's day and hour lead to that day on Events.
export function teach(...now) { const [say, date, when] = teacher(...now); document.querySelector('.teach').replaceChildren(say, date ? link('/events/#day-' + date, when + '.') : ''); }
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
  if (tag) $('.tag').append(el('b', '', tag), ' ', el('span', '', 'Closed')); else $('.tag').remove();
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

// The more a card has to say, the smaller its drawing: the paper never cuts it, nor does it touch a date on one line (r: the room beside it). With little room the raised day shows one large object, whole; Events keeps the scenes, or two draft nights show the same pack.
export function fit() {
  for (const c of document.querySelectorAll(':is(.night, .champ, .way, .shut, .up.nopic:not(.rays)):has(.art)')) { const t = c.querySelector('.txt'), a = c.querySelector('.art'), d = c.querySelector('.idx'), h = t.offsetTop / t.offsetWidth, r = 1 - (d.offsetLeft + d.offsetWidth) / t.offsetWidth, k = Math.min((h + .06) * 1.08, r * 1.33) || 1, s = c.s ??= a.firstChild.getAttribute('href'), one = k < .7 && c.matches('.hand .night.up'), w = 340 / Math.min(h, r - .06);
    c.style.setProperty('--art', one || k > .92 ? 1 : k); a.setAttribute('viewBox', one ? [340 - .96 * w, 340 - w * (h + .04), w, 1.44 * w] : '0 0 340 490'); const u = one ? s.replace(/#s-(\w+).*/, '#o-$1').replace('open', 'lamp') : s; if (c.u !== u) a.firstChild.setAttribute('href', c.u = u); } // set once: the same address again loads the drawing again
}
// The backs in the page until the week is known.
export function dateBacks(box, week) {
  [...box.children].forEach((c, i) => { const d = week[i], date = dateText(d); c.querySelector(':scope > .vh')?.remove(); c.querySelector('.tag').replaceChildren(el('b', '', d.short + ' ' + d.dom)); c.append(el('span', 'vh', d.name + ', ' + date + ', not turned over yet')); });
}
export function dayCards(week, min, most = 4) {
  let left = ''; const used = {}, seen = {};
  return week.map((d) => {
    const today = d.i === 0, when = d.name + ', ' + dateText(d);
    if (d.shut) {
      left = 'night';
      return card({ cls: 'shut', ink: 'night', top: d.short, big: d.dom, art: [['s-closed']], lead: d.rest, note: [backOn(d), ...d.off].join(' '), foot: 'Closed ' + d.name, pick: 'Pick up ' + when + ', closed', tag: d.short + ' ' + d.dom });
    }
    const suits = suitsOf(d.events), lead = suits[0] ?? 'fan'; let ink = inkFor(lead, [left]);
    if (used[ink]) { const other = inkFor(lead, [left, ink]); if (!used[other]) ink = other; }
    if (!suits.length) ink = left === 'yellow' ? 'blue' : 'yellow';
    used[ink] = 1; left = ink; seen[lead] = (seen[lead] ?? -1) + 1;
    const show = d.events.slice(0, most), open = show.filter((e) => joins(e) && /free|full/.test(state(e, today, min, d.doors))), [next] = open, rows = show.map((e) => eventRow(e, d, min, show.length < 4 || e === next)); // a full card has room for one 48px link; the list has them all
    const more = d.events.length - show.length, jump = more > 0 ? '+' + more + ' more ' + (today ? dayWord(min).toLowerCase() : 'that day') : show.length > 3 && open.length > 1 ? 'More seats in the list' : '', foot = jump ? link('/events/#day-' + d.date, jump, 'more') : d.doors.line;
    const c = card({ cls: 'night n' + show.length, ink, top: d.short, big: d.dom, suits: signsOf(d.events), art: scene(d.events, seen[lead]), lead: today ? dayWord(min) : d.i === 1 ? 'Tomorrow' : d.name, rows, foot,
      note: d.events.length || !d.doors.open ? '' : 'Nothing is booked. Come in anyway.', pick: 'Pick up ' + when + ', ' + (d.events.map((e) => e.title).join(', ') || 'nothing booked') });
    if (c.querySelector('.seat')) c.dataset.card = ''; return c; // it can travel to the seat form (travel.js)
  });
}

// The dates of one championship on a card. next = only the first, for the hand.
export function champCard(g, { ink, next, check = () => false }) {
  const on = g.filter((x) => !x.cancelled), e = on[0] ?? g[0], { mon, dom } = dayParts(e.date), suit = suitOf({ game: 'magic', title: e.title });
  const list = (next ? [e] : g).map((x) => { const p = dayParts(x.date), li = el('li', x.cancelled ? 'st-off' : ''), what = el('span'), { facts, word, href } = champLine(x, check(x.date));
    li.append(el('b', '', dateText(p)), what); if (facts) what.append(el('span', 'name', facts), ' '); const a = href ? link(href, word, 'seat') : el(x.cancelled ? 'small' : 'span', '', word); a.append(el('span', 'vh', (x.cancelled ? ': ' : ' for ') + x.title + ', ' + dateText(p))); what.append(a); return li; });
  return card({ cls: 'champ n' + Math.min(list.length, 4), ink: ink ?? inkFor(suit), top: mon, big: dom, suits: [suit], art: scene([{ game: 'magic', title: e.title }]), lead: e.title, rows: list,
    foot: on.some((x) => !x.time) ? 'Start time to be announced' : '', pick: next && 'Pick up ' + e.title + ', ' + mon + ' ' + dom });
}
