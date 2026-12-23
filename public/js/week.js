// The week list.
import { SUITS, suitOf, suitsOf } from './art.js';
import { el, link } from './cards.js';
import { fmtTime } from './hours.js';
import { dateText, dayWord, joins, kindLine, money, saleLine, seatHref, seatText, seatWord, state, stateWord, whenText } from './nights.js';

const $ = (id) => document.getElementById(id);
// Home: one line for each other day, the whole of it a link to that day on Events. Over 34 letters the kinds a day card shows last go first, counted in "+2". What is cancelled never goes.
export function dayLine(d) {
  const n = d.events.length, sure = !d.shut && !d.doors.holiday, a = link('/events/#day-' + d.date), day = el('b', '', d.short + '\xa0' + d.dom), li = el('li', 'day-line'), kinds = [], on = () => kinds.filter((x) => !x.off).length; let more = 0;
  for (const e of d.events) { const s = suitOf(e), off = !!e.cancelled, k = kinds.find((x) => x.s === s && x.off === off && !x.t[0] === !e.time); if (k) k.t.push(e.time); else kinds.push({ s, off, t: [e.time] }); }
  const say = () => [...kinds.map(({ s, off, t }) => SUITS[s] + ' ' + (off ? 'cancelled' : t[0] ? t.map(fmtTime).join(', ').replace(/, ([^,]*)$/, ' and $1') : '(no time yet)')), ...(more ? ['+' + more] : [])].join(', '), all = !on() && n > 1;
  for (const s of suitsOf(d.events).reverse()) for (let i; on() > 1 && say().length > 34 && (i = kinds.findLastIndex((x) => x.s === s && !x.off)) >= 0;) more += kinds.splice(i, 1)[0].t.length;
  day.append(el('span', 'vh', ': ')); a.append(day, el('span', 'nights', d.shut ? 'Closed' : !sure ? 'Hours not confirmed' : !n ? 'Nothing booked. Come in anyway.' : all ? (n > 2 ? 'All ' + n : 'Both') + ' nights are cancelled.' : say()),
    el('span', 'vh', '. ' + d.name + ', ' + dateText(d) + ', ' + (n > 1 && sure ? (n > 2 ? 'all ' + n : 'both') + ' nights ' : '') + 'on Events')); li.append(a); return li;
}
// The large place is today's. On a closed day the next day the doors open takes it, with the closed days before it on a line each above.
// A later week has no today, so none of its days is large. every = every day in full (Events). Without it (Home) the other days are one line each: not one that is closed as usual, but one the store closed by hand (D42.3).
export function drawWeek(week, min, every = false) {
  const told = new Set(), big = week[0].i ? null : week.find((d) => !d.shut) ?? week[0]; let rest = 0;
  const notes = document.querySelector('.notes'), closed = (d) => (rest++ ? 'Closed too' : d.i ? 'Closed' : 'Closed today') + (d.off.length ? '. ' + d.off.join(' ') : '');
  const line = (text, id = '') => { const p = el('p', 'rest', text); if (id) p.id = id; return p; };
  $('week').replaceChildren(...week.slice(big?.i ?? 0).filter((d) => every || d === big || !d.shut || d.own || d.events.length).map((d) => {
    if (!every && d !== big) return dayLine(d);
    const li = $('day-t').content.firstElementChild.cloneNode(true), q = (s) => li.querySelector(s), today = d.i === 0, large = d === big;
    li.id = 'day-' + d.date; li.classList.toggle('today', large); li.classList.toggle('shut', d.shut);
    if (large) li.prepend(...week.slice(0, d.i).map((x) => line(x.name + ', ' + dateText(x) + ': ' + closed(x), 'day-' + x.date)));
    const title = today ? dayWord(min) : large && d.i === 1 ? 'Tomorrow' : d.name;
    q('.dow').textContent = title; q('.when').textContent = (title === d.name ? '' : d.name + ', ') + whenText(d); q('.open').textContent = large && !d.shut && (!d.own || d.doors.over) ? d.doors.line : '';
    if (d.shut) { q('.rows').replaceWith(line(closed(d))); return li; }
    rest = 0;
    if (!d.events.length) { q('.rows').replaceWith(line(d.doors.open ? 'Nothing is booked. Come in anyway.' : large ? '' : d.doors.line)); return li; }
    q('.rows').replaceChildren(...d.events.map((e) => {
      const r = $('row-t').content.firstElementChild.cloneNode(true), at = (s) => r.querySelector(s), s = state(e, today, min, d.doors), kind = kindLine(e), once = s !== 'off' && !told.has(kind + ''), seats = s === 'free' && e.seats ? ' ' + seatText(e).replaceAll(' ', '\xa0') + '.' : '';
      r.className = 'row st-' + s; at('.time').textContent = e.time ? fmtTime(e.time) : 'Time to be announced'; at('.time').classList.toggle('none', !e.time);
      at('.name').textContent = e.title; at('.fee').textContent = s === 'off' ? '' : money(e.fee_cents);
      const [first, words] = once ? kind : ['', '']; if (once) told.add(kind + ''); if (first + words + seats) at('.plain').append(el('b', '', first), (words + seats).trimStart()); else at('.plain').remove();
      const a = at('.seat');
      if (joins(e) && (s === 'free' || s === 'full')) { a.href = seatHref(e); a.textContent = seatWord(e).replace('Join the', 'Full: join the'); a.append(el('span', 'vh', ', ' + e.title + ', ' + d.name)); }
      else a.replaceWith(el('span', 'word', stateWord(e, s, min) ?? seatWord(e)));
      return r;
    }));
    li.classList.toggle('tall', large && d.events.length > 3); return li;
  }), notes);
}
// Until now the list only kept its place. iPhones do not hold what you read still when something above it grows, so that is done here.
export function showWeek(ok, draw) {
  const here = [...document.querySelectorAll('main > *')].find((s) => s.getBoundingClientRect().bottom > 0), top = () => here?.getBoundingClientRect().top, was = top();
  draw(); $('week').classList.add('in'); $('getting').textContent = ''; $('check').hidden = ok;
  if (!CSS.supports('overflow-anchor', 'auto')) scrollBy({ top: top() - was, behavior: 'instant' });
}
// from = the first day of the week that is shown: a sale that is over by then does not stand above it.
export function drawSale(sales, today, from = today) {
  const s = sales.find((x) => x.starts_on <= today && x.ends_on >= from), box = $('sale'); box.hidden = !s; if (!s) return;
  box.querySelector('b').textContent = s.title; box.querySelector('span').textContent = saleLine(s);
}
