// The week list.
import { el } from './cards.js';
import { fmtTime } from './hours.js';
import { dayWord, joins, kindLine, money, saleLine, seatHref, seatText, seatWord, state, stateWord, whenText } from './nights.js';

const $ = (id) => document.getElementById(id);
// The large place is today's. On a closed day the next day the doors open takes it, with the closed days before it on a line each above.
// every = each kind of night gets its plain line where it first comes up (Events); without it only the large day has them, so New and next stays high on Home (D41.13).
export function drawWeek(week, min, every = false) {
  const told = new Set(), big = week.find((d) => !d.shut) ?? week[0]; let rest = 0;
  const notes = document.querySelector('.notes'), closed = (d) => (rest++ ? 'Closed too' : d.i ? 'Closed' : 'Closed today') + (d.off.length ? '. ' + d.off.join(' ') : '');
  const line = (text, id = '') => { const p = el('p', 'rest', text); if (id) p.id = id; return p; };
  $('week').replaceChildren(...week.slice(big.i).map((d) => {
    const li = $('day-t').content.firstElementChild.cloneNode(true), q = (s) => li.querySelector(s), today = d.i === 0, large = d === big;
    li.id = 'day-' + d.date; li.classList.toggle('today', large); li.classList.toggle('shut', d.shut);
    if (large) li.prepend(...week.slice(0, d.i).map((x) => line(x.name + ', ' + x.mon + ' ' + x.dom + ': ' + closed(x), 'day-' + x.date)));
    const title = today ? dayWord(min) : large && d.i === 1 ? 'Tomorrow' : d.name;
    q('.dow').textContent = title; q('.when').textContent = (title === d.name ? '' : d.name + ', ') + whenText(d); q('.open').textContent = large && !d.shut && (!d.own || d.doors.over) ? d.doors.line : '';
    if (d.shut) { q('.rows').replaceWith(line(closed(d))); return li; }
    rest = 0;
    if (!d.events.length) { q('.rows').replaceWith(line(d.doors.open ? 'Nothing is booked. Come in anyway.' : large ? '' : d.doors.line)); return li; }
    q('.rows').replaceChildren(...d.events.map((e) => {
      const r = $('row-t').content.firstElementChild.cloneNode(true), at = (s) => r.querySelector(s), s = state(e, today, min, d.doors), kind = kindLine(e), once = (every || large) && s !== 'off' && !told.has(kind + ''), seats = s === 'free' && e.seats ? ' ' + seatText(e).replaceAll(' ', '\xa0') + '.' : '';
      r.className = 'row st-' + s; at('.time').textContent = e.time ? fmtTime(e.time) : 'Time to be announced'; at('.time').classList.toggle('none', !e.time);
      at('.name').textContent = e.title; at('.fee').textContent = s === 'off' ? '' : money(e.fee_cents);
      const [first, words] = once ? kind : ['', '']; if (once) told.add(kind + '');      if (first + words + seats) at('.plain').append(el('b', '', first), (words + seats).trimStart()); else at('.plain').remove();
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
export function drawSale(sales, today) {
  const s = sales.find((x) => x.starts_on <= today && x.ends_on >= today), box = $('sale'); box.hidden = !s; if (!s) return;
  box.querySelector('b').textContent = s.title; box.querySelector('span').textContent = saleLine(s);
}
