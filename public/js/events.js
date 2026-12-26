// Events: a deck that deals four weeks, seven cards at a time, a filter by suit or game, the list of the week shown, championships and the seat form.
import { $, $$, at, fresh, goTo, holiday, min, read, today, tz, week7 } from './shell.js';
import { SUITS, icon, inkFor, signsOf, suitOf, suitOfGame } from './art.js';
import { save, suitIds, twoOf } from './calendar.js';
import { champCard, dateBacks, dayCards, el, fit, link, teach } from './cards.js';
import { startForm } from './forms.js';
import { GAMES, ahead, backOn, builtIn, champRows, counted, dateText, dayWord, joins, kindLine, money, own, seatHref, seatText, seatWord, sevenDays, state, stateWord, takesSeats, unsure, whenText } from './nights.js';
import { checkTheme, swap } from './theme.js';
import { drawSale, showWeek } from './week.js';
import { fmtTime } from './hours.js';

const events = read('events-data'), url = new URLSearchParams(location.search), select = $('#f-event_id'), mine = $('.your-night');
const ask = url.get('game') ?? '', game = Object.hasOwn(GAMES, ask) ? ask : ''; // a link can ask for a whole game, or for one kind of night
let weeks = [], last, ready = false, only = game || (Object.hasOwn(SUITS, ask) ? ask : ''), wk = 0, sales = [];
const fits = (e) => !only || suitOf(e) === only || e.game === only, dayOf = (e) => weeks.flat().find((d) => d.date === e.date);

function calButton(b, e) { b.replaceChildren(icon('cal'), el('span', 'vh', 'Add to calendar, ' + e.title + ', ' + dayOf(e).name + ' ' + dateText(dayOf(e)))); b.onclick = () => save(e); return b; }

// What the store wrote about a night: here in full, also when it is cancelled. Nowhere else.
const told = (e) => { const t = (e.notes ?? '').replace(/\s+/g, ' ').trim(); return t ? [el('small', 'told', t)] : []; };

function drawCards() {
  $('.deal').replaceChildren(...dayCards(weeks[wk], min, 99).map((c, i) => {
    const d = weeks[wk][i], rows = $$('.ev > li', c), q = (s) => $(s, c), two = twoOf(d.events, fits);
    for (const n of $$('.pick, .sheen, .seat', c)) n.remove(); q('.ev')?.replaceChildren(...two.map((e) => { const r = rows[d.events.indexOf(e)]; r.classList.toggle('other', !fits(e)); return r; }));
    const more = d.events.length - two.length, rest = d.events.filter((e) => !two.includes(e) && !e.cancelled), first = rest.some((e) => ahead(e, { date: today, min })) && rest[0].time; if (!d.shut) q('.foot')?.replaceChildren(more ? '+' + more + ' more' + (two.every((e) => e.time > first) ? ' from ' + fmtTime(first) : '') : d.doors.line); // the nights come by time, so the first is the earliest one left out; once all of those have begun, its hour sends nobody to anything
    if (d.shut && !i) q('.idx').append(el('span', 'closed', 'Closed')); // on a phone in the place of the signs
    if (!q('.tag')) { const t = el('p', 'tag'); t.append(el('b', '', d.short + '\xa0' + d.dom), ' ', el('span', '', '')); q('.back').append(t); }
    q('.pips')?.replaceChildren(...signsOf(d.events.filter(fits)).map(icon));
    const off = !!only && !d.events.some(fits); c.classList.toggle('off', off); q('.face').ariaHidden = off || null;
    if (!off) c.append(link('#day-' + d.date, d.name + ', ' + dateText(d), 'jump'));
    return c;
  }));
}
// The large place is today's. On a closed day the next day the doors open takes it, with the closed days before it on a line each above.
// A later week has no today, so none of its days is large.
function drawWeek(week) {
  const told = new Set(), big = week[0].i ? null : week.find((d) => !d.shut) ?? week[0], cards = dayCards(week, min); let rest = 0;
  const notes = $('.notes'), closed = (d) => (rest++ && !only ? 'Closed too' : d.i ? 'Closed' : 'Closed today') + (d.off.length ? '. ' + d.off.join(' ') : '');
  const line = (text, id = '') => { const p = el('p', 'rest', text); if (id) p.id = id; return p; };
  $('#week').replaceChildren(...week.slice(big?.i ?? 0).map((d, n, list) => {
    const li = $('#day-t').content.firstElementChild.cloneNode(true), q = (s) => li.querySelector(s), today = d.i === 0, large = d === big;
    li.id = 'day-' + d.date; li.classList.toggle('today', large); li.classList.toggle('shut', d.shut);
    if (large) li.prepend(...week.slice(0, d.i).map((x) => line(x.name + ', ' + dateText(x) + ': ' + closed(x), 'day-' + x.date)));
    const title = today ? dayWord(min) : large && d.i === 1 ? 'Tomorrow' : d.name;
    q('.dow').textContent = title; q('.when').textContent = (title === d.name ? '' : d.name + ', ') + whenText(d); q('.open').textContent = large && !d.shut && (!d.own || d.doors.over) ? d.doors.line : '';
    // On a wide screen closed days stand two on a line. Beside one without a partner stands when the doors open again, or, at the end of the list, the notes
    if (d.shut) { if (rest % 2) li.classList.add('right'); else if (large || !(list[n + 1] ?? d).shut) li.append(el('p', 'again', backOn(d))); q('.rows').replaceWith(line(closed(d))); rest += large; return li; }
    const card = Object.assign(cards[d.i % 7], { ariaHidden: true }); // the day's drawing once more, on a wide screen only (events.css)
    rest = 0;
    if (!d.events.length) { q('.rows').replaceChildren(el('li', 'rest', d.doors.open ? 'Nothing is booked. Come in anyway.' : large ? '' : d.doors.line), card); return li; }
    q('.rows').replaceChildren(...d.events.map((e) => {
      const r = $('#row-t').content.firstElementChild.cloneNode(true), at = (s) => r.querySelector(s), s = state(e, today, min, d.doors), kind = kindLine(e), once = s !== 'off' && !told.has(kind + ''), seats = s === 'free' && e.seats ? ' ' + seatText(e).replaceAll(' ', '\xa0') + '.' : '';
      r.className = 'row st-' + s; at('.time').textContent = e.time ? fmtTime(e.time) : 'Time to be announced'; at('.time').classList.toggle('none', !e.time);
      at('.name').textContent = e.title; at('.fee').textContent = s === 'off' ? '' : money(e.fee_cents);
      const [first, words] = once ? kind : ['', '']; if (once) told.add(kind + ''); if (first + words + seats) at('.plain').append(el('b', '', first), (words + seats).trimStart()); else at('.plain').remove();
      const a = at('.seat');
      if (joins(e) && (s === 'free' || s === 'full')) { a.href = seatHref(e); a.textContent = seatWord(e).replace('Join the', 'Full: join the'); a.append(el('span', 'vh', ', ' + e.title + ', ' + d.name)); }
      else a.replaceWith(el('span', 'word', stateWord(e, s, min) ?? seatWord(e)));
      return r;
    }), card);
    return li;
  }), notes);
}
// A closed day above the large one is a line inside it, with the same id.
function drawList() {
  const week = weeks[wk]; drawWeek(week);
  week.forEach((d) => {
    const li = $('#day-' + d.date); li.hidden = !!only && !d.events.some(fits);
    li.querySelectorAll('.row').forEach((r, k) => { const e = d.events[k], b = r.querySelector('.cal'); r.hidden = !fits(e); r.querySelector('.name').after(...told(e)); if (/off|past|on/.test(state(e, d.i === 0, min, d.doors))) b.remove(); else calButton(b, e); });
  });
}
/* ---------- the deck: the other three weeks, in order, so nothing is shuffled ---------- */
const NAMES = ['This week', 'Next week', 'In two weeks', 'In three weeks'], box = $('.deal'), deck = $('.deck'), slab = $('.draw .mull'), calm = matchMedia('(prefers-reduced-motion: reduce)'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const span = ([a, , , , , , z]) => dateText(a) + ' to\xa0' + (a.mon === z.mon ? '' : z.mon + '\xa0') + z.dom;
let busy = false, want = null, stale = false; // stale: something changed while the cards were moving
// The slab says what it deals, the heading what lies there. "Next week" only from this week: the same words never name two weeks (D42.11).
function nameWeek() {
  const next = weeks[(wk + 1) % 4], [{ short, mon, dom }] = next, say = [['Next week', 'See ' + span(next)], , , ['This week', 'See ' + span(next)]][wk] ?? [span(next), 'See the week after'];
  slab.querySelector('b').textContent = say[0]; slab.querySelector('b').className = wk % 3 ? 'dates' : ''; slab.querySelector('small').textContent = say[1]; deck.querySelector('.tag').replaceChildren(el('b', '', short), ' ', el('span', '', mon + ' ' + dom));
  $('#this-week').hidden = !wk; $('#week-h span').textContent = NAMES[wk]; $('#week-h small').textContent = span(weeks[wk]); box.setAttribute('aria-label', NAMES[wk] + ', one card a day'); drawSale(sales, today, weeks[wk][0].date);
}
// For whoever does not see the cards: which week was dealt, and what is in it. Nothing on arrival.
function tell(first) {
  const out = $('.dealt'), n = weeks[wk].flatMap((d) => d.events).filter((e) => !e.cancelled && fits(e)).length, name = SUITS[only] ?? GAMES[only]; if (!first && !out.textContent) return;
  const text = 'Dealt: ' + NAMES[wk].toLowerCase() + ', ' + span(weeks[wk]) + '. ' + (!ready ? 'Getting the nights.' : only ? (n ? n + ' with ' : 'No ') + name + '.' : !n ? 'Nothing booked yet.' : n + (n > 1 ? ' events.' : ' event.')); if (out.textContent !== text) out.textContent = text;
}
function toDeck() { // where the deck lies, seen from each card
  const at = (n) => { const b = n.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, [x, y] = at(deck);
  for (const c of box.children) { c.style.translate = 'none'; const [cx, cy] = at(c); c.style.translate = ''; c.style.setProperty('--dx', x - cx + 'px'); c.style.setProperty('--dy', y - cy + 'px'); }
}
// Words and list first, then the week shown goes under the deck and the next one comes off the top, turning over on its way. Until the live list is in, that is seven backs with their dates.
async function deal(to, then) { // then: only for a press that has to wait, once its list is there
  if (busy) { want = [to, then]; return; } // a press during the deal is kept, and dealt next
  if (to === wk) return; const still = calm.matches; busy = true;
  wk = to; await swap(() => { nameWeek(); drawList(); if (ready) drawNone(); tell(true); });
  if (!still) { toDeck(); box.classList.add('away'); await wait(460); }
  stale = false; if (ready) drawCards(); else dateBacks(box, weeks[wk]); fit();
  if (!still) { box.classList.add('at-once', 'away'); toDeck(); box.offsetWidth; box.classList.remove('at-once', 'away'); box.classList.add('comes'); await wait(1000); box.classList.remove('comes'); }
  busy = false; if (want) { const [next, go] = want; want = null; deal(next); if (go) swap(go); } else { if (stale) flip(); checkTheme(); }
}
slab.addEventListener('click', () => deal((wk + 1) % 4)); deck.addEventListener('click', () => slab.click());
$('#this-week').onclick = (ev) => { ev.preventDefault(); deal(0); slab.focus(); }; // the link goes away, so the focus may not stay on it
function drawSuits() {
  // Magic has many suits, so a link that asks for all of it gets a button of its own.
  const box = $('.suits'), had = $$('button', box).map((b) => b.dataset.suit), on = suitIds(weeks.flat().flatMap((d) => d.events)).filter((s) => SUITS[s] !== GAMES[game]), ids = ['', ...(game ? [game] : []), ...had.filter((s) => on.includes(s)), ...on.filter((s) => !had.includes(s))]; // a button keeps its place when the live week counts other nights
  if (had.join() !== ids.join()) box.replaceChildren(...ids.map((s) => { const b = el('button'); b.dataset.suit = s; b.append(icon(!s ? 'fan' : GAMES[s] ? suitOfGame(s) : s), el('span', '', !s ? 'Every night' : GAMES[s] ?? SUITS[s])); return b; }));
  for (const b of $$('button', box)) b.ariaPressed = b.dataset.suit === only;
}
function drawNone() {
  const none = $('#no-night'), name = SUITS[only] ?? GAMES[only], has = (d) => d.events.some(fits), here = !only || weeks[wk].some(has), all = weeks.flat(), next = (d) => d.events.some((e) => fits(e) && !/off|past/.test(state(e, d.i === 0, min, d.doors)));
  none.hidden = here; $('#week').hidden = !here; if (here) return;
  const d = all.slice(wk * 7).find(next) ?? all.find(next), go = $('#that-week'); go.hidden = !d; go.onclick = () => { deal(Math.floor(d.i / 7)); goTo($('#week-h')); };
  none.querySelector('b').textContent = 'No ' + name + ' in these seven days.';
  none.querySelector('p').textContent = d ? 'There is one on ' + d.name + ', ' + dateText(d) + '.' : 'None in these four weeks. Tell us at the counter that you want one.';
}
const inSight = (b) => b?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // on a phone nine games are wider than the page
function choose(s) { only = s; swap(() => { drawSuits(); inSight($('.suits [aria-pressed="true"]')); if (ready) flip(); drawList(); if (ready) drawNone(); tell(); checkTheme(); }); }
$('.suits').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.suit); }); $('.suits').addEventListener('focusin', (e) => inSight(e.target));
// Cards without that game turn face down, the others stay. The first time every card in the page is a back, so all of them turn up.
function flip() { if (busy) { stale = true; return; } const old = $$('.deal .card').map((c) => c.classList.contains('off')); drawCards(); const now = $$('.deal .card'), next = now.map((c) => c.classList.contains('off')), same = old.length === now.length;
  if (same) now.forEach((c, i) => c.classList.toggle('off', old[i])); fit(); /* it measures, so the old side lies on the table before the turn */ if (same) now.forEach((c, i) => c.classList.toggle('off', next[i])); }

/* ---------- the seat form ---------- */
const openNights = () => weeks.flat().flatMap((d, i) => d.events.filter((e) => takesSeats(e) && /free|full/.test(state(e, i === 0, min, d.doors))).map((e) => ({ e, d, week: Math.floor(i / 7) })));
function drawNights(id = select.value) {
  const list = openNights(), groups = NAMES.map((name, w) => { const g = el('optgroup'); g.label = name; g.append(...list.filter((x) => x.week === w).map(({ e, d }) => { const o = el('option', '', d.short + ' ' + dateText(d) + (e.time ? ', ' + fmtTime(e.time) : '') + ': ' + e.title + (e.seats_left === 0 ? ' (full, waitlist)' : '')); o.value = e.id; return o; })); return g; });
  select.replaceChildren(select.options[0], ...groups.filter((g) => g.children.length)); select.value = list.some(({ e }) => e.id === id) ? id : ''; drawMine();
}
function drawMine() {
  const hit = night(), old = mine.firstElementChild; sayParty(); if (!ready && !asked) return;
  const c = dayCards([{ ...(hit?.d ?? { ...weeks[0][0], doors: {} }), i: hit?.d === weeks[0][0] ? 0 : 2, shut: false, events: hit ? [hit.e] : [] }], min)[0];
  for (const n of $$('.pick, .sheen, .foot, .tag, .seat', c)) n.remove(); c.dataset.id = select.value;
  const same = !ready || old.dataset.id === select.value, was = !same && !old.classList.contains('off') && $('.face', old); // the night before lies on the other side, so one turn shows both
  if (was) { was.ariaHidden = true; if (hit) was.style.transform = 'rotateY(180deg)'; $(hit ? '.back' : '.face', c).replaceWith(was); }
  c.classList.toggle('off', same ? !hit : !!hit || !was); mine.replaceChildren(c); fit(); c.classList.toggle('off', !hit); // the same night with a new count does not turn again
}
// A party that does not fit is told before it sends: how many are left, and that the button now joins the waitlist.
const people = () => +$('[name=people]:checked').value;
function sayParty() {
  const n = people(), left = night()?.e.seats_left ?? Infinity, over = n > left, took = own[select.value]?.[2], had = took ? 'You took ' + took + (took > 1 ? ' seats' : ' seat') + ' for this night. ' : '';
  $('.people small').textContent = (had + (!over ? had && 'This takes ' + n + ' more.' : !left ? '' : left + (left > 1 ? ' seats' : ' seat') + ' left. Choose ' + left + ', or join the waitlist for ' + (n === 2 ? 'both' : 'all ' + n) + '.')).trim();
  $('#signup [type=submit]').textContent = over ? 'Join the waitlist' : n > 1 ? 'Hold my seats' : 'Hold my seat';
}
for (const r of $$('[name=people]')) r.addEventListener('change', sayParty);
const night = () => openNights().find(({ e }) => e.id === select.value);
const seatForm = startForm($('#signup'), { reset: () => drawNights(''), done: ({ waitlist, data }) => { const { e, d } = weeks.flat().flatMap((d) => d.events.map((e) => ({ e, d }))).find(({ e }) => e.id === data.get('event_id')), n = +data.get('people'), when = e.title + ', ' + d.name + ', ' + dateText(d) + (e.time ? ' at ' + fmtTime(e.time) : ''), kept = n + (n > 1 ? ' seats' : ' seat') + (waitlist ? ' asked for: ' : ' on the store’s list: ') + when + '.';
  const taken = (own[e.id]?.[2] ?? 0) + n, cal = $('#signup-sent .cal'); cal.hidden = waitlist; cal.onclick = () => save(e); cal.querySelector('.vh').textContent = ', ' + when;
  if (!waitlist) { own[e.id] = [Number.isInteger(e.seats_left) ? Math.max(0, e.seats_left - n) : null, Date.now(), taken]; try { sessionStorage.setItem('held', JSON.stringify(own)); } catch { /* storage blocked: only this page counts it */ } draw(...last); }
  return waitlist ? ['You are on the waitlist', kept, 'No seat yet: the store moves people up by hand.', 'Heard nothing? Message us on Instagram before you come, or ask at the counter.']
    : [n > 1 ? 'Your ' + n + ' seats are held' : 'Your seat is held', kept, ...(taken > n ? ['That makes ' + taken + ' seats for this night.'] : []), (e.fee_cents > 0 ? 'Not paid yet: ' + money(e.fee_cents) + (n > 1 ? ' each,' : '') + ' at the counter. ' : '') + 'Give your name when you come in.', 'Heard nothing? Still held. Check our Instagram before you travel.']; } });
select.addEventListener('change', () => { $('#not-that').hidden = true; drawMine(); });
function pickNight(id) { drawNights(id); $('#not-that').hidden = !!select.value; if (select.value) seatForm.mark(select, ''); $('#signup').hidden = false; $('#signup-sent').hidden = true; goTo($('#seat')); }
// Each of these presses is a step in the browser's history. Back returns to the link that was pressed, also while the page still glides: there the browser alone would let it run on.
const from = []; addEventListener('popstate', ({ state }) => state && requestAnimationFrame(() => { scrollTo({ top: state.y, behavior: 'instant' }); from.pop()?.focus({ preventScroll: true }); }));
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href*="/events/?night="]'), day = ev.target.closest('a[href*="#day-"]');
  if (!a && !day) return; ev.preventDefault(); if (from.at(-1) !== (a ?? day)) { from.push(a ?? day); history.replaceState({ y: scrollY }, ''); history.pushState(null, '', a ?? day); }
  if (a) return pickNight(new URLSearchParams(a.search).get('night'));
  const id = day.hash.slice(1), go = () => goTo(document.getElementById(id) ?? $('#week-h'));
  if (day.closest('.teach')) { const w = weekOf(id.slice(4)); choose(''); if (NAMES[w]) deal(w, w === wk ? null : go); } // the lesson may be in another week, or not of the game chosen
  day.closest('.teach') ? swap(go) : go(); // with the new list, not with the one that is about to go. A press while the cards move is dealt after them
});
$('#every-night').addEventListener('click', () => { choose(''); $('.suits button').focus(); });

// rows = the nights; days = the dates with their own hours; isLive = from the live list, so the championships follow them too
function draw(...now) {
  last = now; const [list, days, isLive] = now, rows = counted(list), check = (date) => unsure(date, holiday, days), titles = champRows(events.oneoffs, today, isLive && rows), n = titles.filter((e) => !e.cancelled).length;
  weeks = [0, 7, 14, 21].map((from) => sevenDays(rows, week7, tz, at, holiday, days, from)); teach(rows, { date: today, min }, check);
  drawSuits(); nameWeek(); if (ready) { flip(); drawNone(); tell(); } else dateBacks(box, weeks[wk]);
  drawList(); drawNights();
  $('.titles').hidden = !titles.length; let left = ''; $('.titles .spread').replaceChildren(...[...new Set(titles.map((e) => e.title))].map((title) => champCard(titles.filter((e) => e.title === title), { ink: left = inkFor(suitOf({ game: 'magic', title }), [left]), check })));
  $('.titles .words p').hidden = !n; $('.titles .words p').textContent = (['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n - 1] ?? n) + (n > 1 ? ' dates' : ' date') + ' at our own tables. cEDH is Commander, played to win.'; fit();
}
const ours = builtIn(events, tz, at), asked = url.get('night') ?? '';
// A line on Home leads to a day, also in a later week: that week is dealt before anybody looks. Not on Back, which has a place of its own.
const day = performance.getEntriesByType('navigation')[0]?.type === 'navigate' && location.hash.match(/^#day-(\d{4}-\d\d-\d\d)$/)?.[1], weekOf = (date) => Math.floor((Date.parse(date) - Date.parse(today)) / 6048e5); if (NAMES[weekOf(day)]) wk = weekOf(day);
if (day) history.replaceState(null, '', location.pathname + location.search); // until toDay: or the browser goes there in the very frame in which the list gets its length
// The form you are at stays where it is while the list above it is drawn anew: no browser does that by itself.
function still(change) { const n = document.activeElement?.closest('.field, #seat'), top = () => n?.getBoundingClientRect().top, was = top(); change(); if (n?.id === 'seat' && was > innerHeight / 4) n.scrollIntoView(); /* still on the way there: any other scroll would end the trip */ else if (n) scrollBy({ top: top() - was, behavior: 'instant' }); }
still(() => draw(ours)); if (only) inSight($('.suits [aria-pressed="true"]')); if (asked) { drawNights(asked); $('#not-that').hidden = !!select.value || !/-\d{4}-\d\d-\d\d$/.test(asked); } // a weekly night that is over or not open: the message has its place at once, unseen until the live list is in
const found = () => document.documentElement.classList.remove('asks'); if (!asked || select.value) found(); // until then the field says that the night is on its way
const toDay = () => { history.replaceState(null, '', '#day-' + day); const n = $('#day-' + day); if (n) { n.scrollIntoView({ behavior: 'instant' }); goTo(n); } }; if (day || location.hash.startsWith('#day-')) delete mine.dataset.card; if (day) requestAnimationFrame(() => setTimeout(toDay)); // once the list has its length on the screen, or the form below it counts as moved. Who came for a day brought no card for the form, so none goes back with them
new ResizeObserver(fit).observe($('.deal')); // also when the letters have loaded
fresh.then(({ ok, data }) => {
  const near = day && Math.abs($('#day-' + day)?.getBoundingClientRect().top) < innerHeight / 2; // who came for one day and did not scroll on stays there; only now can it take the focus
  ready = true; still(() => showWeek(ok, () => { if (ok) { ({ sales } = data); draw(data.events, data.days, true); } else draw(ours, [], false); })); checkTheme(); if (near) toDay();
  found(); if (!asked) return;
  if (!select.value) drawNights(asked); $('#not-that').hidden = !!select.value;
});
delete document.documentElement.dataset.wait; document.documentElement.early?.click(); // last line: all of it worked, see theme-init.js
