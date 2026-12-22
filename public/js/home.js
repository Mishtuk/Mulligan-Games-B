// Puts Home together. Everything it needs is in the page's data blocks; live data only corrects it.
import { live } from './api.js';
import { toWeek, zoned } from './hours.js';
import { champCards, dayCards, releaseCard, releaseInk, wayCards } from './cards.js';
import { setHand, startHand } from './hand.js';
import { builtIn, champRows, isOld, joins, seatHref, seatWord, sevenDays, teacher, tonight } from './nights.js';
import { paintHours } from './shell.js';
import { drawRest, startStage } from './stage.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek } from './week.js';

const read = (id) => JSON.parse(document.getElementById(id).textContent), $ = (s) => document.querySelector(s);
const { tz, hours, holiday } = read('hours-data'), week7 = toWeek(hours), events = read('events-data'), at = new Date(), { date: today, min } = zoned(tz, at);

const { sets, rest } = startStage(read('releases-data'), today);
// rows = the nights to show; days = the dates with their own hours; fresh = they came from the live list, so the championships follow them too
function draw(rows, days, fresh) {
  const week = sevenDays(rows, week7, tz, at, holiday, days), t = tonight(week, min), go = $('.go-seat');
  $('.say-now').textContent = t.say + '.'; $('.say-more').textContent = t.more; $('.teach').textContent = teacher(rows, today);
  const seat = t.event && joins(t.event); go.hidden = !t.event && !t.go;
  go.href = seat ? seatHref(t.event) : $('.visit .btn').href; go.textContent = seat ? seatWord(t.event) : 'Get directions';
  const titles = champRows(events.oneoffs, today, fresh && rows), champs = champCards(titles); let left = '';
  setHand(0, dayCards(week, min)); setHand(2, wayCards(rows, Object.keys(week7).filter((d) => week7[d]).map(Number)));
  setHand(1, [...sets.map((r) => releaseCard(r, today, (left = releaseInk(r, left)))), ...champCards(titles.filter((x) => !x.cancelled), true).slice(0, 1)]);
  $('.champs').hidden = !champs.length; $('.champs .spread').replaceChildren(...champs);
  drawWeek(week, min); paintHours(rows, at, days); $('#notice')?.toggleAttribute('hidden', !week.some((d) => d.doors.holiday));
}
draw(builtIn(events, tz, at));
startHand();

// "+3 more": jump to that day in the list and say where you are.
document.addEventListener('click', (e) => { const a = e.target.closest('a.more[href^="#day-"]'); if (!a) return; e.preventDefault(); const li = document.getElementById(a.hash.slice(1)); li.tabIndex = -1; li.scrollIntoView({ block: 'start' }); li.focus({ preventScroll: true }); });
// Home looked at again on another day, or an hour later: start over. Only here: a page with a form never reloads by itself.
const again = () => { if (document.visibilityState === 'visible' && navigator.onLine && isOld(at, new Date(), tz)) location.reload(); };
document.addEventListener('visibilitychange', again); addEventListener('pageshow', again);

live().then(({ ok, data }) => { if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } $('#check').hidden = ok; checkTheme(); });
drawRest(rest, today);
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
