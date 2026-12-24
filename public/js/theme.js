// The sun and moon button. It leaves while you read down, comes back when you scroll up, and never rests on a control or a fact: a few words with a price, a count, a date or a time, or the sale. On running text it may.
const root = document.documentElement, btn = document.querySelector('.theme'),
  TAKEN = 'a, :enabled, .cost, .sale *'; // enabled: every button and field
const label = () => btn.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
btn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; label();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'light' ? '#cde3ee' : '#0c0b0a');
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked: the choice lasts for this page */ }
});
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
addEventListener('scroll', moved, { passive: true });
addEventListener('resize', moved);
export const checkTheme = moved; moved();
