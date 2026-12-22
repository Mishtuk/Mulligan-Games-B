// Events: seven open cards, a filter by suit or game, the week list, three more weeks, championships and the seat form.
import { live } from './fixtures.js';
import { $, $$, at, goTo, min, read, today, tz, week7 } from './shell.js';
import { icon, suitOf, suitOfGame } from './art.js';
import { save } from './calendar.js';
import { champCards, dayCards, el, link } from './cards.js';
import { startForm } from './forms.js';
import { builtIn, dayParts, joins, money, seatHref, seatText, seatWord, sevenDays, state, takesSeats, teacher } from './nights.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek } from './week.js';
import { fmtTime } from '/public/js/hours.js';

const SUITS = { crown: 'Commander', pack: 'Draft', banner: 'Standard', coin: 'Pauper', glass: 'Premodern', book: 'Academy', head: 'Legacy', hat: 'Magic', beast: 'Pokemon', ship: 'One Piece', rift: 'Riftbound', mic: 'Hololive', die: 'Tabletop', d20: 'D&D', fan: 'Other' };
const GAMES = { magic: 'Magic', pokemon: 'Pokemon', 'one-piece': 'One Piece', riftbound: 'Riftbound', hololive: 'Hololive', tabletop: 'Tabletop', dnd: 'D&D' };
const events = read('events-data'), url = new URLSearchParams(location.search), select = $('#f-event_id'), mine = $('.your-night');
let weeks = [], only = Object.hasOwn(GAMES, url.get('game') ?? '') ? url.get('game') : '', first = true;
const fits = (e) => !only || suitOf(e) === only || e.game === only, dayOf = (e) => weeks.flat().find((d) => d.date === e.date);

function calButton(b, e, words) { b.replaceChildren(icon('cal'), el('span', words ? '' : 'vh', 'Add to calendar'), el('span', 'vh', ', ' + e.title + ', ' + dayOf(e).name + ' ' + dayOf(e).mon + ' ' + dayOf(e).dom)); b.onclick = () => save(e); return b; }

function drawCards() {
  $('.deal').replaceChildren(...dayCards(weeks[0], min).map((c, i) => {
    const d = weeks[0][i], rows = [...c.querySelectorAll('.ev > li')], q = (s) => c.querySelector(s), best = d.events.map((e, k) => [k, joins(e) && !e.cancelled ? 0 : 1]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, 2).map(([k]) => k);
    q('.pick')?.remove(); q('.sheen').remove(); rows.forEach((r, k) => { r.querySelector('.seat')?.remove(); if (!best.includes(k)) r.remove(); });
    const more = d.events.length - Math.min(rows.length, 2); if (d.hours) q('.foot')?.replaceChildren(more > 0 ? '+' + more + ' more' : 'Open ' + d.open);
    if (!q('.tag')) { const t = el('p', 'tag'); t.append(el('b', '', d.short + ' ' + d.dom), ' ', el('span', '', '')); q('.back').append(t); }
    const off = !!only && !d.events.some(fits); c.classList.toggle('off', off); q('.face').ariaHidden = off || null;
    if (!off) { const a = link('#day-' + d.date, d.name + ', ' + d.mon + ' ' + d.dom, 'jump'); c.append(a); }
    return c;
  }));
}
function drawList() {
  const week = weeks[0]; drawWeek(week, min);
  week.forEach((d) => {
    const li = $('#day-' + d.date); li.hidden = !!only && !d.events.some(fits);
    li.querySelectorAll('.row').forEach((r, k) => { const e = d.events[k], b = r.querySelector('.cal'); r.hidden = !fits(e); if (/off|past|on/.test(state(e, d.i === 0, min))) b.remove(); else calButton(b, e, true); });
  });
}
function drawAfter() {
  const all = weeks.slice(1), wide = $('.page').offsetWidth >= 60 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  $('.weeks').replaceChildren(...all.map((week) => {
    const box = el('details', 'week-after'), top = el('summary'), list = el('ul'), a = week[0], z = week[6], n = week.flatMap((d) => d.events).filter(fits).length; box.open = wide || !!only;
    top.append(el('h3', '', a.mon + ' ' + a.dom + ' to ' + (a.mon === z.mon ? '' : z.mon + ' ') + z.dom), el('span', 'count', n === 1 ? '1 night' : n + ' nights')); box.append(top, list);
    for (const d of week) d.events.filter(fits).forEach((e, k) => {
      const li = el('li', 'st-' + state(e, false, 0) + (k ? '' : ' new-day')), what = el('span', 'what'), small = el('small'), full = e.seats_left === 0, b = el('button', 'cal'); b.type = 'button';
      li.append(el('b', 'dom', k ? '' : d.short + ' ' + d.dom), el('b', 'time', e.time ? fmtTime(e.time) : ''), what); what.append(el('span', 'name', e.title), small); if (!e.time) small.append('Time to be announced. ');
      if (e.cancelled) small.append('Cancelled'); else { const facts = [money(e.fee_cents), seatText(e) === 'full' ? 'Full' : seatText(e)].filter(Boolean).join(', '); if (facts) small.append(facts + '. ');
        if (joins(e)) { const s = link(seatHref(e), seatWord(e), 'seat'); s.append(el('span', 'vh', ', ' + e.title + ', ' + d.name + ' ' + d.mon + ' ' + d.dom)); small.append(s); } else small.append(seatWord(e)); li.append(calButton(b, e, false)); }
      list.append(li);
    });
    if (!n) box.append(el('p', 'rest', only ? 'None this week.' : 'Nothing booked yet.')); return box;
  }));
}
function drawSuits() {
  const all = weeks.flat().flatMap((d) => d.events).filter((e) => !e.cancelled), count = {}; for (const e of all) count[suitOf(e)] = (count[suitOf(e)] ?? 0) + 1;
  // A link can ask for a whole game. Magic has many suits, so it gets a button of its own then.
  const ids = Object.keys(count).sort((a, b) => count[b] - count[a]).filter((s) => SUITS[s] !== GAMES[only]);
  $('.suits').replaceChildren(...['', ...(GAMES[only] ? [only] : []), ...ids].map((s) => { const b = el('button'); b.type = 'button'; b.dataset.suit = s; b.ariaPressed = s === only; b.append(icon(!s ? 'fan' : GAMES[s] ? suitOfGame(s) : s), el('span', '', !s ? 'Every night' : GAMES[s] ?? SUITS[s])); b.addEventListener('click', () => choose(s)); return b; }));
}
function drawNone() {
  const none = $('#no-night'), name = SUITS[only] ?? GAMES[only], here = weeks[0].some((d) => d.events.some(fits)), later = weeks.slice(1).flat().find((d) => d.events.some(fits)); none.hidden = here;
  $('.after').hidden = !here && !later; $('#week').hidden = !here; if (here) return;
  none.querySelector('b').textContent = 'No ' + name + ' this week.';
  none.querySelector('p').textContent = later ? 'Next one is ' + later.name + ', ' + later.mon + ' ' + later.dom + '. It is in the list below.' : 'None in the next four weeks either. Tell us at the counter that you want one.';
}
function choose(s) { only = s; for (const b of $$('.suits button')) b.ariaPressed = b.dataset.suit === s; flip(); drawList(); drawAfter(); drawNone(); checkTheme(); }
// Cards without that game turn face down, the others stay.
function flip() { const old = $$('.deal .card').map((c) => c.classList.contains('off')); drawCards(); const now = $$('.deal .card'), next = now.map((c) => c.classList.contains('off')); if (old.length !== now.length) return; now.forEach((c, i) => c.classList.toggle('off', old[i])); $('.deal').offsetWidth; now.forEach((c, i) => c.classList.toggle('off', next[i])); }

/* ---------- the seat form ---------- */
const openNights = () => weeks.flat().flatMap((d, i) => d.events.filter((e) => takesSeats(e) && /free|full/.test(state(e, i === 0, min))).map((e) => ({ e, d, week: Math.floor(i / 7) })));
function drawNights(id = select.value) {
  const list = openNights(), groups = ['This week', 'Next week', 'In two weeks', 'In three weeks'].map((name, w) => { const g = el('optgroup'); g.label = name; g.append(...list.filter((x) => x.week === w).map(({ e, d }) => { const o = el('option', '', d.short + ' ' + d.mon + ' ' + d.dom + (e.time ? ', ' + fmtTime(e.time) : '') + ': ' + e.title + (e.seats_left === 0 ? ' (full, waitlist)' : '')); o.value = e.id; return o; })); return g; });
  select.replaceChildren(select.options[0], ...groups.filter((g) => g.children.length)); select.value = list.some(({ e }) => e.id === id) ? id : ''; drawMine();
}
function drawMine() {
  const hit = openNights().find(({ e }) => e.id === select.value), old = mine.firstElementChild; sayParty(); if (old && old.dataset.id === select.value) return;
  const c = dayCards([{ ...(hit?.d ?? weeks[0][0]), i: hit?.d === weeks[0][0] ? 0 : 2, shut: false, hours: { open: '14:00', close: '22:00' }, events: hit ? [hit.e] : [] }], min)[0], q = (s) => c.querySelector(s);
  q('.pick')?.remove(); q('.sheen').remove(); q('.foot')?.remove(); q('.tag')?.remove(); for (const a of c.querySelectorAll('.seat')) a.remove(); c.dataset.id = select.value;
  mine.replaceChildren(c); c.classList.add('off'); mine.offsetWidth; if (hit) c.classList.remove('off');
}
// A party that does not fit is told before it sends: how many are left, and that the button now joins the waitlist.
const people = () => +$('[name=people]:checked').value;
function sayParty() {
  const n = people(), left = night()?.e.seats_left ?? Infinity, note = $('.people small'), over = n > left;
  note.textContent = !over || !left ? '' : (left === 1 ? '1 seat left. Choose 1' : left + ' seats left. Choose ' + left) + ', or join the waitlist for all ' + n + '.';
  $('#signup [type=submit]').textContent = over ? 'Join the waitlist' : n > 1 ? 'Hold my seats' : 'Hold my seat';
}
for (const r of $$('[name=people]')) r.addEventListener('change', sayParty);
const night = () => openNights().find(({ e }) => e.id === select.value);
const seatForm = startForm($('#signup'), { reset: () => drawNights(''), done: ({ waitlist, data }) => { const { e, d } = night(), n = +data.get('people'), many = n > 1 ? n + ' seats: ' : '1 seat: ', when = d.name + ', ' + d.mon + ' ' + d.dom + (e.time ? ' at ' + fmtTime(e.time) : '');
  return waitlist ? ['You are on the waitlist', many + e.title + ', ' + when + '.', (n > 1 ? 'If ' + n + ' seats open' : 'If a seat opens') + ' we write to you, in the order people signed up.'] : [n > 1 ? 'Your seats are held' : 'Your seat is held', many + e.title + ', ' + when + '.', (e.fee_cents ? money(e.fee_cents) + (n > 1 ? ' each' : '') + ' at the counter. ' : '') + 'Give your name when you come in.']; } });
select.addEventListener('change', () => { $('#not-that').hidden = true; drawMine(); });
function pickNight(id) { drawNights(id); $('#not-that').hidden = !!select.value; if (select.value) seatForm.mark(select, ''); $('#signup').hidden = false; $('#signup-sent').hidden = true; goTo($('#seat-h')); }
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href*="/events/?night="]'), day = ev.target.closest('a[href^="#day-"]');
  if (a) { ev.preventDefault(); pickNight(new URLSearchParams(new URL(a.href).search).get('night')); }
  if (day) { ev.preventDefault(); goTo(document.getElementById(day.hash.slice(1))); }
});
$('#no-night button').addEventListener('click', () => { choose(''); $('.suits button').focus(); });

function draw(rows, days) {
  weeks = [0, 1, 2, 3].map((w) => sevenDays(rows, week7, tz, new Date(+at + w * 7 * 864e5), days)); $('.teach').textContent = teacher(rows, today);
  drawSuits(); drawCards(); drawList(); drawAfter(); drawNone(); drawNights();
}
draw(builtIn(events, tz, at));
const champs = champCards(events.oneoffs, today); $('.climb').hidden = !champs.length; $('.stairs').replaceChildren(...champs); const n = events.oneoffs.filter((e) => e.date >= today).length;
$('.climb .words p').textContent = (n === 1 ? 'One date' : (['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n - 2] ?? n) + ' dates') + ' at our own tables. Register ahead on TopDeck.';
live().then(({ ok, data }) => {
  if (ok) { draw(data.events, data.days); drawSale(data.sales, today); } $('#check').hidden = ok; checkTheme();
  if (first && url.has('night')) pickNight(url.get('night')); first = false;
});
