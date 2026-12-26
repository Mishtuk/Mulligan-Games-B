// The hand: places, picking up, the mulligan. Sizes and angles come from site.css (--seat, --step, --shift, --dip).
import { fit } from './cards.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Nobody holds cards evenly: a nudge per seat, [degrees, share of card width].
const SLOP = [[-.9, .01], [-.2, -.02], [.1, .02], [.5, 0], [-.1, -.01], [.6, .02], [.1, 0]], slop = (n) => SLOP[n % 7];
const hands = [...document.querySelectorAll('.hand-wrap')], tabs = [...document.querySelectorAll('.hands-row button')], mull = document.querySelector('.mull');
let now = 0, busy = false, turn = 0; // now: the hand somebody asked for last

const FLAT = { '--rx': '0deg', '--ry': '0deg' }; // Safari on phones draws leaning cards through each other
const speed = (i, t = '') => hands[i].style.setProperty('--t', t); // nothing: as the style sheet has it
const cardsOf = (i) => [...hands[i].querySelectorAll('.card')];
const put = (c, x, y, r, s, more = {}) => { const v = { '--x': x + 'px', '--y': y + 'px', '--r': r + 'deg', '--s': s, '--rx': '0deg', '--ry': '0deg', '--wait': '0s', ...more, ...(touch.matches && FLAT) }; for (const k in v) c.style.setProperty(k, v[k]); };
const size = (i) => { const c = cardsOf(i)[0], css = getComputedStyle(hands[i]), v = (k) => parseFloat(css.getPropertyValue(k)); return { cw: c.offsetWidth, ch: c.offsetHeight, w: hands[i].clientWidth, seat: v('--seat'), step: v('--step'), shift: v('--shift'), dip: v('--dip') }; };

function fan(i, stagger = 0) {
  fit(); if (!cardsOf(i).length) return;
  const { cw, ch, w, seat: s, step, shift, dip } = size(i), held = cardsOf(i).filter((c) => !c.classList.contains('up')), n = held.length;
  const gap = Math.min(cw * .44, (w * (shift ? 1 : .84) - cw * s * (shift ? 1.16 : 1)) / Math.max(n - 1, 1)), R = gap / (step * Math.PI / 180), top = ch * (.5 + s / 2 + dip);
  cardsOf(i).forEach((c, k) => c.style.setProperty('--i', k + 1));
  held.forEach((c, k) => { const seat = k - (n - 1) / 2, a = seat * step, rad = a * Math.PI / 180, [dr, dy] = slop(k);
    put(c, R * Math.sin(rad) + w * shift, top + R * (1 - Math.cos(rad)) + dy * cw, a + dr, s, { '--ry': -seat * 6 + 'deg', '--rx': '12deg', '--wait': k * stagger + 's' }); });
  const up = hands[i].querySelector('.up'); if (up) put(up, 0, 0, -1.6, 1, { '--wait': stagger ? (n + 1.6) * stagger + 's' : '0s' });
}
function raise(i, card) { for (const c of cardsOf(i)) { c.classList.toggle('up', c === card); c.classList.remove('thumb', 'live'); c.querySelector('.pick')?.setAttribute('aria-pressed', c === card); } }
function pick(card, focus) {
  if (!card || card.matches('.up, .off') || !('now' in hands[now].dataset)) return; // the hand on its way out takes no pick
  turn++; busy = false; hands[now].classList.remove('stack'); speed(now); raise(now, card); fan(now); if (focus) card.querySelector('.pick').focus({ preventScroll: true });
}
function pile(i, spread = 0, gap = .01) { // the deck, squared up, or split for a riffle
  const { cw, ch, seat } = size(i), s = Math.min(.7, seat + .1);
  cardsOf(i).forEach((c, k) => put(c, (k % 2 ? 1 : -1) * spread * cw + (k - 3) * 1.5, ch * .55 - k * 2, (k % 2 ? 1 : -1) * spread * 22 + slop(k)[0], s, { '--wait': k * gap + 's', '--rx': '10deg' }));
}
function name() {
  tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === now));
  mull.querySelector('small').textContent = 'See ' + hands[(now + 1) % hands.length].dataset.title;
}
// The words deal at once, Mulligan riffles first. A press during a deal ends it: whatever lies there is gathered, and the last choice is dealt.
async function deal(to, riffle) {
  if (to === now) return;
  const me = ++turn, from = hands.findIndex((h) => 'now' in h.dataset), late = (ms) => wait(ms).then(() => me !== turn);
  now = to; name();
  const show = () => { raise(to, cardsOf(to)[0]); hands[from].classList.remove('stack'); delete hands[from].dataset.now; hands[to].dataset.now = ''; const n = cardsOf(to).length; document.querySelector('.redraw [role=status]').textContent = 'Dealt: ' + hands[to].dataset.title + ', ' + n + ' card' + (n === 1 ? '.' : 's.'); };
  if (calm.matches || !hands[from].offsetHeight || getComputedStyle(hands[from]).getPropertyValue('--seat') === '0') { busy = false; show(); fan(to); return; }
  busy = true; hands[from].classList.add('stack'); speed(from, '.2s'); pile(from); if (await late(190)) return;
  if (riffle) { pile(from, .36, 0); if (await late(190)) return; pile(from); if (await late(230)) return; }
  show(); hands[to].classList.add('stack'); speed(to, '0s'); pile(to, 0, 0);
  hands[to].offsetWidth; // land the new deck before it moves
  speed(to, riffle ? '.75s' : '.45s'); hands[to].classList.remove('stack'); fan(to, riffle ? .075 : .02);
  if (await late(riffle ? 1250 : 650)) return; speed(to); busy = false; fan(to);
}
// Fresh cards in the same seats. In the place of backs they come face down and turn.
export function setHand(i, cards) {
  if (busy) { setTimeout(() => setHand(i, cards), 200); return; }
  const at = Math.max(0, cardsOf(i).findIndex((c) => c.classList.contains('up'))), down = !!hands[i].querySelector('.off');
  const dates = cardsOf(i).map((c) => c.querySelector('.back .tag'));
  speed(i, '0s'); hands[i].classList.toggle('stack', down && i === now); hands[i].querySelector('.hand').replaceChildren(...cards);
  if (down) cards.forEach((c, k) => { const t = dates[k]; if (t && !c.querySelector('.tag')) { c.querySelector('.back').append(t); setTimeout(() => t.remove(), 1500); } }); // the date on a back stays until the card has turned
  raise(i, cards[Math.min(at, cards.length - 1)]);
  if (i !== now) return;
  fan(i); hands[i].offsetWidth; if (down) cards.forEach((c, k) => c.style.setProperty('--wait', k * .05 + 's')); // placed first, then only the turn waits
  hands[i].classList.remove('stack');
  setTimeout(speed, 1400, i);
}
export function startHand() {
  name(); mull.addEventListener('click', () => deal((now + 1) % hands.length, !busy)); tabs.forEach((t, i) => t.addEventListener('click', () => deal(i)));
  hands.forEach((h) => {
    const list = h.querySelector('.hand'), near = (x) => cardsOf(now).filter((c) => !c.classList.contains('up')).reduce((best, c) => { const b = c.getBoundingClientRect(), d = Math.abs(x - (b.left + b.width * .28)); return d < best[0] ? [d, c] : best; }, [1e9])[1];
    h.addEventListener('click', (e) => { if (!e.target.closest('a')) pick(e.target.closest('.card')); });
    h.addEventListener('keydown', (e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return; e.preventDefault(); const all = cardsOf(now); pick(all[(all.findIndex((c) => c.classList.contains('up')) + by + all.length) % all.length], true); });
    // The card under the thumb lifts, letting go picks it.
    let thumb = null, start = 0;
    list.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && e.target.closest('.card:not(.up)')) { thumb = true; start = e.clientX; } });
    list.addEventListener('pointermove', (e) => {
      if (thumb && Math.abs(e.clientX - start) > 8) { thumb = near(e.clientX); cardsOf(now).forEach((c) => c.classList.toggle('thumb', c === thumb)); }
      const up = e.target.closest?.('.up'); if (e.pointerType !== 'mouse' || calm.matches || busy) return;
      cardsOf(now).forEach((c) => c.classList.toggle('live', c === up)); if (!up) return;
      // The spot under the mouse comes nearer. Leaning away it lies behind the card's own box, and the browser gives the click to that and not to the link.
      const b = up.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      for (const [k, v] of [['--ty', (.5 - px) * 16 + 'deg'], ['--tx', (py - .5) * 12 + 'deg'], ['--gx', px * 100 + '%'], ['--gy', py * 100 + '%']]) up.style.setProperty(k, v);
    });
    list.addEventListener('pointerleave', () => cardsOf(now).forEach((c) => { c.classList.remove('live'); c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); }));
    const drop = (e) => { if (thumb && thumb !== true && e.type === 'pointerup') pick(thumb); cardsOf(now).forEach((c) => c.classList.remove('thumb')); thumb = null; };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  });
  new ResizeObserver(() => { if (busy) return; if (hands[now].querySelector('.off')) fit(); else fan(now); }).observe(hands[0].parentElement);
}
