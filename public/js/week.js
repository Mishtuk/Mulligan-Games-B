// The week list. Rows come from the same two templates the scripts-off list was written with.
import { fmtTime } from './hours.js';
import { suitOf } from './art.js';
import { joins, money, seatHref, seatText, seatWord, state, stateWord } from './nights.js';

const $ = (id) => document.getElementById(id);
const PLAIN = { crown: 'Four players, 100-card decks.', pack: 'Open packs, build a deck from what you keep.' };
// The large place is tonight's. On a closed day the next day the doors open takes it, with the closed days before it on a line each above.
export function drawWeek(week, min) {
  const told = new Set(), big = week.find((d) => !d.shut) ?? week[0]; let rest = 0;
  const notes = document.querySelector('.notes'), closed = (d) => (rest++ ? 'Closed too' : d.i ? 'Closed' : 'Closed today') + (d.off.length ? '. ' + d.off.join(' ') : '');
  const line = (text) => { const p = document.createElement('p'); p.className = 'rest'; p.textContent = text; return p; };
  $('week').replaceChildren(...week.slice(big.i).map((d) => {
    const li = $('day-t').content.firstElementChild.cloneNode(true), q = (s) => li.querySelector(s), today = d.i === 0, large = d === big;
    li.id = 'day-' + d.date; li.classList.toggle('today', large); li.classList.toggle('shut', d.shut);
    if (large) li.prepend(...week.slice(0, d.i).map((x) => line(x.name + ', ' + x.mon + ' ' + x.dom + ': ' + closed(x))));
    const title = today ? 'Tonight' : large && d.i === 1 ? 'Tomorrow' : d.name;
    q('.dow').textContent = title; q('.when').textContent = (title === d.name ? '' : d.name + ', ') + d.mon + ' ' + d.dom; q('.open').textContent = large && !d.shut ? d.doors.line : '';
    if (d.shut) { q('.rows').replaceWith(line(closed(d))); return li; }
    rest = 0;
    if (!d.events.length) { q('.rows').replaceWith(line(d.doors.open ? 'Free play. Come in and use a table.' : large ? '' : d.doors.line)); return li; }
    q('.rows').replaceChildren(...d.events.map((e) => {
      const r = $('row-t').content.firstElementChild.cloneNode(true), at = (s) => r.querySelector(s), s = state(e, today, min, d.doors), suit = suitOf(e);
      r.className = 'row st-' + s; at('.time').textContent = e.time ? fmtTime(e.time) : 'Time to be announced'; at('.time').classList.toggle('none', !e.time);
      at('.name').textContent = e.title; at('.fee').textContent = s === 'off' ? '' : money(e.fee_cents);
      const bits = [PLAIN[suit] && !told.has(suit) && !/cedh/i.test(e.title) ? PLAIN[suit] : '', s === 'free' && e.seats ? seatText(e).replaceAll(' ', '\xa0') + '.' : ''].filter(Boolean); told.add(suit);
      if (bits.length) at('.plain').textContent = bits.join(' '); else at('.plain').remove();
      const a = at('.seat');
      if (joins(e) && (s === 'free' || s === 'full')) { a.href = seatHref(e); a.textContent = seatWord(e).replace('Join the', 'Full: join the'); const v = document.createElement('span'); v.className = 'vh'; v.textContent = ', ' + e.title + ', ' + d.name; a.append(v); }
      else { const t = document.createElement('span'); t.className = 'word'; t.textContent = stateWord(e, s) ?? seatWord(e); a.replaceWith(t); }
      return r;
    }));
    li.classList.toggle('tall', large && d.events.length > 3); return li;
  }), notes);
}
export function drawSale(sales, today) {
  const s = sales.find((x) => x.starts_on <= today && x.ends_on >= today), box = $('sale'); box.hidden = !s; if (!s) return;
  const until = new Date(s.ends_on + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  box.querySelector('b').textContent = s.title; box.querySelector('span').textContent = [s.details?.trim().replace(/[.,]+$/, ''), 'until ' + until].filter(Boolean).join(', ') + '.';
}
