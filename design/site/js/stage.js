// The release stage: one set at a time. Turning rules come from the store's rel-logic.js.
import { isOut, shownReleases } from '/public/js/releases.js';
import { ROTATE_MS, shouldRun, step, tabKey } from '/public/js/rel-logic.js';
import { el, link, pic, releaseCard, releaseInk } from './cards.js';
import { draw } from './art.js';
import { dayParts } from './nights.js';

const day = (d) => Date.parse(d + 'T12:00:00Z') / 864e5;
// Six at most: sets with a picture first, then the nearest date, a prerelease still to come counting as the date. Shown in the store's own order.
export function pickStage(rows, today) {
  const near = (r) => Math.abs(day(r.prereleaseDate && r.prereleaseDate > today ? r.prereleaseDate : r.releaseDate) - day(today)), has = (r) => (r.image || r.product ? 0 : 1);
  const all = shownReleases(rows, today), six = new Set([...all].sort((a, b) => has(a) - has(b) || near(a) - near(b) || rows.indexOf(a) - rows.indexOf(b)).slice(0, 6));
  const sets = all.filter((r) => six.has(r)); return { sets, rest: all.filter((r) => !six.has(r)), open: Math.max(0, sets.findIndex((r) => r.image)) };
}
// A line of our own beside a set. The coder moves it to an "aside" field in releases.json.
const ASIDE = { 'riftbound-legacy': 'The cat can’t wait either.' };

export function startStage(rows, today) {
  const stage = document.getElementById('new'), box = stage.querySelector('.slides'), bar = stage.querySelector('.tabs'), pause = stage.querySelector('.pause'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { sets, rest, open } = pickStage(rows, today); let now = open, paused = calm.matches, hover = false, focus = false, seen = false, timer = 0, left = '';
  if (!sets.length) { stage.hidden = true; return { sets, rest }; }
  const inks = sets.map((r) => (left = releaseInk(r, left)));
  const slides = sets.map((r, i) => {
    const s = document.getElementById('set-t').content.firstElementChild.cloneNode(true), q = (x) => s.querySelector(x), out = isOut(r.releaseDate, today), d = dayParts(r.releaseDate), pre = r.prereleaseDate && r.prereleaseDate > today ? dayParts(r.prereleaseDate) : null;
    s.classList.add('ink-' + inks[i], r.image && r.product ? 'both' : r.image ? 'view' : r.product ? 'box' : 'card-only'); s.id = 'set-' + i; s.dataset.set = r.id; s.setAttribute('aria-labelledby', 'tab-' + i);
    q('.date').textContent = out ? 'Out now' : d.mon + ' ' + d.dom; q('h3').textContent = r.headline;
    q('.line').textContent = r.line + (pre ? ' Prerelease ' + pre.mon + ' ' + pre.dom + '.' : ''); if (r.aside ?? ASIDE[r.id]) q('.aside').textContent = r.aside ?? ASIDE[r.id]; else q('.aside').remove();
    const go = q('.btn'); go.href = '/shop/?hold=' + encodeURIComponent(r.id) + '#hold-' + encodeURIComponent(r.id); go.append(el('span', 'vh', ', ' + r.headline));
    q('.more').href = '/shop/' + encodeURIComponent(r.id) + '/'; q('.more').append(el('span', 'vh', ' about ' + r.headline));
    const credit = [r.image && r.credit, r.product && r.product.credit !== r.credit && r.product.credit].filter(Boolean); if (credit.length) q('.credit').textContent = credit.sort((a, b) => b.length - a.length)[0]; else q('.credit').remove();
    if (r.image) q('.window svg').remove(); else { q('.window img').remove(); draw(q('.window svg'), [['g-rays']]); q('.window svg').setAttribute('viewBox', '0 0 340 340'); }
    if (r.product) { q('.stand img').alt = r.product.alt ?? ''; q('.stand img').style.setProperty('--ar', r.product.width / r.product.height); } else if (r.image) q('.stand').remove(); else q('.stand').replaceChildren(releaseCard(r, today, inks[i] === 'blue' ? 'orange' : 'blue', false));
    return s;
  });
  const load = (i) => { const r = sets[i], s = slides[i]; if (s.dataset.in) return; s.dataset.in = 1; for (const [k, sel, sizes] of [['image', '.window img', '(min-width: 60rem) 72vw, 150vw'], ['product', '.stand img', '(min-width: 60rem) 48vw, 92vw']]) if (r[k]) { const i2 = s.querySelector(sel); i2.sizes = sizes; Object.assign(i2, pic(r[k])); } };
  const tabs = sets.map((r, i) => { const b = el('button', '', r.tab); b.type = 'button'; b.id = 'tab-' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'set-' + i); b.addEventListener('click', () => show(i)); return b; });
  function show(i) {
    now = i; slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.inert = k !== i; }); tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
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
  show(open); return { sets, rest, inks };
}
export function drawRest(rest, today) {
  const box = document.getElementById('later'); box.querySelector('h2').textContent = 'More sets'; if (!rest.length) { box.hidden = true; return; }
  box.querySelector('ul').replaceChildren(...rest.map((r) => { const li = el('li'), d = dayParts(r.releaseDate); li.append(el('b', '', isOut(r.releaseDate, today) ? 'Out now' : d.mon + ' ' + d.dom), link('/shop/' + encodeURIComponent(r.id) + '/', r.headline)); return li; }));
}
