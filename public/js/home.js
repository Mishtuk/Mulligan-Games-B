// Puts Home together. Everything it needs is in the page's data blocks; live data only corrects it.
import { champCards, dayCards, releaseCard, releaseInk, wayCards } from './cards.js';
import { setHand, startHand } from './hand.js';
import { builtIn, champRows, isOld, joins, seatHref, seatWord, sevenDays, teacher, tonight, unsure } from './nights.js';
import { $, at, fresh, goTo, holiday, min, read, today, tz, week7 } from './shell.js';
import { drawRest, startStage } from './stage.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek } from './week.js';

const events = read('events-data');

const { sets, rest } = startStage(read('releases-data'), today);
// rows = the nights to show; days = the dates with their own hours; isLive = they came from the live list, so the championships follow them too
function draw(rows, days, isLive) {
  const check = (date) => unsure(date, holiday, days), week = sevenDays(rows, week7, tz, at, holiday, days), t = tonight(week, min), go = $('.go-seat');
  $('.say-now').textContent = t.say + '.'; $('.say-more').textContent = t.more; $('.teach').textContent = teacher(rows, { date: today, min }, check);
  const seat = t.event && joins(t.event); go.hidden = !t.event && !t.go;
  go.href = seat ? seatHref(t.event) : $('.visit .btn').href; go.textContent = seat ? seatWord(t.event) : 'Get directions';
  const titles = champRows(events.oneoffs, today, isLive && rows), champs = champCards(titles, false, check); let left = '';
  setHand(0, dayCards(week, min)); setHand(2, wayCards(rows, today, Object.keys(week7).filter((d) => week7[d]).map(Number), check));
  setHand(1, [...sets.map((r) => releaseCard(r, today, (left = releaseInk(r, left)))), ...champCards(titles.filter((x) => !x.cancelled), true, check).slice(0, 1)]);
  $('.champs').hidden = !champs.length; $('.champs .spread').replaceChildren(...champs);
  drawWeek(week, min);
}
draw(builtIn(events, tz, at));
startHand();

// "+3 more": jump to that day in the list and say where you are.
document.addEventListener('click', (e) => { const a = e.target.closest('a.more[href^="#day-"]'); if (!a) return; e.preventDefault(); goTo(document.getElementById(a.hash.slice(1))); });
// Home looked at again on another day, or an hour later: start over. Only here: a page with a form never reloads by itself.
const again = () => { if (document.visibilityState === 'visible' && navigator.onLine && isOld(at, new Date(), tz)) location.reload(); };
document.addEventListener('visibilitychange', again); addEventListener('pageshow', again);

fresh.then(({ ok, data }) => { if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } $('#check').hidden = ok; checkTheme(); });
drawRest(rest, today);
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
