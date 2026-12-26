// Not found: the button turns over a card for a real page. Every card comes from the same data as the page it leads to.
import { $, at, fresh, holiday, min, read, today, tz, week7 } from './shell.js';
import { card, dayCards, el, link } from './cards.js';
import { sevenDays } from './nights.js';
import { releaseCard, shownReleases } from './releases.js';

// The link stands under the card, so the card itself is only looked at.
const bare = (c) => { for (const x of c.querySelectorAll('a, .pick, .sheen, .foot')) x.remove(); c.querySelector('h3').ariaLevel = 2; return c; };
let busy = false;
const deck = [ // made when it is dealt: [card, words, address, name for whoever only hears it]
  ...shownReleases(read('releases-data'), today).map((r) => () => [releaseCard(r, today, '', false), 'See this set', '/shop/' + encodeURIComponent(r.id) + '/', ', ' + r.headline]),
  () => [card({ cls: 'says', ink: 'lime', top: 'Sell us', big: 'cards', art: [['s-coin']], lead: 'Bring the whole closet', note: 'We buy singles, binders and forgotten boxes.' }), 'Sell your cards', '/sell/'],
  () => [card({ cls: 'says', ink: 'yellow', top: '445', big: 'York Rd', art: [['s-open']], lead: $('.open-now').textContent, note: 'Warminster, PA 18974.' }), 'Hours and directions', '/visit/'],
].map((x) => [Math.random(), x]).sort(([a], [b]) => a - b).map(([, x]) => x);
fresh.then(({ ok, data }) => { if (ok) deck.unshift(() => [dayCards(sevenDays(data.events, week7, tz, at, holiday, data.days), min)[0], 'See this week', '/events/']); }); // tonight is the next card once it is known

const table = $('.deal'), still = matchMedia('(prefers-reduced-motion: reduce)'), later = (ms) => new Promise((go) => { setTimeout(go, still.matches ? 0 : ms); });
$('.mull').addEventListener('click', async () => {
  if (busy) return; busy = true; const next = deck.shift(), [c, text, href, which] = next(), old = table.firstElementChild, pic = c.querySelector('img.pic'); deck.push(next); bare(c);
  if (pic) { pic.loading = 'eager'; pic.src = pic.src; await Promise.race([pic.decode().catch(() => {}), new Promise((go) => { setTimeout(go, 1200); })]); } // a photo card waits for its photo, not for ever; src again, or a lazy picture outside the page never starts
  if (old.classList.contains('shown')) { old.classList.remove('shown'); await later(380); }
  table.replaceChildren(c); table.style.minHeight = Math.max(parseFloat(table.style.minHeight) || 0, table.offsetHeight) + 'px'; /* the place never gets smaller, so nothing under it moves back; and measured, the card lies there before it turns */ c.classList.add('shown'); const a = link(href, text, 'btn'); if (which) a.append(el('span', 'vh', which));
  $('.drew').replaceChildren(a); $('.mull small').textContent = 'Deal me another'; await later(380); busy = false;
});
addEventListener('resize', () => { table.style.minHeight = ''; }); // a card is as high as the page is wide
delete document.documentElement.dataset.wait; // last line: everything above worked, see theme-init.js
