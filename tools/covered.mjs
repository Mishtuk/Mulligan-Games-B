// Does anything lie on words? covered(b, base) walks four pages at five widths, two thirds of a window at a time, and asks at points along every line what is painted over it.
// Used by a11y-check.mjs (1k). By itself, against a server that runs: node tools/covered.mjs http://localhost:4321
import { launch, sleep } from './cdp.mjs';

const PAGES = ['/', '/events/', '/shop/', '/shop/mtg-star-trek/'], SIZES = [[390, 664], [1366, 625], [1536, 730], [1920, 950], [2560, 1290]];
const TIGHT = [320, 700, 768, 1024, 1200, 1280, 1440, 3440]; // Home and Events also where their layout changes, first screens only
// And what stands there only after a press or with larger text: the other two hands with their last card up (the first, longest name is then far out in the fan), another week, the slab beside the pile, and a week in which managers added five nights to every day, each with the longest name. [page, width, script, what to look at]
const MORE = "for (const r of document.querySelectorAll('#week .rows:has(.row)')) { r.prepend(...[1, 2, 3, 4, 5].map(() => r.querySelector('.row').cloneNode(true))); r.closest('.day:not(.today)')?.querySelector('.dow').replaceChildren('Wednesday'); }";
const HAND = (n) => `document.querySelectorAll('.hands-row button')[${n}].click(); [...document.querySelectorAll('[data-now] .pick')].at(-1).click()`, TEXT = (n) => `document.documentElement.style.fontSize = '${n}%'`;
const SENT = `const s = document.getElementById('contact-sent'); s.querySelector('b').textContent = 'We have your message'; s.querySelector('.lines').textContent = 'Heard nothing? Message us on Instagram, or ask at the counter when we are open.'; document.getElementById('contact').hidden = true; s.hidden = false`;
const PRESSED = [...[390, 768, 1366].flatMap((w) => [1, 2].map((n) => ['/', w, HAND(n), '.hands'])), ...[390, 1024, 1920].map((w) => ['/events/', w, "document.querySelector('.draw .mull').click()", '.deal']), ...[150, 200].map((n) => ['/events/', 390, TEXT(n), '.draw']), ...[820, 1440].map((w) => ['/visit/', w, SENT, '#contact-sent']), ...[1857, 1920, 2560].map((w) => ['/events/', w, MORE, '#week .day:not(.today, .shut)'])]; // Visit's answer lay on the address (R12)
// Home's hand with a real pointer resting on each card of the fan, all three hands, once with the first and once with the last card held up: what comes up lies over no word (S1). On phones and tablets a thumb that slides from the next card onto it, not yet let go. On the Wednesday and the Saturday at least two weeks ahead: past a holiday, and the list of 28 days still has their whole week.
const BIG = [[1366, 625], [1440, 730], [1536, 730], [1707, 820], [1920, 950], [2560, 1290]], TOUCH = [[360, 640], [390, 664], [820, 1100]], MOUSE = [...BIG, [820, 1100]], AHEAD = (day) => { const now = new Date(), at = new Date(+now + (14 + (day - now.getUTCDay() + 7) % 7) * 864e5).toISOString().slice(0, 10); return (Date.parse(at + 'T17:00:00Z') - now) / 864e5; }, POINTED = [...MOUSE.map((s) => [...s, true]), ...TOUCH.map((s) => [...s, 'thumb'])].flatMap(([w, h, how]) => [3, 6].map((day) => ['/', w, h, true, , , AHEAD(day), how]));
// The same pointer on each card of a set's page and of the seven on Events: there the first and the last letter of a line count too, and the card that comes up keeps its own words. All of it takes a press, also its upper end, and the same holds when Tab lifts it.
const ROWS = MOUSE.flatMap(([w, h]) => [['/shop/mtg-star-trek/', w, h, true, , '.small-fan', 0, true], ['/events/', w, h, true, , '.deal', AHEAD(3), true]]);
// Home's hand from every weekday: which card lies face down, and in which seat, goes with the day
const DAYS = [320, 768, 1024, 1200, 1280].flatMap((w) => [1, 2, 3, 4, 5, 6].map((by) => ['/', w, 900, true, , , by]));

// Runs in the page. A word is a text, or the logo on a card's back. Not counted: the sun button (it moves away by itself, 1i), what a hidden overflow cuts,
// the side of a card that lies face down, and on a card held in the fan everything but its date and its tag: the next card lies on the rest by design.
function look(rows = [.35, .65], what = '*', ends = false) { // what: only this counts as lying on words. ends: from the first pixel of a line to its last, and one point is enough
  if (!window.__all) { window.__all = new CSSStyleSheet(); window.__all.replaceSync('* { pointer-events: auto !important; }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, window.__all]; } // or elementsFromPoint leaves out what the mouse goes through
  const seen = (c) => c !== 'transparent' && !/^rgba.*, 0(\.0\d*)?\)$/.test(c), memo = new Map(), W = document.documentElement.clientWidth, out = []; let n = 0;
  const ground = (s) => seen(s.backgroundColor) || s.backgroundImage !== 'none';
  const paints = (e) => { if (!memo.has(e)) { const s = getComputedStyle(e); memo.set(e, e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && (e.matches('img, input, select, textarea') || (e instanceof SVGElement ? !/^(svg|g)$/.test(e.tagName) && s.fill !== 'none' : ground(s) || ['::before', '::after'].some((p) => { const q = getComputedStyle(e, p); return !/^(none|normal)$/.test(q.content) && ground(q); }) && 'inside'))); } return memo.get(e); };
  const covers = (t, x, y) => { const p = paints(t), r = t.getBoundingClientRect(); // a link's pressing area may be larger than the slab behind its word
    return p === 'inside' ? x > r.left && x < r.right && y > r.top && y < r.bottom : p || seen(getComputedStyle(t).color) && linesOf(t).some((q) => x > q.left && x < q.right && y > q.top + q.height * .2 && y < q.bottom - q.height * .2); };
  const linesOf = (e) => [...e.childNodes].filter((t) => t.nodeType === 3 && t.data.trim()).flatMap((t) => { const r = document.createRange(); r.selectNodeContents(t); return [...r.getClientRects()]; });
  for (const e of document.querySelectorAll('body *')) {
    const logo = e.matches('.back > img'), lines = logo ? [e.getBoundingClientRect()] : linesOf(e);
    if (!lines.length || e.closest('script, style, noscript, .theme, svg') || !seen(getComputedStyle(e).color) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.hand .card:not(.up)') && !e.closest('h3, .tag')) continue;
    const side = e.closest('.face, .back');
    for (const r of lines) { let all = 0, bad = 0, by = '';
      for (let i = 0; i < 9; i++) for (const f of rows) { const down = r.height > 2 * r.width, pad = ends ? 1 / (down ? r.height : r.width) : 1 / 18, along = pad + (1 - 2 * pad) * i / 8, x = r.left + r.width * (down ? f : along), y = r.top + r.height * (down ? along : f); /* a name may run down the card */ if (x < 0 || y < 0 || x >= W || y >= innerHeight) continue;
        const list = document.elementsFromPoint(x, y), over = list.slice(0, Math.max(0, list.indexOf(e))); if (!list.includes(e) || over.some((t) => { const s = t.closest('.face, .back'); return s && side && s !== side && s.parentElement === side.parentElement; })) continue;
        all++; const t = over.find((t) => t.matches(what) && !t.closest('.theme') && !t.contains(e) && !e.contains(t) && covers(t, x, y)); if (t) { bad++; by = t.tagName + '.' + (t.className.baseVal ?? t.className); } }
      if (all) n++; if (bad > (ends ? 0 : 1)) out.push((logo ? 'the logo' : '"' + e.textContent.trim().slice(0, 30) + '"') + ' under ' + by + ' (' + bad + ' of ' + all + ')'); } }
  return { n, out };
}

// Events: 16 pixels between the pile and the cards under it, its lower sheets included (1.54em), and on a phone between the card at the seat form and the words beside it.
const APART = `(() => { const box = (e) => e.getBoundingClientRect(), pile = document.querySelector('.deck .back'), p = box(pile), out = [], far = (what, by) => { if (by < 16) out.push(what + ' only ' + Math.round(by) + 'px'); };
  if (innerWidth > 1230) far('pile to cards', Math.min(...[...document.querySelectorAll('.deal .turn')].map(box).filter((c) => c.right > p.left).map((c) => c.top)) - p.bottom - 1.54 * parseFloat(getComputedStyle(pile).fontSize));
  if (innerWidth < 960) { const c = box(document.querySelector('.your-night .turn')); for (const s of ['.seat-slip h2', '.lede']) { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); for (const q of r.getClientRects()) if (q.top < c.bottom + 16) far('card to ' + s, c.left - q.right); } }
  return out; })()`;

export async function covered(b, base) {
  const jobs = [...SIZES.flatMap((s) => PAGES.map((p) => [p, ...s])), ...TIGHT.flatMap((w) => ['/', '/events/'].map((p) => [p, w, 900, true])), ...PRESSED.map(([p, w, js, at]) => [p, w, 900, true, js, at]), ...DAYS, ...POINTED, ...ROWS], bad = [];
  const one = async ([p, w, h, first, js, at, by, mouse]) => {
    const t = await b.page({ w, h, reduce: !mouse }), found = new Set(), thumb = mouse === 'thumb'; let n = 0; if (thumb) await t.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }); if (by) await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{ const R = Date; Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + ${by * 864e5}])); } static now() { return R.now() + ${by * 864e5}; } }; }` }); await t.go(base + p);
    for (let i = 0; i < 100 && !await t.ev(`!('wait' in document.documentElement.dataset) && !document.querySelector('.bones') && document.fonts.status === 'loaded'`); i++) await sleep(50);
    await sleep(300); let from = 0; if (js) { await t.ev(js + '; 0'); await sleep(700); from = await t.ev(`document.querySelector('${at}').scrollIntoView({ block: 'center', behavior: 'instant' }); scrollY`); }
    for (let y = from, end; ; y += h * .66) { await t.ev(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(60); const r = await t.ev(`(${look})()`); n += r.n; r.out.forEach((x) => found.add(x)); end = await t.ev('document.documentElement.scrollHeight'); if (first || y + h >= end) break; }
    const point = async (card, says, how) => { let up = false; // asked for its place each time: the deal may still be on its way
      for (let k = 0; k < 40 && !up; k++) {
        const [x, y] = await t.ev(`(() => { const c = ${card}, r = c.querySelector(c.matches('.shut') ? '.tag b' : 'h3').getBoundingClientRect(); return [r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 4)]; })()`); await t.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + k % 2, y }); await sleep(20);
        up = await t.ev(`(() => { const c = ${card}, s = getComputedStyle(c.querySelector('.turn')); s.scale; document.getAnimations().forEach((a) => a.finish()); return c.matches(':hover') && s.scale === '1.06'; })()`); }
      if (!up) found.add(says + ': it does not come up'); (await t.ev(`(${look})(${how})`)).out.forEach((o) => found.add(says + ': ' + o)); };
    if (mouse && at) for (let i = 0, all = await t.ev(`document.querySelector('${at}').scrollIntoView({ block: 'end', behavior: 'instant' }); document.querySelectorAll('${at} .card').length`); i < all; i++) { const card = `document.querySelectorAll('${at} .card')[${i}]`; if (!await t.ev(card + '.checkVisibility()')) continue; // narrower, the fan has four
      await point(card, 'pointer on card ' + (i + 1), `[.35, .65], '${at} *', true`);
      if (await t.ev(`(() => { const c = ${card}, r = c.querySelector('.turn').getBoundingClientRect(); for (let x = r.left + 4; x < r.right; x += 8) for (let y = r.top + 4; y < r.bottom; y += 6) { const e = document.elementFromPoint(x, y); if (e && c.contains(e) && !e.closest('a')) return true; } return false; })()`)) found.add('pointer on card ' + (i + 1) + ': a part of it takes no press');
      await t.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 }); let up = false; for (let k = 0; k < 40 && !up; k++) { if (k % 10) await sleep(20); else { await t.ev(card + `.querySelector('.jump').focus()`); await t.tab(true); await t.tab(); } // a tab in the background now and then loses a key
        up = await t.ev(`(() => { const c = ${card}, s = getComputedStyle(c.querySelector('.turn')); s.scale; document.getAnimations().forEach((a) => a.finish()); return c.contains(document.activeElement) && s.scale === '1.06'; })()`); }
      if (!up) found.add('Tab on card ' + (i + 1) + ': it does not come up');
      (await t.ev(`(${look})([.35, .65], '${at} *', true)`)).out.forEach((o) => found.add('Tab on card ' + (i + 1) + ': ' + o)); await t.ev('document.activeElement.blur()'); }
    else if (mouse) for (const hand of [0, 1, 2]) for (const last of [0, 1]) {
      await t.ev((last ? HAND(hand) : `document.querySelectorAll('.hands-row button')[${hand}].click()`) + '; 0'); await sleep(1500); if (thumb) await t.ev(`document.querySelector('.redraw').scrollIntoView({ block: 'end', behavior: 'instant' })`);
      for (let i = 0; i < 6; i++) {
        const card = `[...document.querySelectorAll('[data-now] .card:not(.up)')][${i}]`, says = `${['This week', 'New and next', 'Ways to play'][hand]}, ${last ? 'last' : 'first'} card held up, ${thumb ? 'thumb' : 'pointer'} on card ${i + 1}`; let up = false;
        if (thumb) { // hand.js takes the card whose corner is nearest
          const spots = await t.ev(`[...document.querySelectorAll('[data-now] .card:not(.up)')].map((c) => { const r = c.getBoundingClientRect(), d = c.querySelector(c.matches('.shut') ? '.tag b' : 'h3').getBoundingClientRect(); return { x: r.left + r.width * .28, y: d.top + d.height / 2 }; })`);
          for (const [type, at] of [['touchStart', i ? i - 1 : 1], ['touchMove', i], ['touchMove', i]]) await t.cdp('Input.dispatchTouchEvent', { type, touchPoints: [spots[at]] });
          for (let k = 0; k < 40 && !up; k++) { await sleep(25); up = await t.ev(`(() => { document.getAnimations().forEach((a) => a.finish()); const low = (c) => new DOMMatrix(getComputedStyle(c.querySelector('.turn')).transform).f, c = ${card}; return c.matches('.thumb') && low([...document.querySelectorAll('[data-now] .card:not(.up)')][${i ? 0 : 1}]) - low(c) > 5; })()`); }
          if (!up) found.add(says + ': it does not stand out');
          (await t.ev(`(${look})([.35, .65, .8], '.card:not(.up) *, .redraw *')`)).out.forEach((o) => found.add(says + ': ' + o)); await t.cdp('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await sleep(100); continue; }
        await point(card, says, `[.5, .8], '.card:not(.up):hover *'`); }
      if (thumb) continue; const up = `document.querySelector('[data-now] .card.up')`, [x, y] = await t.ev(`(() => { const r = ${up}.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); await t.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(60);
      const over = await t.ev(`(() => { const c = ${up}, n = c.querySelector('.turn'); getComputedStyle(n).scale; document.getAnimations().forEach((a) => a.finish()); if (!c.matches(':hover')) return 'it does not come up'; const r = n.getBoundingClientRect(); return [...document.querySelectorAll('.hands-row button')].filter((b) => { const w = document.createRange(); w.selectNodeContents(b); const q = w.getBoundingClientRect(); return q.left < r.right && q.right > r.left && q.bottom > r.top; }).map((b) => b.textContent + ' stands on it').join(); })()`);
      if (over) found.add(['This week', 'New and next', 'Ways to play'][hand] + ', pointer on the card held up: ' + over); }
    if (p === '/events/' && !js && !mouse) (await t.ev(APART)).forEach((x) => found.add(x));
    if (n < 10) found.add('only ' + n + ' words seen'); if (found.size) bad.push(`${p} ${w} x ${h}${js ? ', after ' + js : ''}${by ? ', in ' + Math.round(by) + ' days' : ''}: ${[...found].join('; ')}`); await t.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) await one(j); }));
  return bad;
}

if (process.argv[1]?.endsWith('covered.mjs')) { const b = await launch(), t0 = Date.now(), bad = await covered(b, process.argv[2]); await b.quit(); console.log(bad.join('\n') || 'no word is covered', '\n' + Math.round((Date.now() - t0) / 1000) + 's'); process.exit(bad.length ? 1 : 0); }
