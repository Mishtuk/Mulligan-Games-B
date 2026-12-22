// One set. The page is whole without this file; it adds today's words, the night and the stock that go with the set, and the fan at the end.
import { live, stock } from './fixtures.js';
import { $, read, today } from './shell.js';
import { el, link, releaseCard, releaseInk } from './cards.js';
import { itemRow } from './items.js';
import { dayParts, joins, seatHref, seatWord } from './nights.js';
import { checkTheme } from './theme.js';
import { DAY_SHORT, fmtTime } from '/public/js/hours.js';
import { isOut, shownReleases } from '/public/js/releases.js';

const rows = read('releases-data'), id = $('.one').dataset.set, me = rows.find((r) => r.id === id), date = $('.date'), say = (d) => { const p = dayParts(d); return p.mon + ' ' + p.dom; };
const out = isOut(me.releaseDate, today);
date.replaceChildren(el('b', '', out ? 'Out now' : say(me.releaseDate)), ' ', el('span', '', out ? 'since ' + say(me.releaseDate) : me.prereleaseDate > today ? 'in store. Prerelease ' + say(me.prereleaseDate) : 'in store'));
if (!me.product) { const c = releaseCard(me, today, releaseInk(me, $('.one').className.match(/ink-(\w+)/)[1]), false), box = el('div', c.className); for (const x of c.querySelectorAll('.foot, .back, .sheen, .note')) x.remove(); box.append(...c.childNodes); $('.thing').append(box); }

const others = shownReleases(rows, today).filter((r) => r.id !== id), near = (r) => Math.abs(Date.parse(r.releaseDate) - Date.parse(today)); let left = '';
$('.small-fan').replaceChildren(...[...others].sort((a, b) => near(a) - near(b)).slice(0, 6).sort((a, b) => others.indexOf(a) - others.indexOf(b)).map((r) => { const c = releaseCard(r, today, (left = releaseInk(r, left)), false); for (const x of c.querySelectorAll('.foot, .back, .sheen, .note')) x.remove(); c.append(link('/shop/' + encodeURIComponent(r.id) + '/', r.headline, 'jump')); return c; }));

// A night belongs to a set when it is the same game and its title holds the set's short name.
const short = me.name.replace(/\s*\(.*?\)/g, '').replace(/^Booster Pack[^:]*: /, '').split(':')[0].toLowerCase();
live().then(({ ok, data }) => { const e = ok && data.events.find((x) => !x.cancelled && x.date >= today && x.game === me.gameId && x.title.toLowerCase().includes(short)); if (!e) return;
  const p = $('.linked'), when = DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + ' ' + say(e.date) + (e.time ? ', ' + fmtTime(e.time) : ''); p.append(el('b', '', 'Play it here. '), e.title + ', ' + when + '. '); if (joins(e)) p.append(link(seatHref(e), seatWord(e), 'all')); else p.append('Just come in.'); p.hidden = false; });
// Nothing typed in, still loading or not reachable all read the same: ask at the counter.
stock().then(({ ok, data }) => { const mine = ok ? data.items.filter((i) => i.release_id === id) : []; if (!mine.length) return; $('.here .lot').replaceChildren(...mine.sort((a, b) => (b.qty > 0) - (a.qty > 0)).map(itemRow)); $('.here').hidden = false; $('.shelf-line').replaceChildren('You pay at the counter. ', link('#here', 'See what is here now', 'all')); checkTheme(); });
