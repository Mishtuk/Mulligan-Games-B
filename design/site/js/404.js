// Not found: the button turns over a card for a real page. Every card comes from the same data as the page it leads to.
import { live, now } from './fixtures.js';
import { $, min, open, read, today, tz, week7 } from './shell.js';
import { card, dayCards, el, link, releaseCard, releaseInk } from './cards.js';
import { sevenDays } from './nights.js';
import { DAY_SHORT } from '/public/js/hours.js';
import { shownReleases } from '/public/js/releases.js';

const { ok, data } = await live(), day = new Date(today + 'T12:00:00Z').getUTCDay(), bare = (c) => { for (const x of c.querySelectorAll('a, .pick, .sheen, .foot')) x.remove(); return c; };
const [tonight] = ok ? dayCards(sevenDays(data.events, week7, tz, now(), data.days), min) : [], sets = shownReleases(read('releases-data'), today); let left = '';
const deck = [
  tonight && [bare(tonight), 'See this week', '/events/'],
  ...sets.map((r) => [bare(releaseCard(r, today, (left = releaseInk(r, left)), false)), 'See this set', '/shop/' + encodeURIComponent(r.id) + '/', ', ' + r.headline]),
  [bare(card({ ink: 'lime', top: 'Cash or', big: 'credit', art: [['s-coin']], lead: 'Bring the whole closet', note: 'We buy singles, binders and forgotten boxes.' })), 'Sell your cards', '/sell/'],
  [bare(card({ ink: 'yellow', top: '445', big: 'York Rd', art: [['s-open']], lead: open.text, note: 'Warminster, PA 18974.' })), 'Hours and directions', '/visit/'],
].filter(Boolean).map((x, i) => [i ? Math.random() : -1, x]).sort(([a], [b]) => a - b).map(([, x]) => x); // tonight first, the rest shuffled

const table = $('.deal'), still = matchMedia('(prefers-reduced-motion: reduce)'), later = (ms) => new Promise((go) => { setTimeout(go, still.matches ? 0 : ms); }); let n = 0, busy = false;
$('.mull').addEventListener('click', async () => {
  if (busy) return; busy = true; const [c, text, href, which] = deck[n++ % deck.length], old = table.firstElementChild, pic = c.querySelector('img.pic');
  if (pic) { pic.loading = 'eager'; await Promise.race([pic.decode().catch(() => {}), new Promise((go) => { setTimeout(go, 1200); })]); } // a photo card waits for its photo, not for ever
  if (old.classList.contains('shown')) { old.classList.remove('shown'); await later(380); }
  c.classList.remove('shown'); table.replaceChildren(c); void c.offsetWidth; c.classList.add('shown'); const a = link(href, text, 'btn'); if (which) a.append(el('span', 'vh', which)); $('.drew').replaceChildren(a); $('.mull small').textContent = 'Deal me another'; await later(380); busy = false;
});
