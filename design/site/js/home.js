// Puts Home together. Everything it needs is in the page's data blocks; live data only corrects it.
import { live, now } from './fixtures.js';
import { openState, toWeek, zoned } from '/public/js/hours.js';
import { champCards, dayCards, releaseCard, releaseInk, wayCards } from './cards.js';
import { setHand, startHand } from './hand.js';
import { builtIn, joins, seatHref, seatWord, sevenDays, teacher, tonight } from './nights.js';
import { drawRest, startStage } from './stage.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek } from './week.js';

const read = (id) => JSON.parse(document.getElementById(id).textContent), $ = (s) => document.querySelector(s);
const { tz, hours } = read('hours-data'), week7 = toWeek(hours), events = read('events-data'), at = now(), { date: today, min } = zoned(tz, at);

const open = openState(week7, tz, at);
for (const n of document.querySelectorAll('.open-now')) { n.textContent = open.text; n.classList.toggle('is-open', open.open); }
for (const tr of document.querySelectorAll('.hours tr')) tr.classList.toggle('today', +tr.dataset.day === open.day);

function draw(rows) {
  const week = sevenDays(rows, week7, tz, at), t = tonight(week, min), go = $('.go-seat');
  $('.say-now').textContent = t.say + '.'; $('.say-more').textContent = t.more; $('.teach').textContent = teacher(rows, today);
  const seat = t.event && joins(t.event); go.hidden = !t.event && !t.go;
  go.href = seat ? seatHref(t.event) : $('.visit .btn').href; go.textContent = seat ? seatWord(t.event) : 'Get directions';
  setHand(0, dayCards(week, min)); setHand(2, wayCards(rows, Object.keys(week7).filter((d) => week7[d]).map(Number)));
  drawWeek(week, min);
}
draw(builtIn(events, tz, at));

const { sets, rest } = startStage(read('releases-data'), today); drawRest(rest, today);
let left = ''; const next = sets.map((r) => releaseCard(r, today, (left = releaseInk(r, left))));
setHand(1, [...next, ...champCards(events.oneoffs, today, true).slice(0, 1)]);
const champs = champCards(events.oneoffs, today); $('.champs').hidden = !champs.length; $('.champs .spread').replaceChildren(...champs);
startHand();

// "+3 more": jump to that day in the list and say where you are.
document.addEventListener('click', (e) => { const a = e.target.closest('a.more[href^="#day-"]'); if (!a) return; e.preventDefault(); const li = document.getElementById(a.hash.slice(1)); li.tabIndex = -1; li.scrollIntoView({ block: 'start' }); li.focus({ preventScroll: true }); });

live().then(({ ok, data }) => { if (ok) { draw(data.events); drawSale(data.sales, today); } $('#check').hidden = ok; checkTheme(); });
