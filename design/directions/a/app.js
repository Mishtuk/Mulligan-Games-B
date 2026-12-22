// The hand. Every card is in the HTML; this only decides where each one sits.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const hands = [...document.querySelectorAll('.hand-wrap')];
const which = document.querySelector('.which');
const mull = document.querySelector('.mull');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// People do not hold cards evenly: a fixed nudge per seat, [degrees, share of card width].
const SLOP = [[-1.1, .012], [.9, -.016], [-.5, .02], [1.3, .004], [-1.4, -.01], [.6, .018], [-.8, 0]];
let now = 0, busy = false;

const cardsOf = (i) => [...hands[i].querySelectorAll('.card')];
const put = (card, x, y, r, s, extra = {}) => {
  const vars = { '--x': x + 'px', '--y': y + 'px', '--r': r + 'deg', '--s': s, '--rx': '0deg', '--ry': '0deg', '--d': '0s', ...extra };
  for (const k in vars) card.style.setProperty(k, vars[k]);
};
const size = (i) => { const c = cardsOf(i)[0]; return { cw: c.offsetWidth, ch: c.offsetHeight, w: hands[i].clientWidth, phone: innerWidth < 900 }; };

// The picked card stands alone at the top; the rest close up into an arc below it.
function fan(i, stagger = 0) {
  const { cw, ch, w, phone } = size(i);
  const s = phone ? .47 : .8, held = cardsOf(i).filter((c) => !c.classList.contains('up'));
  const step = phone ? 5.2 : 7, // phone fans sit a touch right so the first index stays on screen
     gap = Math.min(cw * .44, (w * (phone ? 1 : .9) - cw * s * (phone ? 1.16 : 1)) / (held.length - 1));
  const R = gap / (step * Math.PI / 180), top = ch * (phone ? .5 + s / 2 + .03 : .5 + s / 2 - .02);
  cardsOf(i).forEach((c, n) => c.style.setProperty('--i', n + 1));
  held.forEach((c, n) => {
    const seat = n - (held.length - 1) / 2, a = seat * step, rad = a * Math.PI / 180, [dr, dy] = SLOP[n];
    put(c, R * Math.sin(rad) + (phone ? w * .03 : 0), top + R * (1 - Math.cos(rad)) + dy * cw, a + dr, s, { '--ry': -seat * 6 + 'deg', '--rx': '12deg', '--d': n * stagger + 's' });
  });
  const up = hands[i].querySelector('.up');
  if (up) put(up, 0, 0, -1.6, 1, { '--d': stagger ? held.length * stagger + .12 + 's' : '0s' });
}

function pick(card, focus) {
  if (busy || !card || card.classList.contains('up')) return;
  for (const c of cardsOf(now)) {
    c.classList.toggle('up', c === card); c.classList.remove('thumb', 'live');
    c.querySelector('.pick').setAttribute('aria-pressed', c === card);
  }
  fan(now);
  if (focus) card.querySelector('.pick').focus({ preventScroll: true });
}

function pile(i, spread = 0) { // the deck, squared up, or split in two for a riffle
  const { cw, ch, phone } = size(i), s = phone ? .62 : .7;
  cardsOf(i).forEach((c, n) => put(c, (n % 2 ? 1 : -1) * spread * cw + (n - 3) * 1.5, ch * .55 - n * 2, (n % 2 ? 1 : -1) * spread * 22 + SLOP[n][0], s, { '--d': spread ? '0s' : n * .025 + 's', '--rx': '10deg' }));
}

async function mulligan() {
  if (busy) return;
  const from = now, to = (now + 1) % hands.length;
  const reset = (i) => cardsOf(i).forEach((c, n) => { c.classList.toggle('up', !n); c.querySelector('.pick').setAttribute('aria-pressed', !n); });
  const show = () => { delete hands[from].dataset.now; hands[to].dataset.now = ''; now = to; };
  const say = () => { which.querySelector('b').textContent = hands[to].dataset.title; which.querySelector('span').textContent = hands[to].dataset.line; };
  if (calm.matches) { reset(to); show(); fan(to); say(); return; }
  busy = true;
  const speed = (i, t) => hands[i].style.setProperty('--t', t);
  hands[from].classList.add('stack'); speed(from, '.42s'); pile(from); await wait(520);
  for (let k = 0; k < 2; k++) { speed(from, '.2s'); pile(from, .36); await wait(190); pile(from); await wait(230); }
  hands[to].classList.add('stack'); speed(to, '0s'); reset(to); show(); pile(to); cardsOf(to).forEach((c) => c.style.setProperty('--d', '0s'));
  hands[to].offsetWidth; // land the new deck before it moves
  speed(to, '.75s'); hands[to].classList.remove('stack'); fan(to, .075); say();
  await wait(1250);
  hands[from].classList.remove('stack'); hands[from].style.removeProperty('--t'); busy = false; fan(now);
}
mull.addEventListener('click', mulligan);

hands.forEach((h) => {
  const list = h.querySelector('.hand'), near = (x) => cardsOf(now).filter((c) => !c.classList.contains('up')).reduce((best, c) => {
    const b = c.getBoundingClientRect(), d = Math.abs(x - (b.left + b.width * .28)); return d < best[0] ? [d, c] : best; }, [1e9])[1];
  h.addEventListener('click', (e) => pick(e.target.closest('.card')));
  h.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return;
    e.preventDefault(); const all = cardsOf(now); pick(all[(all.findIndex((c) => c.classList.contains('up')) + by + all.length) % all.length], true);
  });
  // Thumb along the fan: the card under the thumb lifts, letting go picks it.
  let thumb = null, start = 0;
  list.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && e.target.closest('.card:not(.up)')) { thumb = true; start = e.clientX; } });
  list.addEventListener('pointermove', (e) => {
    if (thumb && Math.abs(e.clientX - start) > 8) { thumb = near(e.clientX); cardsOf(now).forEach((c) => c.classList.toggle('thumb', c === thumb)); }
    const up = e.target.closest?.('.up'); if (e.pointerType !== 'mouse' || calm.matches || busy) return;
    cardsOf(now).forEach((c) => c.classList.toggle('live', c === up)); if (!up) return;
    const b = up.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    for (const [k, v] of [['--ty', (px - .5) * 16 + 'deg'], ['--tx', (.5 - py) * 12 + 'deg'], ['--gx', px * 100 + '%'], ['--gy', py * 100 + '%']]) up.style.setProperty(k, v);
  });
  list.addEventListener('pointerleave', () => cardsOf(now).forEach((c) => { c.classList.remove('live'); c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); }));
  const drop = (e) => { if (thumb && thumb !== true && e.type === 'pointerup') pick(thumb); cardsOf(now).forEach((c) => c.classList.remove('thumb')); thumb = null; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
});

addEventListener('resize', () => fan(now));
fan(0, .04);

const theme = document.querySelector('.theme');
const label = () => theme.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; label();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});
label();
