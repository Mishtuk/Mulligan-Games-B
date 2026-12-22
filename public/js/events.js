// Events: seven cards that turn when the live week is in, a filter by suit or game, the week list, three more weeks, championships and the seat form.
import { $, $$, at, fresh, goTo, holiday, min, read, today, tz, week7 } from './shell.js';
import { icon, suitOf, suitOfGame } from './art.js';
import { save } from './calendar.js';
import { champCards, dateBacks, dayCards, el, fit, link } from './cards.js';
import { startForm } from './forms.js';
import { GAMES, builtIn, champRows, counted, joins, money, own, seatHref, seatText, seatWord, sevenDays, state, stateWord, takesSeats, teacher, unsure } from './nights.js';
import { checkTheme } from './theme.js';
import { SUITS, suitIds } from './suits.js';
import { drawSale, drawWeek, showWeek } from './week.js';
import { fmtTime } from './hours.js';

const events = read('events-data'), url = new URLSearchParams(location.search), select = $('#f-event_id'), mine = $('.your-night');
const game = Object.hasOwn(GAMES, url.get('game') ?? '') ? url.get('game') : ''; // a link can ask for a whole game
let weeks = [], last, ready = false, only = game;
const fits = (e) => !only || suitOf(e) === only || e.game === only, dayOf = (e) => weeks.flat().find((d) => d.date === e.date);

function calButton(b, e) { b.replaceChildren(icon('cal'), el('span', 'vh', 'Add to calendar, ' + e.title + ', ' + dayOf(e).name + ' ' + dayOf(e).mon + ' ' + dayOf(e).dom)); b.onclick = () => save(e); return b; }

// What the store wrote about a night: here in full, also when it is cancelled. Nowhere else.
const told = (e) => { const t = (e.notes ?? '').replace(/\s+/g, ' ').trim(); return t ? [el('small', 'told', t)] : []; };

function drawCards() {
  $('.deal').replaceChildren(...dayCards(weeks[0], min).map((c, i) => {
    const d = weeks[0][i], rows = [...c.querySelectorAll('.ev > li')], q = (s) => c.querySelector(s), best = d.events.map((e, k) => [k, joins(e) && !e.cancelled ? 0 : 1]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, 2).map(([k]) => k);
    q('.pick')?.remove(); q('.sheen').remove(); rows.forEach((r, k) => { r.querySelector('.seat')?.remove(); if (!best.includes(k)) r.remove(); });
    const more = d.events.length - Math.min(rows.length, 2); if (!d.shut) q('.foot')?.replaceChildren(more > 0 ? '+' + more + ' more' : d.doors.line);
    if (d.shut && !i) q('.idx').append(el('span', 'closed', 'Closed')); // on a phone in the place of the signs
    if (!q('.tag')) { const t = el('p', 'tag'); t.append(el('b', '', d.short + ' ' + d.dom), ' ', el('span', '', '')); q('.back').append(t); }
    const off = !!only && !d.events.some(fits); c.classList.toggle('off', off); q('.face').ariaHidden = off || null;
    if (!off) { const a = link('#day-' + d.date, d.name + ', ' + d.mon + ' ' + d.dom, 'jump'); c.append(a); }
    return c;
  }));
}
// A closed day above the large one is a line inside it, with the same id.
function drawList() {
  const week = weeks[0]; drawWeek(week, min, true);
  week.forEach((d) => {
    const li = $('#day-' + d.date); li.hidden = !!only && !d.events.some(fits);
    li.querySelectorAll('.row').forEach((r, k) => { const e = d.events[k], b = r.querySelector('.cal'); r.hidden = !fits(e); r.querySelector('.name').after(...told(e)); if (/off|past|on/.test(state(e, d.i === 0, min, d.doors))) b.remove(); else calButton(b, e); });
  });
}
function drawAfter() {
  const all = weeks.slice(1), open = $$('.week-after').map((x) => x.open), wide = $('.page').offsetWidth >= 60 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  $('.weeks').replaceChildren(...all.map((week, i) => {
    const box = el('details', 'week-after'), top = el('summary'), list = el('ul'), a = week[0], z = week[6], rows = week.flatMap((d) => d.events).filter(fits), n = rows.filter((e) => !e.cancelled).length; box.open = wide || !!only || !!open[i];
    top.append(el('h3', '', a.mon + ' ' + a.dom + ' to ' + (a.mon === z.mon ? '' : z.mon + ' ') + z.dom), el('span', 'count', n === 1 ? '1 event' : n + ' events')); box.append(top, list);
    for (const d of week) {
      const shut = d.own && d.shut && (!only || d.events.some(fits)), day = d.short + ' ' + d.dom; if (shut) { const li = el('li', 'new-day'); li.append(el('b', 'dom', day), el('span', 'what', 'Closed')); list.append(li); } // the store closed this date itself
      d.events.filter(fits).forEach((e, k) => {
      const s = state(e, false, 0, d.doors), word = stateWord(e, s), li = el('li', 'st-' + s + (k || shut ? '' : ' new-day')), what = el('span', 'what'), small = el('small'), b = el('button', 'cal'); b.type = 'button';
      li.append(el('b', 'dom', k || shut ? '' : day), el('b', 'time', e.time ? fmtTime(e.time) : ''), what); what.append(el('span', 'name', e.title), ...told(e), small); if (!e.time) small.append('Time to be announced. ');
      if (word) small.append(word); else { const facts = [money(e.fee_cents), seatText(e) === 'full' ? 'Full' : seatText(e)].filter(Boolean).join(', '); if (facts) small.append(facts + '. ');
        if (joins(e)) { const a = link(seatHref(e), seatWord(e), 'seat'); a.append(el('span', 'vh', ', ' + e.title + ', ' + d.name + ' ' + d.mon + ' ' + d.dom)); small.append(a); } else small.append(seatWord(e)); }
      if (s !== 'off') li.append(calButton(b, e));
      list.append(li);
    }); }
    if (!rows.length) box.append(el('p', 'rest', only ? 'None this week.' : 'Nothing booked yet.')); return box;
  }));
}
function drawSuits() {
  // Magic has many suits, so a link that asks for all of it gets a button of its own.
  const box = $('.suits'), ids = ['', ...(game ? [game] : []), ...suitIds(weeks.flat().flatMap((d) => d.events)).filter((s) => SUITS[s] !== GAMES[game])];
  if ($$('button', box).map((b) => b.dataset.suit).join() !== ids.join()) box.replaceChildren(...ids.map((s) => { const b = el('button'); b.type = 'button'; b.dataset.suit = s; b.append(icon(!s ? 'fan' : GAMES[s] ? suitOfGame(s) : s), el('span', '', !s ? 'Every night' : GAMES[s] ?? SUITS[s])); return b; }));
  for (const b of $$('button', box)) b.ariaPressed = b.dataset.suit === only;
}
function drawNone() {
  const none = $('#no-night'), name = SUITS[only] ?? GAMES[only], here = weeks[0].some((d) => d.events.some(fits)), later = weeks.slice(1).flat().find((d) => d.events.some(fits)); none.hidden = here;
  $('.after').hidden = !here && !later; $('#week').hidden = !here; if (here) return;
  none.querySelector('b').textContent = 'No ' + name + ' this week.';
  none.querySelector('p').textContent = later ? 'Next one is ' + later.name + ', ' + later.mon + ' ' + later.dom + '. It is in the list below.' : 'None in the next four weeks either. Tell us at the counter that you want one.';
}
const inSight = (b) => b?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // on a phone nine games are wider than the page
function choose(s) { only = s; drawSuits(); inSight($('.suits [aria-pressed="true"]')); if (ready) flip(); drawList(); drawAfter(); if (ready) drawNone(); checkTheme(); }
$('.suits').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.suit); }); $('.suits').addEventListener('focusin', (e) => inSight(e.target));
// Cards without that game turn face down, the others stay. The first time every card in the page is a back, so all of them turn up.
function flip() { const old = $$('.deal .card').map((c) => c.classList.contains('off')); drawCards(); const now = $$('.deal .card'), next = now.map((c) => c.classList.contains('off')); if (old.length !== now.length) return; now.forEach((c, i) => c.classList.toggle('off', old[i])); $('.deal').offsetWidth; now.forEach((c, i) => c.classList.toggle('off', next[i])); }

/* ---------- the seat form ---------- */
const openNights = () => weeks.flat().flatMap((d, i) => d.events.filter((e) => takesSeats(e) && /free|full/.test(state(e, i === 0, min, d.doors))).map((e) => ({ e, d, week: Math.floor(i / 7) })));
function drawNights(id = select.value) {
  const list = openNights(), groups = ['This week', 'Next week', 'In two weeks', 'In three weeks'].map((name, w) => { const g = el('optgroup'); g.label = name; g.append(...list.filter((x) => x.week === w).map(({ e, d }) => { const o = el('option', '', d.short + ' ' + d.mon + ' ' + d.dom + (e.time ? ', ' + fmtTime(e.time) : '') + ': ' + e.title + (e.seats_left === 0 ? ' (full, waitlist)' : '')); o.value = e.id; return o; })); return g; });
  select.replaceChildren(select.options[0], ...groups.filter((g) => g.children.length)); select.value = list.some(({ e }) => e.id === id) ? id : ''; drawMine();
}
function drawMine() {
  const hit = openNights().find(({ e }) => e.id === select.value), old = mine.firstElementChild; sayParty(); if (!ready) return;
  const c = dayCards([{ ...(hit?.d ?? { ...weeks[0][0], doors: {} }), i: hit?.d === weeks[0][0] ? 0 : 2, shut: false, events: hit ? [hit.e] : [] }], min)[0], q = (s) => c.querySelector(s);
  q('.pick')?.remove(); q('.sheen').remove(); q('.foot')?.remove(); q('.tag')?.remove(); for (const a of c.querySelectorAll('.seat')) a.remove(); c.dataset.id = select.value;
  const same = old.dataset.id === select.value; mine.replaceChildren(c); c.classList.toggle('off', !hit || !same); if (hit && !same) { mine.offsetWidth; c.classList.remove('off'); } fit(); // the same night with a new count does not turn again
}
// A party that does not fit is told before it sends: how many are left, and that the button now joins the waitlist.
const people = () => +$('[name=people]:checked').value;
function sayParty() {
  const n = people(), left = night()?.e.seats_left ?? Infinity, note = $('.people small'), over = n > left;
  note.textContent = !over || !left ? '' : (left === 1 ? '1 seat left. Choose 1' : left + ' seats left. Choose ' + left) + ', or join the waitlist for ' + (n === 2 ? 'both' : 'all ' + n) + '.';
  $('#signup [type=submit]').textContent = over ? 'Join the waitlist' : n > 1 ? 'Hold my seats' : 'Hold my seat';
}
for (const r of $$('[name=people]')) r.addEventListener('change', sayParty);
const night = () => openNights().find(({ e }) => e.id === select.value);
const seatForm = startForm($('#signup'), { reset: () => drawNights(''), done: ({ waitlist, data }) => { const { e, d } = weeks.flat().flatMap((d) => d.events.map((e) => ({ e, d }))).find(({ e }) => e.id === data.get('event_id')), n = +data.get('people'), many = n > 1 ? n + ' seats: ' : '1 seat: ', when = d.name + ', ' + d.mon + ' ' + d.dom + (e.time ? ' at ' + fmtTime(e.time) : '');
  if (!waitlist && e.seats) { own[e.id] = [Math.max(0, (e.seats_left ?? e.seats) - n), Date.now()]; try { sessionStorage.setItem('held', JSON.stringify(own)); } catch { /* storage blocked: only this page counts it */ } draw(...last); }
  return waitlist ? ['You are on the waitlist', many + e.title + ', ' + when + '.', 'The store moves people up by hand. No email goes out.', 'Message us on Instagram before you come, or ask at the counter.']
    : [n > 1 ? 'Your ' + n + ' seats are held' : 'Your seat is held', many + e.title + ', ' + when + '.', (e.fee_cents > 0 ? money(e.fee_cents) + (n > 1 ? ' each,' : '') + ' at the counter. ' : '') + 'Give your name when you come in.', 'No email follows, so note the date.']; } });
select.addEventListener('change', () => { $('#not-that').hidden = true; drawMine(); });
function pickNight(id) { drawNights(id); $('#not-that').hidden = !!select.value; if (select.value) seatForm.mark(select, ''); $('#signup').hidden = false; $('#signup-sent').hidden = true; goTo($('#seat')); }
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href*="/events/?night="]'), day = ev.target.closest('a[href^="#day-"]');
  if (a) { ev.preventDefault(); pickNight(new URLSearchParams(new URL(a.href).search).get('night')); }
  if (day) { ev.preventDefault(); goTo(document.getElementById(day.hash.slice(1))); }
});
$('#no-night button').addEventListener('click', () => { choose(''); $('.suits button').focus(); });

// rows = the nights; days = the dates with their own hours; isLive = from the live list, so the championships follow them too
function draw(...now) {
  last = now; const [list, days, isLive] = now, rows = counted(list), check = (date) => unsure(date, holiday, days), titles = champRows(events.oneoffs, today, isLive && rows), n = titles.filter((e) => !e.cancelled).length;
  weeks = [0, 7, 14, 21].map((from) => sevenDays(rows, week7, tz, at, holiday, days, from)); $('.teach').textContent = teacher(rows, { date: today, min }, check);
  drawSuits(); if (ready) { flip(); drawNone(); } else dateBacks($('.deal'), weeks[0]);
  drawList(); drawAfter(); drawNights();
  $('.climb').hidden = !titles.length; $('.stairs').replaceChildren(...champCards(titles, false, check)); $('.climb .words p').hidden = !n;
  $('.climb .words p').textContent = (n === 1 ? 'One date' : (['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n - 2] ?? n) + ' dates') + ' at our own tables. cEDH is Commander, played to win. Register ahead on TopDeck.'; fit();
}
const ours = builtIn(events, tz, at), asked = url.get('night') ?? '';
draw(ours); if (asked) { drawNights(asked); $('#not-that').hidden = !!select.value || !/-\d{4}-\d\d-\d\d$/.test(asked); } // a weekly night that is over or not open: the message has its place at once, unseen until the live list is in
new ResizeObserver(fit).observe($('.deal')); // also when the letters have loaded
matchMedia('(min-width: 60rem)').addEventListener('change', drawAfter); // the weeks stand open on a wide page and have no button there
fresh.then(({ ok, data }) => {
  ready = true; showWeek(ok, () => { if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } else draw(ours, [], false); }); checkTheme();
  if (!asked) return;
  if (!select.value) drawNights(asked); $('#not-that').hidden = !!select.value;
});
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
