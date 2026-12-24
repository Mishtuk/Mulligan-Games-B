// Visit: today on a raised card, the week from today on, coming dates with their own hours, who teaches, and the form that writes to the store.
import { $, at, fresh, holiday, min, read, today, tz, week7 } from './shell.js';
import { card, el, teach } from './cards.js';
import { startForm } from './forms.js';
import { DAY_SHORT, addDays, doorsOn, hoursText } from './hours.js';
import { builtIn, dayParts, unsure } from './nights.js';

const { day } = addDays(today, 0), last = addDays(today, 6).date, { mon, dom } = dayParts(today), week = $('.hours tbody');
for (let i = 0; i < 7; i++) week.append($('[data-day="' + (day + i) % 7 + '"]', week));
week.firstElementChild.setAttribute('aria-current', 'date');

// rows = the nights, days = the dates with their own hours. The large words are the header's own line, which shell.js has just set.
function draw(rows, days) {
  const { text, holiday: check } = doorsOn(week7, { date: today, day }, rows, holiday, -1, days), shut = text === 'Closed', later = days.filter((d) => d.date > last), list = $('.other-days'), lead = $('.open-now').textContent, note = check ? 'Hours not confirmed.' : !shut ? 'Today, ' + text + '.' : week7[day] ? 'Closed today.' : 'We rest today.';
  $('.today-card').replaceChildren(card({ cls: shut ? 'shut' : 'open-day', ink: shut ? 'night' : 'yellow', top: DAY_SHORT[day], big: mon + ' ' + dom, art: [[shut ? 's-closed' : 's-open']], lead, note: note === lead + '.' ? '' : note }));
  list.hidden = !later.length; list.replaceChildren(...later.map((d) => { const x = dayParts(d.date); return el('li', '', DAY_SHORT[addDays(d.date, 0).day] + ', ' + x.mon + ' ' + x.dom + ': ' + (d.open ? hoursText(d) : 'closed')); }));
  teach(rows, { date: today, min }, (date) => unsure(date, holiday, days));
}
draw(builtIn(read('events-data'), tz, at), []);
fresh.then(({ ok, data }) => { if (ok) draw(data.events, data.days); });
startForm($('#contact'), { done: ({ data }) => ['We have your message', 'It is on the store’s list, with ' + data.get('email') + '.', 'Nobody has read it yet.', 'Heard nothing? Message us on Instagram, or ask at the counter when we are open.'] });
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
