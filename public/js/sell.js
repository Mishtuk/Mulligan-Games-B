// Sell: one box, one card on a line. The wear guide stands open where there is room beside the box.
import { $, $$, goTo } from './shell.js';
import { lineCount, startForm } from './forms.js';

const page = $('.page'), guide = $('.guide'); let wide = false;
const fit = () => { const now = page.offsetWidth >= 60 * parseFloat(getComputedStyle(document.documentElement).fontSize); if (now !== wide) { guide.open = wide = now; guide.offsetHeight; } }; // the same 60rem as the layout
fit(); new ResizeObserver(() => requestAnimationFrame(fit)).observe(page); // a frame later: the guide changes the height of what is watched
startForm($('#buylist'), { done: ({ data }) => { const n = lineCount(data.get('cards'));
  return ['We have your list', (n === 1 ? '1 line' : n + ' lines') + ', with ' + data.get('email') + '. You would rather have ' + (data.get('payout') === 'cash' ? 'cash' : 'store credit') + '.', 'Nothing is sold until you say so.', 'Heard nothing? Message us on Instagram, or bring the cards in when we are open and we go through them together.']; } });
for (const a of $$('a[href="#list"]')) a.addEventListener('click', (e) => { e.preventDefault(); goTo($('#list')); });
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
