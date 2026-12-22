// Puts Home together from the page's data blocks; live data corrects it.
import { inkFor, releaseInk, suitOf } from './art.js';
import { card, champCards, dateBacks, dayCards } from './cards.js';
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
    return card({ cls: 'way', ink, top: '', big: name, suits: [suit], art: [['s-' + suit]], lead: name, note: line ?? kindLine({ game: 'magic', title: name })[1], foot: wayFoot(on, today, openDays, check), pick: 'Pick up ' + name });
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
  const titles = champRows(events.oneoffs, today, isLive && rows), champs = champCards(titles, false, check); let left = '';
  setHand(2, wayCards(rows, today, Object.keys(week7).filter((d) => week7[d]).map(Number), check));
  setHand(1, [...sets.map((r) => releaseCard(r, today, (left = releaseInk(r, left)))), ...champCards(titles.filter((x) => !x.cancelled), true, check).slice(0, 1)]);
  $('.champs').hidden = !champs.length; $('.champs .spread').replaceChildren(...champs);
  if (isLive === undefined) dateBacks($('.hand'), week); else setHand(0, dayCards(week, min));
  drawWeek(week, min);
}
const ours = builtIn(events, tz, at);
draw(ours);
startHand();

// "+3 more": to that day in the list.
document.addEventListener('click', (e) => { const a = e.target.closest('a.more[href^="#day-"]'); if (!a) return; e.preventDefault(); goTo(document.getElementById(a.hash.slice(1))); });
// Looked at again on another day or an hour later: start over. Only here, never on a page with a form.
const again = () => { if (document.visibilityState === 'visible' && navigator.onLine && isOld(at, new Date(), tz)) location.reload(); };
document.addEventListener('visibilitychange', again); addEventListener('pageshow', (e) => { again(); if (e.persisted && last[2] !== undefined) draw(...last); }); // a seat you just took on Events

fresh.then(({ ok, data }) => { showWeek(ok, () => { if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } else draw(ours, [], false); }); checkTheme(); });
drawRest(rest, today);
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
