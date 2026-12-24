// Puts Home together from the page's data blocks; live data corrects it.
import { SUITS, inkFor, suitOf } from './art.js';
import { card, champCard, dateBacks, dayCards, link } from './cards.js';
import { setHand, startHand } from './hand.js';
import { builtIn, champRows, counted, isOld, joins, kindLine, seatHref, seatWord, sevenDays, teacher, tonight, unsure, wayFoot } from './nights.js';
import { releaseCard } from './releases.js';
import { $, at, fresh, goTo, holiday, min, read, today, tz, week7 } from './shell.js';
import { drawRest, startStage } from './stage.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek, showWeek } from './week.js';

// The third hand, one card per way to play. Here, because no other page has it.
const WAYS = [['crown', 'Commander'], ['pack', 'Draft'], ['banner', 'Standard'], ['coin', 'Pauper'], ['glass', 'Premodern'], ['die', 'Tabletop', kindLine({ game: 'tabletop', title: 'board game' })[1]],
  ['book', 'Magic Academy', 'Learn Magic from the start, or how to choose cards for a deck of your own.']];
function wayCards(rows, today, openDays, check) {
  let left = '';
  return WAYS.map(([suit, name, line], i) => {
    const on = rows.filter((e) => !e.cancelled && suitOf(e) === suit);
    const ink = inkFor(suit, [left]); left = ink;
    return card({ cls: 'way', ink, top: '', big: SUITS[suit], suits: [suit], art: [['s-' + suit]], lead: name, note: line ?? kindLine({ game: 'magic', title: name })[1], foot: wayFoot(on, today, openDays, check), pick: 'Pick up ' + name });
  });
}

const events = read('events-data');

const { sets, rest } = startStage(read('releases-data'), today);
// The nights, the dates with their own hours, isLive = from the live list. Not known yet: tonight's line does not wait, the cards stay face down.
let last;
function draw(...now) {
  last = now; const [list, days, isLive] = now, rows = counted(list), check = (date) => unsure(date, holiday, days), week = sevenDays(rows, week7, tz, at, holiday, days), t = tonight(week, min), go = $('.go-seat');
  $('.say-now').textContent = t.say + '.'; $('.say-more span').textContent = t.more; $('.teach').textContent = teacher(rows, { date: today, min }, check);
  const seat = t.event && joins(t.event); go.hidden = !t.event && !t.go;
  go.classList.toggle('map', !seat); go.href = seat ? seatHref(t.event) : $('.visit .btn').href; go.textContent = seat ? seatWord(t.event) : 'Get directions';
  const dates = champRows(events.oneoffs, today, isLive && rows).filter((x) => !x.cancelled), title = dates.filter((x) => x.title === dates[0].title); // the next championship; Events has them all
  setHand(2, wayCards(rows, today, Object.keys(week7).filter((d) => week7[d]).map(Number), check));
  setHand(1, [...sets.map((r) => { const c = releaseCard(r, today); c.querySelector('.lead').replaceChildren(link('/shop/' + r.id + '/', r.headline)); return c; }), ...(title[0] ? [champCard(title, { next: true, check })] : [])]);
  $('.champs').hidden = !title[0]; $('.champs .spread').replaceChildren(...(title[0] ? [champCard(title, { check })] : []));
  if (isLive === undefined) dateBacks($('.hand'), week); else setHand(0, dayCards(week, min));
  drawWeek(week, min);
}
const ours = builtIn(events, tz, at);
draw(ours);
startHand();

// "+3 more" on the day that stands here in full: to it in the list. The other days are on Events.
document.addEventListener('click', (e) => { const li = document.getElementById(e.target.closest('.card .more')?.hash.slice(1)); if (li) { e.preventDefault(); goTo(li); } });
// Looked at again on another day or an hour later: start over. Only here, never on a page with a form.
const again = () => { if (document.visibilityState === 'visible' && navigator.onLine && isOld(at, new Date(), tz)) location.reload(); };
document.addEventListener('visibilitychange', again); addEventListener('pageshow', (e) => { again(); if (e.persisted && last[2] !== undefined) draw(...last); }); // a seat you just took on Events

fresh.then(({ ok, data }) => { showWeek(ok, () => { if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } else draw(ours, [], false); }); checkTheme(); });
drawRest(rest, today);
delete document.documentElement.dataset.wait; document.documentElement.early?.click(); // last line: all of it worked, see theme-init.js
