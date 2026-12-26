// The sun and moon button. It leaves while you read down, comes back when you scroll up, and never rests on a control or a fact: a few words with a price, a count, a date or a time, or the sale. On running text it may.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, btn = document.querySelector('.theme'),
  TAKEN = 'a, :enabled, .cost, .sale *'; // enabled: every button and field
const label = () => btn.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
// One way for a part of the page to become another. Only the old look is a picture: it comes off like a sheet of paper (site.css), and the live page under it takes every press, hover and wheel from its first frame.
let all = null, mid = false, done, mine, rolled = -1e3;
const can = !!document.startViewTransition && CSS.supports('selector(:active-view-transition)'); // an older browser changes at once
export function swap(f, look) {
  if (all) { all.push(f); return done; }
  if (mid || calm.matches || !can) return f(); // mid: what a change sets off by itself belongs to it
  all = [f]; root.style.viewTransitionName = '';
  const t = mine = document.startViewTransition(() => { root.style.viewTransitionName = 'none'; const now = all; all = null; mid = true; setTimeout(() => { mid = false; }); for (const g of now) try { g(); } catch (e) { reportError(e); } });
  if (look) t.types?.add(look);
  t.ready.catch(() => {}); t.finished.finally(() => { if (mine === t) { mine = null; root.style.viewTransitionName = ''; } });
  return done = t.updateCallbackDone; // to wait for: the change is in the page
}
// An answer from the store is nobody's press, so it lets a sheet that is still coming off finish first, and is written at once while somebody scrolls.
export async function news(f) {
  const t = !mid && (document.activeViewTransition ?? mine); if (t) await Promise.race([t.finished, new Promise((r) => setTimeout(r, 400))]);
  return performance.now() - rolled < 150 ? f() : swap(f);
}
btn.addEventListener('click', () => swap(() => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; label();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'light' ? '#cde3ee' : '#0c0b0a');
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked: the choice lasts for this page */ }
}, 'fade'));
label();

function onSomething() { // at its resting place, not mid-slide
  const x = root.clientWidth - 56, y = innerHeight - 48 - parseFloat(getComputedStyle(btn).bottom), at = [0, 12, 24, 36, 47]; // its whole 48px square. Of a card only the words count
  return at.some((dx) => at.some((dy) => { const el = document.elementsFromPoint(x + dx, y + dy).find((el) => !el.matches('.theme, .theme *, .card, .turn, .face, .pick, .ev .st-on, .ev .st-on *')); return el?.closest(TAKEN) || !el?.matches('.back') && el?.textContent.length < 49 && /\$\d|\d (here|seat|left)|[A-Z][a-z]{2}\s\d|\d[ap]m|^(\d+$|Closed)/.test(el.textContent); }));
}
let last = scrollY, timer = 0;
function moved() {
  const y = scrollY, end = innerHeight + y > root.scrollHeight - 60;
  if (end) btn.classList.remove('away'); else if (Math.abs(y - last) > 6) btn.classList.toggle('away', y > last && y > 40);
  last = y; clearTimeout(timer);
  if (!end) timer = setTimeout(() => { if (onSomething()) btn.classList.add('away'); }, 180);
}
addEventListener('scroll', () => { rolled = performance.now(); moved(); }, { passive: true });
addEventListener('resize', moved);
export const checkTheme = moved; moved();
