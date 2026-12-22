// The release stage: one set at a time.
import { holdLink, isOut, preOf, releaseCard, shownReleases } from './releases.js';
import { el, link, pic } from './cards.js';
import { dateText, dayParts } from './nights.js';
import { draw, releaseInk } from './art.js';

const say = (d) => dateText(dayParts(d)), day = (d) => Date.parse(d + 'T12:00:00Z') / 864e5;
// Turning the sets, as plain rules (no DOM, no timers).
export const ROTATE_MS = 7000;
// The next set, wrapping both ways.
export const step = (i, n, dir = 1) => (n > 0 ? (((i + dir) % n) + n) % n : 0);
// Tabs, automatic activation: Left and Right wrap, Home and End jump. null for any other key, so Tab keeps its normal job.
export const tabKey = (key, i, n) => ({ ArrowRight: step(i, n, 1), ArrowLeft: step(i, n, -1), Home: 0, End: n - 1 })[key] ?? null;
// The timer may run only when nothing says stop: the visitor's Pause (sticky until Play), hover, focus inside, a hidden tab, reduced motion, or a single set.
export const shouldRun = ({ paused, hover, focus, hidden, reduced, n }) => n > 1 && !paused && !hover && !focus && !hidden && !reduced;
// Six at most: sets with a picture first, then the nearest date, the prerelease counting as the date until the set is out. Shown in the store's own order.
export function pickStage(rows, today) {
  const near = (r) => Math.abs(day(preOf(r, today) ?? r.releaseDate) - day(today)), has = (r) => (r.image || r.product ? 0 : 1);
  const all = shownReleases(rows, today), six = new Set([...all].sort((a, b) => has(a) - has(b) || near(a) - near(b) || rows.indexOf(a) - rows.indexOf(b)).slice(0, 6));
  const sets = all.filter((r) => six.has(r)); return { sets, rest: all.filter((r) => !six.has(r)), open: Math.max(0, sets.findIndex((r) => r.image)) };
}

export function startStage(rows, today) {
  const stage = document.getElementById('new'), box = stage.querySelector('.slides'), bar = stage.querySelector('.tabs'), pause = stage.querySelector('.pause'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { sets, rest, open } = pickStage(rows, today); let now = open, paused = calm.matches, hover = false, focus = false, seen = false, timer = 0, left = '';
  if (!sets.length) { stage.hidden = true; return { sets, rest }; }
  const inks = sets.map((r) => (left = releaseInk(r, left)));
  const slides = sets.map((r, i) => {
    const s = document.getElementById('set-t').content.firstElementChild.cloneNode(true), q = (x) => s.querySelector(x), out = isOut(r.releaseDate, today), pre = preOf(r, today);
    s.classList.add('ink-' + inks[i], r.image && r.product ? 'both' : r.image ? 'view' : r.product ? 'box' : 'card-only'); s.id = 'set-' + i; s.dataset.set = r.id; s.setAttribute('aria-labelledby', 'tab-' + i);
    q('.date').textContent = out ? 'Out now' : say(r.releaseDate); q('h3').textContent = r.headline;
    q('.line').textContent = r.line + (pre ? ' Prerelease ' + say(pre) + '.' : ''); if (r.aside) q('.aside').textContent = r.aside; else q('.aside').remove();
    holdLink(r, q('.btn'));
    q('.more').href = '/shop/' + encodeURIComponent(r.id) + '/'; q('.more').append(el('span', 'vh', ' about ' + r.name));
    const credit = [r.image && r.credit, r.product && r.product.credit !== r.credit && r.product.credit].filter(Boolean); if (credit.length) q('.credit').textContent = credit.sort((a, b) => b.length - a.length)[0]; else q('.credit').remove();
    const wh = ({ width, height }) => ({ width, height }); // each picture's place is known before its file is asked for
    if (r.image && r.product) { q('.window svg').remove(); Object.assign(q('.window img'), wh(r.image)); } else { q('.window img').remove(); draw(q('.window svg'), [['g-rays']]); q('.window svg').setAttribute('viewBox', '0 0 340 340'); }
    // The set's own card, as at the head of its page: the box stands in front of it, and without a box the key art is on it. The words are beside it. The link is what it travels by.
    const c = releaseCard(r, today, '', false), face = c.querySelector('.face'), cut = c.querySelector('.cut-out'), stand = q('.stand'); c.querySelector('.txt').remove(); c.querySelector('.back').remove();
    if (cut) { const p = cut.firstChild; p.alt = r.product.alt ?? ''; p.loading = 'eager'; p.removeAttribute('src'); p.removeAttribute('srcset'); face.append(cut); } else stand.setAttribute('aria-hidden', true);
    if (!cut && r.image) { const p = Object.assign(el('img', 'pic'), wh(r.image)); p.alt = ''; c.classList.remove('nopic', 'rays'); c.classList.add('photo'); c.querySelector('.art').remove(); face.prepend(p); }
    stand.href = q('.more').href; stand.append(c);
    return s;
  });
  const load = (i) => { // the files come with their turn
    const r = sets[i], s = slides[i], put = (sel, p, sizes) => { const n = s.querySelector(sel); if (n) Object.assign(n, { sizes: '(min-width: 60rem) ' + sizes, ...pic(p) }); }; if (s.dataset.in) return; s.dataset.in = 1;
    put('.window img', r.image, '72vw, 150vw'); if (r.product) put('.stand .pic', r.product, '33vw, 70vw'); else put('.stand .pic', r.image, '66vw, 120vw');
  };
  const tabs = sets.map((r, i) => { const b = el('button', '', r.tab); b.type = 'button'; b.id = 'tab-' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'set-' + i); b.addEventListener('click', () => show(i)); return b; });
  function show(i) {
    const old = now; now = i; slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('was', k === old && k !== i); s.inert = k !== i; }); tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    stage.dataset.ink = inks[i]; stage.className = 'stage ink-' + inks[i]; load(i); again();
  }
  function again() {
    clearTimeout(timer);
    if (shouldRun({ paused, hover, focus, hidden: document.hidden || !seen, reduced: calm.matches, n: sets.length })) { load(step(now, sets.length)); timer = setTimeout(() => show(step(now, sets.length)), ROTATE_MS + 1000); }
  }
  bar.replaceChildren(...tabs); box.replaceChildren(...slides); bar.hidden = sets.length < 2;
  bar.addEventListener('keydown', (e) => { const i = tabKey(e.key, now, sets.length); if (i === null) return; e.preventDefault(); show(i); tabs[i].focus(); });
  pause.hidden = sets.length < 2 || calm.matches; calm.addEventListener('change', () => { pause.hidden = sets.length < 2 || calm.matches; again(); });
  pause.addEventListener('click', () => { paused = !paused; pause.classList.toggle('is-off', paused); pause.querySelector('span').textContent = paused ? 'Play' : 'Pause'; again(); });
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; again(); } }); stage.addEventListener('pointerleave', () => { hover = false; again(); });
  stage.addEventListener('focusin', (e) => { focus = e.target !== pause; again(); }); stage.addEventListener('focusout', () => { focus = false; again(); });
  document.addEventListener('visibilitychange', again); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) load(now); again(); }, { threshold: .35 }).observe(box);
  show(open); return { sets, rest };
}
export function drawRest(rest, today) {
  const box = document.getElementById('later'); box.querySelector('h2').textContent = 'More sets'; if (!rest.length) { box.hidden = true; return; }
  box.querySelector('ul').replaceChildren(...rest.map((r) => { const li = el('li'); li.append(el('b', '', isOut(r.releaseDate, today) ? 'Out now' : say(r.releaseDate)), link('/shop/' + encodeURIComponent(r.id) + '/', r.headline)); return li; }));
}
