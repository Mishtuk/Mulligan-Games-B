// One set. The page is whole without this file; it adds today's words, what comes next, the game's other sets on the ledge, the night and the stock that go with the set, and the fan at the end.
import { stock } from './api.js';
import { el, link, pic, releaseCard, releaseInk } from './cards.js';
import { DAY_SHORT, fmtTime } from './hours.js';
import { itemRow } from './items.js';
import { GAMES, dayParts, seatHref, state, takesSeats, unsure } from './nights.js';
import { isOut, shownReleases } from './releases.js';
import { $, $$, fresh, holiday, min, read, today } from './shell.js';
import { checkTheme } from './theme.js';

const rows = read('releases-data'), one = $('.one'), me = rows.find((r) => r.id === one.dataset.set), say = (date) => { const d = dayParts(date); return d.mon + ' ' + d.dom; };
const out = isOut(me.releaseDate, today), pre = me.prereleaseDate > today;
$('.ledge .date').replaceChildren(el('b', '', out ? 'Out now' : 'Out ' + say(me.releaseDate)), ' ', el('span', '', out ? 'since ' + say(me.releaseDate) : pre ? 'prerelease from ' + say(me.prereleaseDate) : ''));
const asks = el('p', '', 'Prerelease here? Ask at the counter.'); if (pre) $('.line').after(asks);
if (out) for (const n of $$('[data-soon]')) n.remove(); // "not announced yet", from the day the set is out
const page = (r) => '/shop/' + encodeURIComponent(r.id) + '/', shown = shownReleases(rows, today), kin = rows.filter((r) => r !== me && r.gameId === me.gameId).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
const next = kin.find((r) => !isOut(r.releaseDate, today)); // the game's next set after today, also on the page of a later one
if (next) { $('.next').append('Next in ' + GAMES[me.gameId] + ', ' + say(next.releaseDate) + ': ', link(page(next), next.short), '.'); $('.next').hidden = false; }

// The game's other sets on the ledge, soonest first: a box, or the set's card. One that has left the shelves is not here either.
const ledge = $('.kin'), here = ledge ? kin.filter((r) => shown.includes(r)) : [];
for (const r of here) {
  const li = $('#kin-t').content.firstElementChild.cloneNode(true), box = $('.stands', li); li.dataset.set = r.id; $('a', li).href = page(r); $('.name', li).textContent = r.short; $('.out', li).textContent = isOut(r.releaseDate, today) ? 'Out now' : 'Out ' + say(r.releaseDate);
  if (r.product) { const i = el('img'); i.alt = ''; i.sizes = '(min-width: 60rem) 23vw, 40vw'; Object.assign(i, pic(r.product)); box.append(i); }
  else { const c = releaseCard(r, today, releaseInk(r, one.className.match(/ink-(\w+)/)[1]), false), s = el('span', c.className), i = $('.pic', c); for (const x of $$('.txt, .back, .sheen', c)) x.remove(); if (i) { i.loading = 'eager'; i.sizes = '(min-width: 60rem) 34vw, 95vw'; } s.append(...c.childNodes); box.append(s); }
  ledge.append(li);
}
if (ledge && !here.length) { ledge.remove(); one.classList.add('alone'); }

// The rest in a small fan, each without the small print.
const bare = (r, ink) => { const c = releaseCard(r, today, ink, false); for (const x of $$('.foot, .back, .sheen, .note', c)) x.remove(); return c; };
const others = shown.filter((r) => r !== me && !here.includes(r)), near = (r) => Math.abs(Date.parse(r.releaseDate) - Date.parse(today)); let left = '';
$('.small-fan').replaceChildren(...[...others].sort((a, b) => near(a) - near(b)).slice(0, 6).sort((a, b) => others.indexOf(a) - others.indexOf(b)).map((r) => { const c = bare(r, (left = releaseInk(r, left))); const i = c.querySelector('.pic'); if (i) i.sizes = r.image ? '(min-width: 60rem) 34vw, 68vw' : '(min-width: 60rem) 15vw, 30vw'; c.append(link(page(r), r.headline, 'jump')); return c; }));

// One night: the set's own, when a night of its game has the set's short name in the title, else the game's next. Not one that is cancelled or has started.
const short = me.short.replace(/ \(.*/, '').split(':')[0].toLowerCase();
fresh.then(({ ok, data }) => { const nights = ok ? data.events.filter((x) => x.game === me.gameId && /free|full/.test(state(x, x.date === today, min))) : [], own = nights.find((x) => x.title.toLowerCase().includes(short)), e = own ?? nights[0]; if (!e) return;
  const p = $('.linked'), check = unsure(e.date, holiday, data.days), when = DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + ', ' + say(e.date) + (e.time ? ' at ' + fmtTime(e.time) : '');
  p.append(el('b', '', own ? 'Play it here. ' : 'Play ' + GAMES[me.gameId] + ' here. '), link(!check && takesSeats(e) ? seatHref(e) : '/events/', e.title + ', ' + when), check ? '. Check first.' : ''); p.hidden = false; if (own && /pre-?release/i.test(own.title)) asks.remove(); }).then(checkTheme); // the new line may lie where the button rests
// Nothing typed in, still loading or not reachable all read the same: ask at the counter.
stock().then(({ ok, data }) => { const mine = ok ? data.items.filter((i) => i.release_id === me.id) : []; if (!mine.length) return;
  $('.here .lot').replaceChildren(...mine.sort((a, b) => (b.qty > 0) - (a.qty > 0)).map(itemRow)); $('.here').hidden = false; $('.shelf-line').replaceChildren('You pay at the counter. ', link('#here', 'See what is here now', 'all')); checkTheme(); });
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
