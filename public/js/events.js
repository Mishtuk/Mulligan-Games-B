// Events: seven open cards, a filter by suit or game, the week list, three more weeks, championships and the seat form.
import { $, $$, at, fresh, goTo, holiday, min, read, today, tz, week7 } from './shell.js';
import { icon, suitOf, suitOfGame } from './art.js';
import { save } from './calendar.js';
import { champCards, dayCards, el, link } from './cards.js';
import { startForm } from './forms.js';
import { GAMES, builtIn, champRows, joins, money, seatHref, seatText, seatWord, sevenDays, state, stateWord, takesSeats, teacher, unsure } from './nights.js';
import { checkTheme } from './theme.js';
import { drawSale, drawWeek } from './week.js';
import { fmtTime } from './hours.js';

const SUITS = { crown: 'Commander', pack: 'Draft', banner: 'Standard', coin: 'Pauper', glass: 'Premodern', book: 'Academy', head: 'Legacy', hat: 'Magic', beast: 'Pokemon', ship: 'One Piece', rift: 'Riftbound', mic: 'Hololive', die: 'Tabletop', d20: 'D&D', fan: 'Other' };
const events = read('events-data'), url = new URLSearchParams(location.search), select = $('#f-event_id'), mine = $('.your-night');
let weeks = [], only = Object.hasOwn(GAMES, url.get('game') ?? '') ? url.get('game') : '';
const fits = (e) => !only || suitOf(e) === only || e.game === only, dayOf = (e) => weeks.flat().find((d) => d.date === e.date);

function calButton(b, e, words) { b.replaceChildren(icon('cal'), el('span', words ? '' : 'vh', 'Add to calendar'), el('span', 'vh', ', ' + e.title + ', ' + dayOf(e).name + ' ' + dayOf(e).mon + ' ' + dayOf(e).dom)); b.onclick = () => save(e); return b; }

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
  const week = weeks[0]; drawWeek(week, min);
  week.forEach((d) => {
    const li = $('#day-' + d.date); li.hidden = !!only && !d.events.some(fits);
    li.querySelectorAll('.row').forEach((r, k) => { const e = d.events[k], b = r.querySelector('.cal'); r.hidden = !fits(e); r.querySelector('.name').after(...told(e)); if (/off|past|on/.test(state(e, d.i === 0, min, d.doors))) b.remove(); else calButton(b, e, true); });
  });
}
function drawAfter() {
  const all = weeks.slice(1), wide = $('.page').offsetWidth >= 60 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  $('.weeks').replaceChildren(...all.map((week) => {
    const box = el('details', 'week-after'), top = el('summary'), list = el('ul'), a = week[0], z = week[6], rows = week.flatMap((d) => d.events).filter(fits), n = rows.filter((e) => !e.cancelled).length; box.open = wide || !!only;
    top.append(el('h3', '', a.mon + ' ' + a.dom + ' to ' + (a.mon === z.mon ? '' : z.mon + ' ') + z.dom), el('span', 'count', n === 1 ? '1 event' : n + ' events')); box.append(top, list);
    for (const d of week) d.events.filter(fits).forEach((e, k) => {
      const s = state(e, false, 0, d.doors), word = stateWord(e, s), li = el('li', 'st-' + s + (k ? '' : ' new-day')), what = el('span', 'what'), small = el('small'), b = el('button', 'cal'); b.type = 'button';
      li.append(el('b', 'dom', k ? '' : d.short + ' ' + d.dom), el('b', 'time', e.time ? fmtTime(e.time) : ''), what); what.append(el('span', 'name', e.title), ...told(e), small); if (!e.time) small.append('Time to be announced. ');
      if (word) small.append(word); else { const facts = [money(e.fee_cents), seatText(e) === 'full' ? 'Full' : seatText(e)].filter(Boolean).join(', '); if (facts) small.append(facts + '. ');
        if (joins(e)) { const a = link(seatHref(e), seatWord(e), 'seat'); a.append(el('span', 'vh', ', ' + e.title + ', ' + d.name + ' ' + d.mon + ' ' + d.dom)); small.append(a); } else small.append(seatWord(e)); }
      if (s !== 'off') li.append(calButton(b, e, false));
      list.append(li);
    });
    if (!rows.length) box.append(el('p', 'rest', only ? 'None this week.' : 'Nothing booked yet.')); return box;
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
const openNights = () => weeks.flat().flatMap((d, i) => d.events.filter((e) => takesSeats(e) && /free|full/.test(state(e, i === 0, min, d.doors))).map((e) => ({ e, d, week: Math.floor(i / 7) })));
function drawNights(id = select.value) {
  const list = openNights(), groups = ['This week', 'Next week', 'In two weeks', 'In three weeks'].map((name, w) => { const g = el('optgroup'); g.label = name; g.append(...list.filter((x) => x.week === w).map(({ e, d }) => { const o = el('option', '', d.short + ' ' + d.mon + ' ' + d.dom + (e.time ? ', ' + fmtTime(e.time) : '') + ': ' + e.title + (e.seats_left === 0 ? ' (full, waitlist)' : '')); o.value = e.id; return o; })); return g; });
  select.replaceChildren(select.options[0], ...groups.filter((g) => g.children.length)); select.value = list.some(({ e }) => e.id === id) ? id : ''; drawMine();
}
function drawMine() {
  const hit = openNights().find(({ e }) => e.id === select.value), old = mine.firstElementChild; sayParty(); if (old && old.dataset.id === select.value) return;
  const c = dayCards([{ ...(hit?.d ?? { ...weeks[0][0], doors: {} }), i: hit?.d === weeks[0][0] ? 0 : 2, shut: false, events: hit ? [hit.e] : [] }], min)[0], q = (s) => c.querySelector(s);
  q('.pick')?.remove(); q('.sheen').remove(); q('.foot')?.remove(); q('.tag')?.remove(); for (const a of c.querySelectorAll('.seat')) a.remove(); c.dataset.id = select.value;
  mine.replaceChildren(c); c.classList.add('off'); mine.offsetWidth; if (hit) c.classList.remove('off');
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
  return waitlist ? ['You are on the waitlist', many + e.title + ', ' + when + '.', 'The store moves people up by hand. No email goes out.', 'Message us on Instagram before you come, or ask at the counter.']
    : [n > 1 ? 'Your ' + n + ' seats are held' : 'Your seat is held', many + e.title + ', ' + when + '.', (e.fee_cents > 0 ? money(e.fee_cents) + (n > 1 ? ' each,' : '') + ' at the counter. ' : '') + 'Give your name when you come in.', 'No email follows, so note the date.']; } });
select.addEventListener('change', () => { $('#not-that').hidden = true; drawMine(); });
function pickNight(id) { drawNights(id); $('#not-that').hidden = !!select.value; if (select.value) seatForm.mark(select, ''); $('#signup').hidden = false; $('#signup-sent').hidden = true; goTo($('#seat-h')); }
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href*="/events/?night="]'), day = ev.target.closest('a[href^="#day-"]');
  if (a) { ev.preventDefault(); pickNight(new URLSearchParams(new URL(a.href).search).get('night')); }
  if (day) { ev.preventDefault(); goTo(document.getElementById(day.hash.slice(1))); }
});
$('#no-night button').addEventListener('click', () => { choose(''); $('.suits button').focus(); });

// rows = the nights; days = the dates with their own hours; isLive = from the live list, so the championships follow them too
function draw(rows, days, isLive) {
  const check = (date) => unsure(date, holiday, days), titles = champRows(events.oneoffs, today, isLive && rows), n = titles.filter((e) => !e.cancelled).length;
  weeks = [0, 7, 14, 21].map((from) => sevenDays(rows, week7, tz, at, holiday, days, from)); $('.teach').textContent = teacher(rows, { date: today, min }, check);
  drawSuits(); drawCards(); drawList(); drawAfter(); drawNone(); drawNights();
  $('.climb').hidden = !titles.length; $('.stairs').replaceChildren(...champCards(titles, false, check)); $('.climb .words p').hidden = !n;
  $('.climb .words p').textContent = (n === 1 ? 'One date' : (['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n - 2] ?? n) + ' dates') + ' at our own tables. cEDH is Commander, played to win. Register ahead on TopDeck.';
}
draw(builtIn(events, tz, at));
matchMedia('(min-width: 60rem)').addEventListener('change', drawAfter); // the weeks stand open on a wide page and have no button there
const loaded = new Promise((r) => { if (document.readyState === 'complete') r(); else addEventListener('load', r); });
fresh.then(async ({ ok, data }) => {
  if (ok) { draw(data.events, data.days, true); drawSale(data.sales, today); } $('#check').hidden = ok; checkTheme();
  if (!url.has('night')) return;
  await Promise.all([loaded, document.fonts.ready]); await new Promise((r) => requestAnimationFrame(() => setTimeout(r))); // the browser goes to #seat by itself when all is in, and drops the focus
  if (!$('#signup').contains(document.activeElement)) pickNight(url.get('night'));
});
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
