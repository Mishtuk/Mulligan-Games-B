// The week list.
import { SUITS, suitOf, suitsOf } from './art.js';
import { el, link } from './cards.js';
import { fmtTime } from './hours.js';
import { dateText, listed, saleLine } from './nights.js';

const $ = (id) => document.getElementById(id);
// Home: one line for each day, the whole of it a link to that day on Events. Over 34 letters the kinds a day card shows last go first, counted in "+2". What is cancelled never goes.
export function dayLine(d) {
  const n = d.events.length, sure = !d.shut && !d.doors.holiday, a = link('/events/#day-' + d.date), day = el('b', '', d.i === 0 ? 'Today' : d.short + '\xa0' + d.dom), li = el('li', 'day-line'), kinds = [], on = () => kinds.filter((x) => !x.off).length; let more = 0;
  for (const e of d.events) { const s = suitOf(e), off = !!e.cancelled, k = kinds.find((x) => x.s === s && x.off === off && !x.t[0] === !e.time); if (k) k.t.push(e.time); else kinds.push({ s, off, t: [e.time] }); }
  const say = () => [...kinds.map(({ s, off, t }) => SUITS[s] + ' ' + (off ? 'cancelled' : t[0] ? listed(t.map(fmtTime)) : '(no time yet)')), ...(more ? ['+' + more] : [])].join(', '), all = !on() && n > 1;
  for (const s of suitsOf(d.events).reverse()) for (let i; on() > 1 && say().length > 34 && (i = kinds.findLastIndex((x) => x.s === s && !x.off)) >= 0;) more += kinds.splice(i, 1)[0].t.length;
  day.append(el('span', 'vh', ': ')); a.append(day, el('span', 'nights', d.shut ? 'Closed' : d.doors.over ? d.doors.line : !sure ? 'Hours not confirmed' : !n ? 'Nothing booked. Come in anyway.' : all ? (n > 2 ? 'All ' + n : 'Both') + ' nights are cancelled.' : say()),
    el('span', 'vh', '. ' + d.name + ', ' + dateText(d) + ', ' + (n > 1 && sure ? (n > 2 ? 'all ' + n : 'both') + ' nights ' : '') + 'on Events')); li.append(a); return li;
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
