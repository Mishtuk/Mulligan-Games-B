// Visit: today's hours on a raised card, the holiday line while it counts, and the contact form.
import { live } from './fixtures.js';
import { $, $$, open, today, week7 } from './shell.js';
import { card } from './cards.js';
import { startForm } from './forms.js';
import { dayParts, teacher } from './nights.js';
import { DAY_SHORT, hoursText } from '/public/js/hours.js';

const day = new Date(today + 'T12:00:00Z').getUTCDay(), h = week7[day], { mon, dom } = dayParts(today);
for (const r of $$('.hours tr')) { const t = +r.dataset.day === day; r.classList.toggle('today', t); if (t) { r.setAttribute('aria-current', 'date'); r.parentNode.prepend(r); } }
$('.today-card').append(card({ cls: h ? 'open-day' : 'shut', ink: h ? 'yellow' : 'night', top: DAY_SHORT[day], big: mon + ' ' + dom, art: [[h ? 's-open' : 's-closed']], lead: open.text, note: h ? 'Today, ' + hoursText(h) + '.' : 'We rest today.' }));
for (const n of $$('.notice')) n.hidden = today < n.dataset.from || today > n.dataset.until;
live().then(({ ok, data }) => { if (ok) $('.teach').textContent = teacher(data.events, today); });
startForm($('#contact'), { done: ({ data }) => ['We have your message', 'We answer you at ' + data.get('email') + '.', 'In a hurry? Ask at the counter when we are open.'] });
