// One set. The page is whole without this file; it adds today's words, what comes next, the game's other sets on the ledge, the night and the stock that go with the set, and the fan at the end.
import { stock } from './api.js';
import { el, link } from './cards.js';
import { DAY_SHORT, fmtTime } from './hours.js';
import { itemRow } from './items.js';
import { GAMES, dateText, dayParts, seatHref, takesSeats, unsure } from './nights.js';
import { nightFor } from './play.js';
import { isOut, preOf, releaseCard, shownReleases } from './releases.js';
import { $, $$, fresh, holiday, min, read, today } from './shell.js';
import { checkTheme, news } from './theme.js';

const rows = read('releases-data'), one = $('.one'), me = rows.find((r) => r.id === one.dataset.set), say = (date) => dateText(dayParts(date));
const out = isOut(me.releaseDate, today), pre = preOf(me, today);
$('.ledge .date').replaceChildren(el('b', '', out ? 'Out now' : 'Out ' + say(me.releaseDate)), ' ', el('span', '', out ? 'since ' + say(me.releaseDate) : pre ? 'prerelease from ' + say(pre) : ''));
if (out) for (const n of $$('[data-soon]')) n.remove(); // "not announced yet", "once it is out" and the line on its prerelease, from the day the set is out
const page = (r) => '/shop/' + encodeURIComponent(r.id) + '/', shown = shownReleases(rows, today), kin = rows.filter((r) => r !== me && r.gameId === me.gameId).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
const next = kin.find((r) => !isOut(r.releaseDate, today)); // the game's next set after today, also on the page of a later one
$('.next').hidden = !next; if (next) $('.next').replaceChildren('Next in ' + GAMES[me.gameId] + ', ' + say(next.releaseDate) + ': ', link(page(next), next.short), '.');

// The game's other sets without a box on the ledge, soonest first; one with a box is under Other sets. One that has left the shelves is not here either.
const ledge = $('.kin'), here = ledge ? kin.filter((r) => !r.product && shown.includes(r)) : [];
for (const r of here) {
  const li = $('#kin-t').content.firstElementChild.cloneNode(true), box = $('.stands', li); li.dataset.set = r.id; $('a', li).href = page(r); $('.from', li).textContent = (r === next ? 'Next' : 'Also') + ' from ' + GAMES[r.gameId]; $('.name', li).textContent = r.short; $('.out', li).textContent = isOut(r.releaseDate, today) ? 'Out now' : 'Out ' + say(r.releaseDate);
  const c = releaseCard(r, today, '', false), s = el('span', c.className); for (const x of $$('.txt, .back, .sheen', c)) x.remove(); s.append(...c.childNodes); s.dataset.card = ''; box.append(s);
  ledge.append(li);
}
if (ledge && !here.length) { ledge.remove(); one.classList.add('alone'); }

// The rest in a small fan, the six nearest to today, in the order of their dates, each without the small print.
const near = (r) => Math.abs(Date.parse(r.releaseDate) - Date.parse(today));
$('.small-fan').replaceChildren(...shown.filter((r) => r !== me && !here.includes(r)).sort((a, b) => near(a) - near(b)).slice(0, 6).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate)).map((r) => { const c = releaseCard(r, today, '', false), i = $('.pic', c); for (const x of $$('.foot, .back, .sheen, .note', c)) x.remove(); if (i) i.sizes = '(min-width: 60rem) 10vw, 20vw'; c.append(link(page(r), r.headline, 'jump')); return c; }));

// One night, or that the game has none in these four weeks. Without the live list the page says neither.
fresh.then(({ ok, data }) => { const hit = ok && nightFor(me, out, data.events, today, min), p = $('.linked'); if (!hit) return;
  if (hit.none) { p.append(el('b', '', GAMES[me.gameId] + ' nights. '), 'None in these four weeks. Tell us at the counter that you want one.'); p.hidden = false; return; }
  const { night: e, own } = hit, check = unsure(e.date, holiday, data.days), when = DAY_SHORT[new Date(e.date + 'T12:00:00Z').getUTCDay()] + ', ' + say(e.date) + (e.time ? ' at ' + fmtTime(e.time) : '');
  p.append(el('b', '', own ? 'Play it here. ' : 'Play ' + GAMES[me.gameId] + ' here. '), link(!check && takesSeats(e) ? seatHref(e) : '/events/', e.title + ', ' + when), check ? '. Check first.' : ''); p.hidden = false; if (own && /pre-?release/i.test(e.title)) for (const asks of $$('.asks')) asks.remove(); }).then(checkTheme); // the new line may lie where the button rests
// Nothing typed in, still loading or not reachable all read the same: ask at the counter.
stock().then(({ ok, data }) => { const mine = ok ? data.items.filter((i) => i.release_id === me.id) : []; if (!mine.length) return; news(() => {
  $('.here .lot').replaceChildren(...mine.sort((a, b) => (b.qty > 0) - (a.qty > 0)).map(itemRow)); $('.here').hidden = false; $('.shelf-line').replaceChildren('You pay at the counter. ', link('#here', 'See what is here now', 'all')); checkTheme(); }); });
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
