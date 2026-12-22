// One set. The page is whole without this file; it adds today's words, the night and the stock that go with the set, and the fan at the end.
import { stock } from './api.js';
import { el, link, releaseCard, releaseInk } from './cards.js';
import { DAY_SHORT, fmtTime } from './hours.js';
import { itemRow } from './items.js';
import { champLine, dayParts, unsure } from './nights.js';
import { isOut, shownReleases } from './releases.js';
import { $, $$, fresh, holiday, read, today } from './shell.js';
import { checkTheme } from './theme.js';

const rows = read('releases-data'), one = $('.one'), me = rows.find((r) => r.id === one.dataset.set), say = (date) => { const d = dayParts(date); return d.mon + ' ' + d.dom; };
const out = isOut(me.releaseDate, today), pre = me.prereleaseDate > today;
$('.ledge .date').replaceChildren(el('b', '', out ? 'Out now' : 'Out ' + say(me.releaseDate)), ' ', el('span', '', out ? 'since ' + say(me.releaseDate) : pre ? 'prerelease from ' + say(me.prereleaseDate) : ''));
if (pre) $('.line').after(el('p', '', 'Prerelease here? Ask at the counter.'));
if (out) for (const n of $$('[data-soon]')) n.remove(); // "not announced yet", from the day the set is out
// The set's card without the small print: large in place of a box, small in the fan.
const bare = (r, ink) => { const c = releaseCard(r, today, ink, false); for (const x of c.querySelectorAll('.foot, .back, .sheen, .note')) x.remove(); return c; };
if (!me.product) { const c = bare(me, releaseInk(me, one.className.match(/ink-(\w+)/)[1])), box = el('div', c.className), i = c.querySelector('.pic'); if (i) { i.loading = 'eager'; i.fetchPriority = 'high'; i.sizes = '(min-width: 60rem) 82vw, 174vw'; } box.append(...c.childNodes); $('.thing').append(box); } // a wide picture fills the height of the card, so it is drawn wider than the card

const others = shownReleases(rows, today).filter((r) => r !== me), near = (r) => Math.abs(Date.parse(r.releaseDate) - Date.parse(today)); let left = '';
$('.small-fan').replaceChildren(...[...others].sort((a, b) => near(a) - near(b)).slice(0, 6).sort((a, b) => others.indexOf(a) - others.indexOf(b)).map((r) => { const c = bare(r, (left = releaseInk(r, left))); const i = c.querySelector('.pic'); if (i) i.sizes = r.image ? '(min-width: 60rem) 34vw, 68vw' : '(min-width: 60rem) 15vw, 30vw'; c.append(link('/shop/' + encodeURIComponent(r.id) + '/', r.headline, 'jump')); return c; }));

// A night belongs to a set when it is the same game and its title holds the set's short name.
const short = me.name.replace(/\s*\(.*?\)/g, '').replace(/^Booster Pack[^:]*: /, '').split(':')[0].toLowerCase();
fresh.then(({ ok, data }) => { const e = ok && data.events.find((x) => !x.cancelled && x.date >= today && x.game === me.gameId && x.title.toLowerCase().includes(short)); if (!e) return;
  const p = $('.linked'), { word, href } = champLine(e, unsure(e.date, holiday, data.days)), when = DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + ' ' + say(e.date) + (e.time ? ', ' + fmtTime(e.time) : '');
  p.append(el('b', '', 'Play it here. '), e.title + ', ' + when + '. ', href ? link(href, word, 'all') : word + '.'); p.hidden = false; });
// Nothing typed in, still loading or not reachable all read the same: ask at the counter.
stock().then(({ ok, data }) => { const mine = ok ? data.items.filter((i) => i.release_id === me.id) : []; if (!mine.length) return;
  $('.here .lot').replaceChildren(...mine.sort((a, b) => (b.qty > 0) - (a.qty > 0)).map(itemRow)); $('.here').hidden = false; $('.shelf-line').replaceChildren('You pay at the counter. ', link('#here', 'See what is here now', 'all')); checkTheme(); });
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
