// The sun and moon button. It leaves while you read down, comes back when you scroll up, and never rests on a control, a price or a time.
const root = document.documentElement, btn = document.querySelector('.theme');
const TAKEN = 'a, button, input, select, textarea, .time, .fee, .cost, .hours td';
const label = () => btn.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
btn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; label();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'light' ? '#cde3ee' : '#0c0b0a');
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked: the choice lasts for this page */ }
});
label();

function onSomething() { // at its resting place, not mid-slide
  const s = btn.offsetWidth, x = innerWidth - s - 8, y = innerHeight - s - parseFloat(getComputedStyle(btn).bottom);
  return [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]].some(([dx, dy]) => document.elementsFromPoint(x + dx, y + dy).find((el) => !btn.contains(el))?.closest(TAKEN));
}
let last = scrollY, timer = 0;
function moved() {
  const y = scrollY, end = innerHeight + y > root.scrollHeight - 60;
  if (end) btn.classList.remove('away'); else if (Math.abs(y - last) > 6) btn.classList.toggle('away', y > last && y > 40);
  last = y; clearTimeout(timer);
  if (!end) timer = setTimeout(() => { if (onSomething()) btn.classList.add('away'); }, 180);
}
addEventListener('scroll', moved, { passive: true });
addEventListener('resize', moved);
export const checkTheme = moved; moved();
