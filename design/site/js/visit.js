// Visit: today's hours on a raised card, coming dates with their own hours, and the contact form.
import { live } from './fixtures.js';
import { $, $$, open, today, week7 } from './shell.js';
import { DAY_SHORT, hoursText } from '/public/js/hours.js';
import { card, el } from './cards.js';
import { startForm } from './forms.js';
import { dayHours, dayParts, nextDates, teacher } from './nights.js';

const day = new Date(today + 'T12:00:00Z').getUTCDay(), { mon, dom } = dayParts(today);
for (const r of $$('.hours tr')) if (+r.dataset.day === day) { r.setAttribute('aria-current', 'date'); r.parentNode.prepend(r); }
function draw(days = []) {
  const h = dayHours(week7, days, today), week = new Set(nextDates(today, 7).map((x) => x.date)), later = days.filter((d) => d.date > today && !week.has(d.date)).sort((a, b) => a.date.localeCompare(b.date)), list = $('.other-days');
  $('.today-card').replaceChildren(card({ cls: h ? 'open-day' : 'shut', ink: h ? 'yellow' : 'night', top: DAY_SHORT[day], big: mon + ' ' + dom, art: [[h ? 's-open' : 's-closed']], lead: open.text, note: h ? 'Today, ' + hoursText(h) + '.' : week7[day] ? 'Closed today.' : 'We rest today.' }));
  list.hidden = !later.length; list.replaceChildren(...later.map((d) => { const p = dayParts(d.date); return el('li', '', DAY_SHORT[new Date(d.date + 'T12:00:00Z').getUTCDay()] + ', ' + p.mon + ' ' + p.dom + ': ' + (d.open ? hoursText(d) : 'closed')); }));
}
draw();
live().then(({ ok, data }) => { if (!ok) return; draw(data.days); $('.teach').textContent = teacher(data.events, today); });
startForm($('#contact'), { done: ({ data }) => ['We have your message', 'We answer you at ' + data.get('email') + '.', 'In a hurry? Ask at the counter when we are open.'] });
