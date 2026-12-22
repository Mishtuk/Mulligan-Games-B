// Sell: one box, one card on a line. The wear guide stands open where there is room beside the box.
import { $, $$, goTo } from './shell.js';
import { lineCount, startForm } from './forms.js';

const page = $('.page'), guide = $('.guide'); let wide = false;
new ResizeObserver(() => { const now = page.offsetWidth >= 60 * parseFloat(getComputedStyle(document.documentElement).fontSize); if (now !== wide) guide.open = wide = now; }).observe(page); // the same 60rem as the layout
startForm($('#buylist'), {
  done: ({ data }) => { const n = lineCount(data.get('cards')); return ['We have your list', (n === 1 ? '1 line' : n + ' lines') + ', for ' + (data.get('payout') === 'cash' ? 'cash' : 'store credit') + '.', 'Bring them in when we are open and we go through them together. If we have a question first, we write to you at ' + data.get('email') + '.']; } });
for (const a of $$('a[href="#list"]')) a.addEventListener('click', (e) => { e.preventDefault(); goTo($('#list')); });
