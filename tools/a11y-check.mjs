// npm run a11y [baseUrl]: accessibility and motion checks in real Chrome (CDP). Needs `npm run build` first.
// Without a URL it serves dist/ itself on port 4399. Checks: 200% text zoom on all paths at 1280/390/320 (no sideways
// scroll, no clipped text), tilted text stays within 3deg and nothing sits on top of text, drawn shapes are aria-hidden,
// body text >= .8rem, headings in order and pictures with a size on the page as drawn, Home's sets and hands of cards, reduced motion emulated => 0 animations and no transitions, the Events filter in the accessibility tree,
// forms: an empty submit marks the fields and focuses the first, a good one is sent for real and focuses the "sent" panel; with scripts OFF no form control and no link that needs a script is left, only who to ask.
import { spawn } from 'node:child_process';
import { launch, sleep } from './cdp.mjs';
import { covered } from './covered.mjs';
import { zoned } from '../src/lib/hours.js';
import { TZ } from '../src/lib/seed-events.js';

const PATHS = ['/', '/events/', '/shop/', '/shop/singles/', '/sell/', '/visit/', '/privacy/', '/nope', ...['mtg-star-trek','pokemon-delta-reign','riftbound-legacy','hololive-volume-vortex','one-piece-st37-38','mtg-nauctis','hololive-diva-fever'].map((id) => `/shop/${id}/`)];
let base = process.argv[2], server = null;
if (!base) {
  const port = process.env.PORT || 4399; base = `http://localhost:${port}`;
  server = spawn(process.execPath, ['tools/serve.mjs'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  for (let i = 0; i < 30; i++) { try { if ((await fetch(base + '/')).ok) break; } catch {} await sleep(200); }
}
const gone = []; for (const p of PATHS) { const r = await fetch(base + p), t = await r.text(); if (!/<html/i.test(t) || (!r.ok && p !== '/nope')) gone.push(p); }
if (gone.length) { console.error('a11y: no page at ' + base + gone.join(' ')); server?.kill(); process.exit(2); }
const fails = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('FAIL', m); } };

// Bounded waits for the real condition (never a fixed sleep that measures layout or focus): until() polls an expression, settle()
// waits for fonts loaded and page height and scroll position unchanged for 3 reads in a row (max 3s).
const until = async (t, expr, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; ) { if (await t.ev(expr).catch(() => false)) return true; await sleep(50); } return false; };
const settle = async (t, ms = 3000) => { let last = '', same = 0; for (const end = Date.now() + ms; Date.now() < end && same < 3; ) { const v = await t.ev(`document.fonts.status + '|' + document.documentElement.scrollHeight + '|' + scrollY`).catch(() => ''); same = v === last ? same + 1 : 0; last = v; await sleep(40); } };

// Not counted: on Events the seven cards, which show what fits and link to the list below, and words clipped to a point for screen readers only (.cal on a phone).
// Not counted: the cards still held in the fan (their paper is pushed below the edge on purpose) and names cut after two lines with "..." (the list under the cards has them whole).
// Not counted: the card that stands for a set without a box (Shop's shelves, a set's page and its ledge): a picture, and its name and date are in the text beside it.
// Sideways scroll, anything past the right edge outside a scroller, clipped text.
const zoomProbe = `(() => { const out = [], de = document.documentElement;
 if (de.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + de.scrollWidth + ' > ' + innerWidth);
 for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e), r = e.getBoundingClientRect();
  if (!r.width || !e.checkVisibility({ visibilityProperty: true }) || e.clientWidth === 1 || e.closest('[hidden],.vh,.hp,thead,.hand .card:not(.up),[inert],.deal,.on-edge,.thing[aria-hidden=true],.stands[aria-hidden=true]')) continue;
  if (r.right > innerWidth + 1) { let p = e.parentElement, scr = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || (o === 'clip' && p.closest('[aria-hidden=true],section') && !e.textContent.trim())) { scr = true; break; } p = p.parentElement; } if (!scr) out.push('past right edge: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30)); }
  if (!e.children.length && cs.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && cs.textOverflow !== 'ellipsis') out.push('clipped x: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30));
  if (cs.overflowY === 'hidden' && cs.webkitLineClamp === 'none' && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0 && e.textContent.trim()) out.push('clipped y: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30)); }
 return [...new Set(out)].slice(0, 8); })()`;

// .pick is the unseen button over a whole card: its words are for screen readers only.
// Cards still held in the fan lean and overlap by design (D24), also the small fan of other sets; the one picked up is held to the rule.
// The deck on Events leans too: a card back like those in the hand, hidden from AT. Its date is the first one in the button beside it ("Next week, See Dec 29 to Jan 4"); its weekday is the one every week shown there starts on.
// Effective rotation of every text element <= 3deg; no text covered by an unrelated element; drawn shapes hidden from AT.
const shapeProbe = `(() => { const out = [];
 const ang = (e) => { let a = 0; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.transform !== 'none') { const m = new DOMMatrix(cs.transform), f = m.a < 0 && !m.is2D ? -1 : 1; a += Math.atan2(f * m.b, f * m.a) * 180 / Math.PI; } if (cs.rotate !== 'none') a += parseFloat(cs.rotate); } return a; };
 const hasText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
 for (const e of document.querySelectorAll('body *')) { if (!hasText(e) || e.clientWidth === 1 || e.closest('.hand .card:not(.up),.hand .back,.deck,.small-fan,[inert],.pick,.shut .face,.off .face,.jump')) continue; const r = e.getClientRects()[0] ?? e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden],.vh,.hp,thead') || e.closest('details:not([open]) > :not(summary)')) continue;
  const a = ang(e); if (Math.abs(a) > 3) out.push('text rotated ' + a.toFixed(1) + 'deg: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24));
  const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 12); if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
  const clipped = (() => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { if (getComputedStyle(n).overflow !== 'visible') { const q = n.getBoundingClientRect(); if (cx < q.left || cx > q.right || cy < q.top || cy > q.bottom) return true; } } return false; })(); if (clipped) continue;
  const top = document.elementFromPoint(cx, cy); if (top && top !== e && !e.contains(top) && !top.contains(e) && getComputedStyle(top).opacity !== '0' && !top.matches('.jump, .stairs') && !(top.tagName === 'A' && top.closest('p,li,article,tr,.pocket')?.contains(e))) out.push('text covered by ' + top.tagName + '.' + top.className + ': ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24)); }
 for (const e of document.querySelectorAll('.cback,.sleeve,.slots,.clip,.tape,.misprint,.box-sil,.stub-no,[class*=mp-]')) if (!e.closest('[aria-hidden=true]')) out.push('drawn shape not aria-hidden: ' + e.tagName + '.' + e.className);
 return [...new Set(out)].slice(0, 10); })()`;

// Body text under 12.8px (.8rem); decorative aria-hidden text is exempt.
const smallProbe = `(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const cs = getComputedStyle(e);
 if (!e.getBoundingClientRect().width || cs.visibility === 'hidden' || e.closest('.vh,.hp,.pick,[hidden],[aria-hidden=true]')) continue;
 if (parseFloat(cs.fontSize) < 12.79) out.push(cs.fontSize + ' ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24)); } return [...new Set(out)].slice(0, 8); })()`;

// A word split across two lines (Range rects per word) in pocket titles and short labels (chips, buttons, summaries, nav).
const wordProbe = `(() => { const out = [], sel = '.pocket-title, .chip, .btn, button, summary, nav a, label, th, .sign *, .slab > *';
 for (const e of document.querySelectorAll(sel)) { if (!e.getBoundingClientRect().width || e.closest('[hidden],.vh,.hp,.pick,thead,details:not([open]) > :not(summary)')) continue;
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode()); ) { const re = /\\S+/g; for (let m; (m = re.exec(n.data)); ) { if (n.parentElement.closest('.vh') || n.parentElement.clientWidth === 1) break; const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
   const tops = new Set([...r.getClientRects()].filter((q) => q.width).map((q) => Math.round(q.top / 4))); if (tops.size > 1 && getComputedStyle(n.parentElement).visibility !== 'hidden') out.push(m[0] + ' in ' + e.tagName + '.' + e.className); } } }
 return [...new Set(out)].slice(0, 8); })()`;

// Text contrast on Home, header and footer too: text in the page is made transparent, the page is screenshotted, and every sample
// of the pixels behind each line of text (5x3 grid, worst one counts) must reach 4.5:1 (3:1 at 24px+). Unlike check-site's
// GROUND this does not skip text on boxes, so the set pictures and the coloured panels are measured.
const contrastProbe = `async (p) => { const f = [], im = await createImageBitmap(new Blob([Uint8Array.from(atob(p), (c) => c.charCodeAt())])),
 c = new OffscreenCanvas(im.width, im.height).getContext('2d'), k = im.width / innerWidth; c.drawImage(im, 0, 0);
 const Y = (a) => { const [r, g, b] = a.map((v) => ((v /= 255) <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
 let n = 0;
 for (const e of document.querySelectorAll('header *, main *, footer *')) { if (e.clientWidth === 1 || e.closest('details:not([open]) > :not(summary),.hand .card:not(.up),.hand .back,.pick,[inert],.shut .face,.off .face,.jump') || ![...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) || e.closest('[hidden],.vh,[aria-hidden=true]')) continue;
  const s = getComputedStyle(e), range = document.createRange(), lines = []; for (const x of e.childNodes) if (x.nodeType === 3 && x.textContent.trim()) { range.selectNodeContents(x); lines.push(...range.getClientRects()); }
  if (s.visibility === 'hidden' || !lines.length) continue; n++;
  const m = s.color.match(/[\\d.]+/g).map(Number), al = m[3] ?? 1; let worst = 99;
  const at = (v, lo, hi) => Math.max(lo, Math.min(hi, v)); // samples stay inside the line of text, top and bottom fifth left out
  for (const r of lines) for (const fy of [.2, .5, .8]) for (const fx of [.02, .25, .5, .75, .98]) { const px = c.getImageData(at((r.left + r.width * fx) * k, 0, im.width - 1), at((r.top + r.height * fy) * k, 0, im.height - 1), 1, 1).data;
   const t = Y([0, 1, 2].map((i) => m[i] * al + px[i] * (1 - al))), g = Y([px[0], px[1], px[2]]); worst = Math.min(worst, (Math.max(g, t) + .05) / (Math.min(g, t) + .05)); }
  if (worst < (parseFloat(s.fontSize) >= 24 ? 3 : 4.5)) f.push('contrast ' + worst.toFixed(2) + ' ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24)); }
 return { n, f: [...new Set(f)].slice(0, 8) }; }`;

// The page as drawn, scripts done: one h1 and it comes first, no heading level skipped, and every picture carries its size.
const drawnProbe = `(() => { const out = [], hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[inert],[aria-hidden=true]')), lv = hs.map((e) => +e.tagName[1]);
 if (lv[0] !== 1 || lv.filter((n) => n === 1).length !== 1) out.push('one h1, first: got ' + lv.join(' '));
 lv.forEach((n, i) => { if (i && n > lv[i - 1] + 1) out.push('h' + lv[i - 1] + ' to h' + n + ' at "' + hs[i].textContent.trim().slice(0, 30) + '"'); });
 for (const i of document.querySelectorAll('img')) if (!(i.getAttribute('width') > 0 && i.getAttribute('height') > 0)) out.push('picture without width and height: ' + (i.getAttribute('src') || i.outerHTML.slice(0, 80)));
 return out.slice(0, 8); })()`;

// The sun and moon button at rest, reading upwards, a stop every 40px: no price, time, count or date under any part of it. Running text (D42.5) is not counted: a fact is a few words with a number.
const sunProbe = `(async () => { const btn = document.querySelector('.theme'), out = [], FACT = /\\$\\d|\\d+ (here|seats?|left)\\b|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\w*\\s\\d|\\d(:\\d\\d)? ?[ap]m|^\\d+$|^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) \\d|^Closed$/, late = setTimeout; let n = 0, there = 0;
 self.setTimeout = (f, ms, ...a) => late(f, ms === 180 ? 0 : ms, ...a); const css = new CSSStyleSheet(); css.replaceSync('.theme.theme { transition: none; } html { scroll-behavior: auto !important; }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
 const texts = []; for (const w = document.createTreeWalker(document.querySelector('.page'), 4); w.nextNode(); ) { const t = w.currentNode.data.trim(); if (t && !w.currentNode.parentElement.closest('.vh, .pick, .jump') && (w.currentNode.parentElement.closest('.sale') || t.length <= 48 && FACT.test(t))) texts.push(w.currentNode); }
 const pause = () => new Promise((r) => requestAnimationFrame(() => late(() => late(r), 4)));
 scrollTo(0, 1e6); await pause(); for (let y = scrollY - 40; y > -40; y -= 40) { scrollTo(0, Math.max(0, y)); await pause(); n++; if (btn.classList.contains('away')) continue; there++; const b = btn.getBoundingClientRect();
  for (const t of texts) { const r = document.createRange(); r.selectNodeContents(t); for (const q of r.getClientRects()) { const l = Math.max(q.left, b.left), e = Math.min(q.right, b.right), o = Math.max(q.top, b.top), u = Math.min(q.bottom, b.bottom); if (e - l < 1 || u - o < 3) continue; // the outer 2px of a line hold no ink
   const top = document.elementsFromPoint((l + e) / 2, (o + u) / 2).find((x) => !btn.contains(x)); if (top?.contains(t) || t.parentElement.contains(top)) out.push('"' + t.data.trim() + '" at ' + Math.round(y)); } } }
 self.setTimeout = late; return { n, there, out: [...new Set(out)] }; })()`;

const b = await launch();
// The profile is shared, so every page states its theme first (dark is the site default).
const themed = async (t, th) => t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: th === 'light' ? "try{localStorage.setItem('theme','light')}catch{}" : "try{localStorage.removeItem('theme')}catch{}" });
try {
  // 1. zoom 200% (root font-size only, like browser text zoom); then shapes at 100% with a tall viewport so elementFromPoint sees all
  for (const w of [1280, 390, 320]) for (const p of PATHS) {
    const t = await b.page({ w, h: 800 });
    await t.go(base + p);
    if (w !== 320) { await settle(t); const d = await t.ev(drawnProbe); if (d.length) ok(false, `drawn page ${w} ${p}: ${d.join('; ')}`); }
    await t.ev(`document.documentElement.style.fontSize='200%'`); await settle(t);
    const r = await t.ev(zoomProbe); if (r.length) ok(false, `zoom 200% ${w} ${p}: ${r.join('; ')}`);
    if (w !== 320) {
      await t.ev(`document.querySelectorAll('details').forEach((d) => (d.open = true))`);
      const sm = await t.ev(smallProbe); if (sm.length) ok(false, `small text (<.8rem) ${w} ${p}: ${sm.join('; ')}`);
      await t.ev(`document.documentElement.style.fontSize=''`); await settle(t);
      const h = await t.ev(`document.documentElement.scrollHeight`);
      await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(h, 16000), deviceScaleFactor: 1, mobile: w < 600 }); await settle(t);
      const s = await t.ev(shapeProbe); if (s.length) ok(false, `shapes ${w} ${p}: ${s.join('; ')}`);
    }
    await t.close();
  }
  // 1d. contrast behind all text of Home, Events, Sell, Visit, Privacy and the not-found page but the cards still held in the fan (4.5:1, 3:1 at 24px+), 390 and 1280
  for (const p of ['/', '/events/', '/sell/', '/visit/', '/privacy/', '/nope']) for (const th of ['dark', 'light']) for (const w of [390, 1280]) {
    const t = await b.page({ w, h: 800, reduce: true }); await themed(t, th); await t.go(base + p); // reduced motion: nothing turns between the picture and the reading
    await until(t, `document.getElementById('check')?.hidden !== false`, 10000); // live data is in: it may add a line, which would move everything between the picture and the reading
    ok(await t.ev(`document.documentElement.dataset.theme`) === th, `contrast pass runs in the ${th} theme`);
    await t.ev(`document.querySelectorAll('img[src]').forEach((i) => (i.loading = 'eager')); document.querySelectorAll('header *, main *, footer *').forEach((e) => { e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('transition', 'none', 'important'); })`); await until(t, `[...document.querySelectorAll('img[src]')].every((i) => i.complete)`); await settle(t);
    const h = await t.ev(`document.documentElement.scrollHeight`);
    await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(h, 16000), deviceScaleFactor: 1, mobile: w < 600 }); await settle(t);
    await t.ev(`document.documentElement.scrollTop = 0; new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))`); // the transparent text must be painted
    const shot = await t.cdp('Page.captureScreenshot', { format: 'png' }); if (process.env.SCRIM_SHOT) (await import('node:fs')).writeFileSync(process.env.SCRIM_SHOT + w + '.png', Buffer.from(shot.data, 'base64'));
    // colours come from the live page, so restore them for reading getComputedStyle while the screenshot holds the pixels
    await t.ev(`document.querySelectorAll('header *, main *, footer *').forEach((e) => { e.style.removeProperty('color'); e.style.removeProperty('text-shadow'); })`);
    const r = await t.ev(`(${contrastProbe})("${shot.data}")`);
    ok(r.n >= 20, `text contrast ${th} @${w}: only ${r.n} text nodes found on ${p}`);
    for (const m of r.f) ok(false, `text contrast ${p} ${th} @${w}: ${m}`);
    await t.close();
  }
  // 1b. no word broken mid-word in pocket titles, slabs and short labels at 320, 390, 430 and the two-column 768 and 1024
  // (loop 60: the Home Sell slab stacked "Your cards" one letter per line at 768)
  for (const w of [320, 390, 430, 768, 1024]) for (const p of PATHS) {
    const t = await b.page({ w, h: 800 }); await t.go(base + p);
    const r = await t.ev(wordProbe); if (r.length) ok(false, `word broken mid-word ${w} ${p}: ${r.join('; ')}`);
    await t.close();
  }
  // 1c. Sell: the wear guide stands open beside the box from 60rem of page width and is one closed line below that, also with doubled text
  for (const [w, z, want] of [[1280, '', true], [390, '', false], [1280, '200%', false]]) {
    const t = await b.page({ w, h: 800 }); await t.go(base + '/sell/'); await t.ev(`document.documentElement.style.fontSize = '${z}'`); ok(await until(t, `document.querySelector('.guide').open === ${want}`), `sell guide ${want ? 'open' : 'closed'} @${w} ${z || '100%'}`); await t.close();
  }
  // 1g. theme toggle, both themes, every path at 390: reached by Tab (the last stop), named for the action and flipping with it, 48px round,
  // clear of the footer's last link at the bottom of the page, saves the choice across a reload, never a switch (no aria-pressed / role=switch)
  for (const th of ['dark', 'light']) for (const p of PATHS) {
    const t = await b.page({ w: 390, h: 844 }); await themed(t, th); await t.go(base + p); await t.ev(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`); await sleep(500); // it hides while it would sit on a control; at the end of the page it always shows
    const q = () => t.ev(`(() => { const e = document.querySelector('.theme'), r = e.getBoundingClientRect(), cs = getComputedStyle(e), icons = [...e.querySelectorAll('path')].filter((x) => new DOMMatrix(getComputedStyle(x).transform).a !== 0);
      return { theme: document.documentElement.dataset.theme, name: e.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), radius: cs.borderRadius, pos: cs.position, right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom), icons: icons.map((x) => x.getAttribute('class')), sw: e.hasAttribute('aria-pressed') || e.getAttribute('role') === 'switch', inForm: !!e.closest('form'), text: e.textContent.trim() }; })()`);
    let r = await q(); const want = th === 'dark' ? ['Switch to light theme', 'sun'] : ['Switch to dark theme', 'moon'];
    ok(r.theme === th && r.name === want[0] && r.icons.join() === want[1], `toggle ${th} ${p}: name/icon ${JSON.stringify(r)}`);
    ok(r.w === 48 && r.h === 48 && r.pos === 'fixed' && r.right >= 8 && r.bottom >= 8 && !r.sw && !r.inForm && r.text === '' && r.radius.startsWith('50%'), `toggle ${th} ${p}: 48px round, fixed bottom-right, not a switch ${JSON.stringify(r)}`);
    // Tab from the top until the toggle: it must be the last focusable thing (all others come first) and show a ring
    const last = await t.ev(`(() => { const all = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary')].filter((e) => e.getClientRects().length && !e.closest('[hidden],[inert]') && e.tabIndex >= 0); return all[all.length - 1].classList.contains('theme'); })()`);
    ok(last, `toggle ${th} ${p}: last stop in the Tab order`);
    await t.ev(`document.querySelector('.theme').focus()`);
    ok(await t.ev(`(() => { const s = getComputedStyle(document.querySelector('.theme')); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 3; })()`), `toggle ${th} ${p}: focus ring`);
    // at the very bottom the toggle must not sit on the footer's last link or any form button
    await t.ev(`scrollTo(0, document.documentElement.scrollHeight)`); await sleep(150);
    const hit = await t.ev(`(() => { const g = document.querySelector('.theme').getBoundingClientRect(), bad = [];
      for (const e of document.querySelectorAll('.foot-bar a, main button, main .btn, main input, main select, main textarea, main summary')) { const r = e.getBoundingClientRect(); if (r.width && r.height && !(r.right <= g.left || r.left >= g.right || r.bottom <= g.top || r.top >= g.bottom)) bad.push(e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 20)); }
      const lk = [...document.querySelectorAll('.foot-bar a')].pop(), lr = lk.getBoundingClientRect(); return { bad, gap: Math.round(g.top - lr.bottom), lastLinkBottom: Math.round(lr.bottom), toggleTop: Math.round(g.top) }; })()`);
    ok(!hit.bad.length, `toggle ${th} ${p}: overlaps ${hit.bad.join('; ')}`);
    await t.close();
  }
  // 1h. the choice is saved: click -> light, reload keeps light (no themed() script here); click again -> dark, reload keeps dark
  {
    const t = await b.page({ w: 390, h: 844 }); await themed(t, 'dark'); await t.go(base + '/'); await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: '0' }); // storage starts empty
    const th = () => t.ev(`document.documentElement.dataset.theme + '|' + document.querySelector('.theme').getAttribute('aria-label') + '|' + (localStorage.getItem('theme') || '-')`);
    ok(await th() === 'dark|Switch to light theme|-', 'theme: default dark with empty storage, nothing saved yet');
    await t.ev(`document.querySelector('.theme').click(); document.activeViewTransition?.updateCallbackDone`); ok(await th() === 'light|Switch to dark theme|light', 'theme: click saves light ' + await th());
    await t.close();
    const u = await b.page({ w: 390, h: 844 }); await u.go(base + '/'); const g = () => u.ev(`document.documentElement.dataset.theme + '|' + document.querySelector('.theme').getAttribute('aria-label')`);
    ok(await g() === 'light|Switch to dark theme', 'theme: light survives a reload (and a new tab, same storage) ' + await g());
    await u.ev(`document.querySelector('.theme').click(); document.activeViewTransition?.updateCallbackDone`); await u.go(base + '/'); ok(await g() === 'dark|Switch to light theme', 'theme: back to dark survives a reload ' + await g());
    // storage that throws: the page still renders dark and the button still works for this visit
    await u.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })" }); await u.go(base + '/');
    ok(await g() === 'dark|Switch to light theme', 'theme: blocked storage stays dark ' + await g());
    await u.ev(`document.querySelector('.theme').click(); document.activeViewTransition?.updateCallbackDone`); ok(await g() === 'light|Switch to dark theme', 'theme: blocked storage, click still flips for this visit');
    await u.close();
  }
  // 1i. at rest it is on no fact, at any place on the page
  for (const w of [320, 390, 768, 1024, 1440]) for (const p of ['/', '/events/', '/shop/', '/shop/singles/', '/shop/mtg-star-trek/']) {
    const t = await b.page({ w, h: w < 600 ? 844 : 900, reduce: true }); await themed(t, 'dark'); await t.go(base + p); await until(t, `!('wait' in document.documentElement.dataset) && !document.querySelector('.bones')`); await settle(t);
    const r = await t.ev(sunProbe); ok(r.n > 8 && !r.out.length, `sun on a fact ${w} ${p}: ${r.n} stops; ${r.out.join('; ')}`); await t.close();
  }
  { // also after a deal, when the dates under it are others
    const t = await b.page({ w: 412, h: 785, reduce: true }); await themed(t, 'dark'); await t.go(base + '/events/'); await until(t, `document.querySelector('#week.in')`, 9000);
    for (let i = 1; i < 4; i++) { await t.ev(`document.querySelector('.draw .mull').click()`); await sleep(500); ok(await t.ev(`(() => { const s = document.querySelector('.theme'), a = s.getBoundingClientRect(), d = document.querySelector('#week-h small').getBoundingClientRect(); return s.matches('.away') || a.left >= d.right || a.top >= d.bottom || a.bottom <= d.top; })()`), 'sun on the date of week ' + (i + 1)); }
    await t.close();
  }
  // 1j. and it is there on Home's first screen, also when the last card in the hand is a closed day: seen from a Wednesday, that is Tuesday.
  // Wednesday has four nights, so its paper is the tallest: the date stands clear above it, also at the height a browser leaves on a phone and a small laptop
  for (const [w, h] of [[320, 568], [390, 664], [390, 844], [1366, 625], [1440, 900]]) {
    const t = await b.page({ w, h, reduce: true }); await themed(t, 'dark'); await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{ const R = Date, by = ${(10 - new Date(zoned(TZ).date + 'T12:00Z').getUTCDay()) % 7 * 864e5}; Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + by])); } static now() { return R.now() + by; } }; }` });
    await t.go(base + '/'); const closed = await until(t, `document.querySelector('[data-now] .card:last-child').matches('.shut')`, 10000); await settle(t);
    const room = await t.ev(`(() => { const c = document.querySelector('[data-now] .card.up'), i = c.querySelector('.idx'), d = i.querySelector('h3'); return c.matches('.n4') ? c.querySelector('.txt').offsetTop - i.offsetTop - d.offsetTop - d.offsetHeight : 'not four nights'; })()`); ok(room > 9, `the date on a full day's card, ${w} x ${h}: ${room}px above the paper`);
    const r = await t.ev(sunProbe), there = await t.ev(`scrollY === 0 && !document.querySelector('.theme').matches('.away')`); ok(closed && there && !r.out.length, `sun on the first screen of Home, ${w} x ${h}, last card closed: ${closed}, there: ${there}; ${r.out.join('; ')}`); await t.close();
  }
  // 1k. nothing lies on words: covered.mjs, from a small phone to a very wide screen
  for (const m of await covered(b, base)) ok(false, 'covered: ' + m);
  // 2b. Events filter in the accessibility tree: days and nights of another game are gone from it, not just painted away, and a game with none says so.
  {
    const games = JSON.parse((await import('node:fs')).readFileSync('src/data/games.json', 'utf8')); let gone = 0, kept = 0;
    for (const g of games) {
      const t = await b.page({ w: 1280, h: 900 }); await t.go(base + '/events/?game=' + g.id); await until(t, `document.getElementById('check').hidden`, 10000);
      await t.cdp('Accessibility.enable'); const { nodes } = await t.cdp('Accessibility.getFullAXTree'), names = (role) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => (n.name?.value || '').replace(/\s+/g, ' ').replaceAll(' ,', ',').trim());
      const dom = await t.ev(`(() => { const s = (e) => e.textContent.replace(/\\s+/g, ' ').trim(), away = (e) => !!e.closest('[hidden]'); return { days: [...document.querySelectorAll('#week .day')].map((d) => ({ name: s(d.querySelector('h3')), away: away(d) })), nights: [...document.querySelectorAll('#week .cal')].map((c) => ({ name: s(c), away: away(c) })), none: !document.getElementById('no-night').hidden && s(document.querySelector('#no-night b')), rows: [...document.querySelectorAll('#week .row')].some((r) => !away(r)), pressed: s(document.querySelector('.suits [aria-pressed=true]')) }; })()`);
      const heads = names('heading'), buttons = names('button');
      for (const [what, list, tree] of [['day', dom.days, heads], ['night', dom.nights, buttons]]) for (const x of list) { x.away ? gone++ : kept++; ok(x.away === !tree.includes(x.name), `events filter ${g.id}: ${what} "${x.name}" ${x.away ? 'hidden but in' : 'shown but not in'} the AX tree`); }
      ok(dom.none ? /^No .+ in these seven days\.$/.test(dom.none) && buttons.includes('Show every night') && dom.nights.every((x) => x.away) : dom.rows, `events filter ${g.id}: nights, or a line that there are none ${JSON.stringify(dom.none)}`);
      await t.close();
    }
    ok(gone > 0 && kept > 0, `events filter: ${gone} hidden and ${kept} shown things compared`);
  }
  // 3. reduced motion emulated => no animations, no transitions, on every path (there is no site switch; the device setting is the switch)
  const motionProbe = `(() => { let tr = 0; for (const e of document.querySelectorAll('body *')) { const d = getComputedStyle(e).transitionDuration; if (d.split(',').some((x) => parseFloat(x) > 0)) tr++; }
    return { switchPresent: !!document.getElementById('motion'), anims: document.getAnimations().length, tr }; })()`;
  {
    const r = await b.page({ w: 1280, h: 800, reduce: true });
    for (const p of PATHS) { await r.go(base + p); const s = await r.ev(motionProbe); ok(!s.switchPresent && s.anims === 0 && s.tr === 0, `reduced motion ${p}: ${JSON.stringify(s)}`); }
    await r.close();
  }
  // 3b. Home's sets: real ARIA tabs with arrow keys. They turn by themselves with a named Pause, stop while focus is inside, and never turn under reduced motion.
  {
    const cur = `[...document.querySelectorAll('.slides > *')].findIndex((e) => e.classList.contains('on'))`, inView = `document.querySelector('.slides').scrollIntoView({ block: 'center', behavior: 'instant' })`;
    let t = await b.page({ w: 390, h: 844, reduce: true }); await t.go(base + '/'); await t.ev(inView);
    const n = await t.ev(`document.querySelectorAll('[role=tab]').length`), first = await t.ev(cur);
    ok(n > 1 && await t.ev(`document.querySelectorAll('[role=tablist]').length === 1 && document.querySelectorAll('.slides > [role=tabpanel]').length === ${n} && document.querySelectorAll('.slides > [inert]').length === ${n - 1}`), `sets: one tablist, a panel for each of ${n} tabs, the others inert`);
    await t.ev(`document.querySelector('[role=tab][aria-selected=true]').focus()`); await t.key('ArrowRight', 'ArrowRight', 39);
    ok(await t.ev(cur) === (first + 1) % n && await t.ev(`document.activeElement.getAttribute('aria-selected') === 'true' && document.querySelectorAll('[role=tab][tabindex="0"]').length === 1`), 'sets: ArrowRight selects the next tab (roving tabindex)');
    await t.key('End', 'End', 35); ok(await t.ev(cur) === n - 1, 'sets: End jumps to the last tab');
    await t.key('Home', 'Home', 36); ok(await t.ev(cur) === 0, 'sets: Home jumps to the first tab');
    await t.ev(`document.activeElement.blur()`); ok(await t.ev(`document.querySelector('.pause').hidden`), 'sets (reduced motion): no Pause, nothing turns');
    await sleep(9000); ok(await t.ev(cur) === 0, 'sets (reduced motion): no turn after 9s');
    await t.close();
    t = await b.page({ w: 390, h: 844 }); await t.go(base + '/'); await t.ev(inView);
    ok(await t.ev(`(() => { const p = document.querySelector('.pause'), r = p.getBoundingClientRect(); return p.textContent.trim() === 'Pause' && r.height >= 48 && r.width > 0; })()`), 'sets: a named Pause button is visible and 48px');
    let at = await t.ev(cur); ok(await until(t, `${cur} === ${(at + 1) % n}`, 9500), 'sets: turn by themselves after 8s');
    await t.ev(`document.querySelector('[role=tab][aria-selected=true]').focus({ preventScroll: true })`); at = await t.ev(cur); await sleep(9000);
    ok(await t.ev(cur) === at, 'sets: focus inside stops them');
    await t.close();
  }
  // 3b2. who chooses a set stops the turning, and Play starts it though the pointer is still on the button; on the slide the pointer stops it again. The stage keeps its height, and rays without a picture end behind the floor
  {
    const t = await b.page({ w: 1366, h: 768 }), on = `document.querySelector('[role=tab][aria-selected=true]').id`, says = `document.querySelector('.pause').textContent.trim()`; await t.go(base + '/'); await until(t, `document.querySelector('[role=tab]')`, 9000);
    const press = async (sel) => { const [x, y] = await t.ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await t.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); await sleep(100); };
    await t.ev(`document.querySelector('.stage').scrollIntoView({ behavior: 'instant' })`); await sleep(300);
    await press('#tab-0'); await sleep(900); ok(await t.ev(`(() => { const s = document.querySelector('.set.on'), r = s.querySelector('.window').getBoundingClientRect(); return document.elementsFromPoint(r.left + 4, r.top + r.height * .925).find((e) => e.closest('.floor, .window')).className === 'floor'; })()`), 'sets: the rays lie on the floor'); await press('#tab-1'); await t.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }); await t.ev('document.activeElement.blur()');
    ok(await t.ev(says) === 'Play', 'sets: after a choice the button says Play'); await sleep(9000); ok(await t.ev(on) === 'tab-1', 'sets: a chosen set stays');
    await press('.pause'); ok(await t.ev(says) === 'Pause' && await until(t, `${on} === 'tab-2'`, 9500), 'sets: Play turns them again');
    await press('.set.on .date'); await sleep(9000); ok(await t.ev(on) === 'tab-2' && await t.ev(says) === 'Pause', 'sets: the pointer on the slide stops them after Play');
    await t.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false }); await sleep(500); const high = []; for (let i = 0; i < 6; i++) { await t.ev(`document.querySelector('#tab-${i}').click()`); await sleep(700); high.push(await t.ev(`document.querySelector('.stage').offsetHeight`)); } ok(new Set(high).size === 1, 'sets: the stage changes its height: ' + high); await t.close();
  }
  // 3b3. in the publishers' pictures: no face behind our card or cut by the window, no lettering in sight, nothing drawn larger than its file (D53). Places are parts of the picture's width and height
  const FACES = { 'hololive-volume-vortex': [[.215, .25, .344, .433], [.426, .278, .559, .539], [.66, .25, .8, .465]], 'riftbound-legacy': [[.425, .389, .52, .535]] }, WORDS = { 'hololive-volume-vortex': [[.04, .607, .41, .97], [.455, .78, .95, .88]], 'pokemon-delta-reign': [[.07, .17, .4, .8]] };
  for (const [w, h] of [[360, 640], [390, 664], [820, 1100], [1024, 768], [1366, 625], [1440, 730], [1536, 730], [1707, 820], [1920, 950], [2560, 1290]]) {
    const t = await b.page({ w, h, reduce: true }); await t.go(base + '/'); await until(t, `document.querySelector('.set')`, 9000); await settle(t);
    const r = await t.ev(`(() => { const bad = [], box = (e) => e.getBoundingClientRect(), size = (s) => getComputedStyle(document.querySelector(s)).fontSize, FACES = ${JSON.stringify(FACES)}, WORDS = ${JSON.stringify(WORDS)};
      for (const s of document.querySelectorAll('.set:has(.window img)')) { const i = s.querySelector('.window img'), r = box(i), win = box(i.parentNode), W = +i.getAttribute('width'), H = +i.getAttribute('height'), k = Math.max(r.width / W, r.height / H), [px, py] = getComputedStyle(i).objectPosition.split(' ').map((x) => parseFloat(x) / 100), id = s.dataset.set;
        const at = ([a, b, c, d]) => ({ left: r.left + (r.width - W * k) * px + a * W * k, top: r.top + (r.height - H * k) * py + b * H * k, right: r.left + (r.width - W * k) * px + c * W * k, bottom: r.top + (r.height - H * k) * py + d * H * k }), meet = (p, q) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
        if (k > 1.05) bad.push(id + ' drawn ' + k.toFixed(2) + ' times its file'); (FACES[id] ?? []).map(at).forEach((f, n) => { if ([...s.querySelectorAll('.stand .face, .stand .pic')].some((c) => meet(f, box(c)))) bad.push(id + ': face ' + n + ' behind the card'); if (f.left < win.left || f.right > win.right || f.top < win.top || f.bottom > win.bottom) bad.push(id + ': face ' + n + ' cut'); }); (WORDS[id] ?? []).map(at).forEach((f, n) => { if (meet(f, win)) bad.push(id + ': word ' + n + ' in sight'); }); }
      if (size('#new-h') !== size('#week-h')) bad.push('New and next is ' + size('#new-h') + ', This week ' + size('#week-h')); for (const e of document.querySelectorAll('[role=tab]')) if (e.offsetHeight > 3 * parseFloat(getComputedStyle(document.documentElement).fontSize) || e.scrollWidth > e.clientWidth || box(e).right > innerWidth) bad.push('tab ' + e.textContent); return bad; })()`);
    ok(!r.length, `stage at ${w}: ${r.join('; ')}`); await t.close();
  }
  // 3c. the hand of cards by keyboard, and the mulligan
  {
    const t = await b.page({ w: 390, h: 844, reduce: true }); await t.go(base + '/');
    const st = () => t.ev(`({ up: [...document.querySelectorAll('[data-now] .card')].findIndex((c) => c.classList.contains('up')), pressed: document.querySelectorAll('[data-now] .pick[aria-pressed=true]').length, hand: document.querySelector('.hands-row [aria-pressed=true]').textContent, focus: !!document.activeElement.closest('.up') })`);
    ok((await st()).up === 0, 'hand: the first card is up');
    await t.ev(`document.querySelector('[data-now] .up .pick').focus({ preventScroll: true })`); await t.key('ArrowRight', 'ArrowRight', 39);
    let r = await st(); ok(r.up === 1 && r.pressed === 1 && r.focus, 'hand: ArrowRight picks the next card and moves focus ' + JSON.stringify(r));
    await t.ev(`document.querySelector('.mull').click()`); await sleep(100); r = await st(); ok(r.hand === 'New and next' && r.up === 0, 'hand: Mulligan deals New and next ' + JSON.stringify(r));
    await t.close();
  }
  // 3d. the hand with a real pointer, which el.click() cannot stand in for: the card you hold up tips under it and its links still take the press; sliding along the fan lifts the card whose date you point at
  {
    const t = await b.page({ w: 1440, h: 900 }), to = async ([x, y]) => { for (const d of [9, 4, 0]) { await t.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - d, y }); await sleep(20); } await sleep(350); };
    await t.go(base + '/'); await until(t, `document.querySelector('#week.in')`, 9000); await sleep(1500);
    const dates = await t.ev(`[...document.querySelectorAll('[data-now] .card:not(.up)')].map((c) => { const r = c.querySelector(c.matches('.shut') ? '.tag b' : 'h3').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })`), seen = [];
    for (const at of dates) { await to(at); seen.push(await t.ev(`[...document.querySelectorAll('[data-now] .card:not(.up)')].findIndex((c) => c.matches(':hover'))`)); }
    ok(dates.length === 6 && seen.every((x, i) => x === i), 'pointer: along the fan, each card in its turn: ' + seen);
    // the words above the hand: the line goes along with the press, the cards stand within a second, and a press during a deal ends it with the last choice
    const words = await t.ev(`[...document.querySelectorAll('.hands-row button')].map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })`), press = async ([x, y]) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await t.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); };
    const lies = `(() => { const box = document.querySelector('[data-now]'); return [[...document.querySelectorAll('.hands-row button')].findIndex((b) => b.matches('[aria-pressed=true]')), [...document.querySelectorAll('.hand-wrap')].indexOf(box), ...[...box.querySelectorAll('.turn')].map((c) => { const r = c.getBoundingClientRect(); return Math.round(r.left) + ' ' + Math.round(r.top); })]; })()`;
    const line = async (i, during) => { await press(words[i]); const [on] = await t.ev(lies); ok(on === i, `the line is under word ${i} at once, not ${on}`); if (during) { await sleep(300); return; } await sleep(1000); const a = await t.ev(lies); await sleep(400); ok(a[1] === i && a.join() === (await t.ev(lies)).join(), `word ${i}: its hand stands still after a second ${a}`); };
    await line(2); await line(0, true); await line(1); const n = await t.ev(`document.querySelectorAll('[data-now] .up a').length`); ok(n === 2, 'pointer: two links on the first set, ' + n);
    for (let i = 0; i < n; i++) for (const f of [.1, .5, .9]) { const at = `(() => { const a = document.querySelectorAll('[data-now] .up a')[${i}], r = a.getClientRects()[0]; return [r.left + r.width * ${f}, r.top + r.height / 2]; })()`; await to(await t.ev(at)); const [x, y] = await t.ev(at); ok(await t.ev(`document.elementFromPoint(${x}, ${y})?.closest('a') === document.querySelectorAll('[data-now] .up a')[${i}]`), `pointer: link ${i + 1} on the card in your hand takes a press at ${f}`); }
    await t.close();
  }
  // 3e. Home's first screen on large windows: two lines of slogan, Mulligan whole, the button by its words and never between two lines of them, and the newest set where nothing else is, one press from its page and unmoved inside when its link takes the focus. In a low window only the set: it must not grow down onto the fan
  for (const [w, h] of [[1366, 625], [1440, 730], [1536, 730], [1707, 820], [1920, 950], [2560, 1290], [1440, 625], [1707, 650], [1920, 600], [2560, 600]]) for (const say of ['Commander Open Play today at 2pm.', 'Avalon Hill Tabletop Open Play tonight at 5.', 'Commander Open Play is on now.', 'Open until 10pm.']) {
    const t = await b.page({ w, h, reduce: true }); await t.go(base + '/'); await until(t, `document.querySelector('#week.in')`, 9000);
    const s = await t.ev(`(() => {
      document.querySelector('.say-now').textContent = ${JSON.stringify(say)}; document.querySelector('.say-more span').textContent = 'Just come in.'; if (${say.endsWith('now.')}) { document.querySelector('.say-more span').textContent += ' Avalon Hill Tabletop Open Play tonight at 5.'; document.querySelector('.teach').textContent = 'Say so at the counter. Everybody started somewhere.'; } if (${say.startsWith('Open')}) document.querySelector('.say-more span').textContent = 'Commander Open Play started at 2pm, Avalon Hill Tabletop Open Play at 5pm, Pauper Night at 7pm, Standard Showdown at 7pm.'; const go = document.querySelector('.go-seat'); go.hidden = false; go.className = 'btn go-seat map'; go.textContent = 'Get directions';
      const box = (q) => document.querySelector(q).getBoundingClientRect(), words = (q) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(q)); return [...r.getClientRects()].filter((x) => x.width); };
      const slogan = words('.say h1'), more = words('.say-more span'), text = more.at(-1), b = box('.go-seat'), set = document.querySelector('.newest .card'), c = set.getBoundingClientRect(), link = set.querySelector('a');
      const hits = (r) => r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top, others = [...['.say h1', '.say-now', '.say-more', '.first', '.hands-row'].flatMap(words), b, box('.mull'), ...[...document.querySelectorAll('[data-now] .card')].map((x) => x.querySelector(x.matches('.up') ? '.face' : '.turn').getBoundingClientRect())];
      return { lines: new Set(slogan.map((r) => Math.round(r.top))).size, free: innerHeight - box('.mull').bottom, apart: Math.max(...more.map((r, i) => r.top - (more[i - 1] ?? r).bottom)), gap: Math.max(b.left - text.right, b.top - text.bottom), set: c.width ? { over: others.filter(hits).length, in: c.bottom < innerHeight, box: !!set.querySelector('.pic')?.naturalWidth, says: set.querySelector('.txt').innerText, press: document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)?.closest('a') === link && /^\\/shop\\/[\\w-]+\\/$/.test(link.pathname), up: (link.focus(), set.querySelector('.face').scrollTop) } : null };
    })()`);
    ok(s.apart < 8 && (w > 1400 && h < 700 || s.lines === 2 && s.free >= 16 && s.gap <= 48) && (w < 1440 ? !s.set : s.set && !s.set.over && s.set.in && s.set.box && s.set.press && s.set.up === 0 && /^Out now/.test(s.set.says)), `first screen ${w} x ${h}, ${say}: ${JSON.stringify(s)}`); await t.close();
  }
  // 3f. the lesson's link is one box with 48px for a thumb; on Events the last of twelve kinds of night keeps off the slab, and a card that comes up keeps off the way back above it
  for (const [p, w, h] of [['/', 390, 664], ['/', 1536, 730], ['/visit/', 390, 664], ['/events/', 390, 664], ['/events/', 1230, 730], ['/events/', 2560, 1290]]) {
    const t = await b.page({ w, h, reduce: w < 2000 }), point = (x, y, type = 'mouseMoved') => t.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); await t.go(base + p); await until(t, `document.querySelector('.teach a')`, 9000); await settle(t);
    const s = await t.ev(`(() => { const a = document.querySelector('.teach a'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = a.getBoundingClientRect(); let high = 0; for (let y = r.top - 40; y < r.bottom + 40; y++) high += document.elementFromPoint(r.left + r.width / 2, y) === a; return { boxes: a.getClientRects().length, high }; })()`);
    ok(s.boxes === 1 && s.high >= 47, `the lesson's link on ${p} at ${w}: ${JSON.stringify(s)}`);
    if (p === '/events/' && w > 1200) {
      const gap = await t.ev(`(() => { const s = document.querySelector('.suits'), words = ['Every night', 'Commander', 'Draft', 'Standard', 'Premodern', 'Pauper', 'Magic', 'Pokemon', 'One Piece', 'Riftbound', 'Hololive', 'Legacy']; while (s.children.length < 12) s.append(s.children[1].cloneNode(true)); words.forEach((x, i) => { s.children[i].querySelector('span').textContent = x; }); return document.querySelector('.draw .mull').getBoundingClientRect().left - Math.max(...[...s.children].map((e) => e.querySelector('span').getBoundingClientRect().right)); })()`); ok(gap >= 12, `twelve kinds of night at ${w}: ${gap}px to the slab`);
      const [x, y] = await t.ev(`(() => { scrollTo({ top: 0, behavior: 'instant' }); const r = document.querySelector('.draw .mull').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await point(x, y, type); await until(t, `!document.querySelector('#this-week').hidden`); await sleep(2000);
      for (let i = 1; i < 7; i++) { await point(...await t.ev(`(() => { const r = document.querySelectorAll('.deal .card')[${i}].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .3]; })()`)); await sleep(500); const air = await t.ev(`(() => { const q = document.createRange(); q.selectNodeContents(document.querySelector('#this-week')); const l = q.getBoundingClientRect(), c = document.querySelectorAll('.deal .card')[${i}].querySelector('.turn').getBoundingClientRect(); return c.left < l.right && c.right > l.left ? c.top - l.bottom : 99; })()`); ok(air >= 8, `the way back at ${w}: card ${i} comes up to ${air}px`); }
    }
    await t.close();
  }
  // 3g. the foot: every link for a thumb, the links out with equal gaps, the same open line as the header. On Shop the words under the search are whole in the first view, and each brings its shelf's name into sight
  for (const [w, h] of [[360, 640], [390, 664], [1440, 730], [1920, 950]]) {
    const t = await b.page({ w, h, reduce: true }); await t.go(base + '/shop/'); await until(t, `!('wait' in document.documentElement.dataset) && !document.querySelector('.bones')`); await settle(t);
    const s = await t.ev(`(() => { const box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, out = [...document.querySelectorAll('.foot-bar nav:last-of-type a')].map(box), gaps = out.slice(1).map((r, i) => (Math.abs(r.top - out[i].top) < 5 ? Math.round(r.left - out[i].right) : 0)).filter(Boolean), says = [...document.querySelectorAll('.open-now')].map((e) => e.textContent);
      return { small: [...document.querySelectorAll('.foot-bar a')].filter((a) => a.offsetHeight < 44 || a.offsetWidth < 44).map((a) => a.textContent), gaps: Math.max(...gaps) - Math.min(...gaps), says: says.length === 2 && says[0] === says[1], low: Math.max(...[...document.querySelectorAll('.picks a')].map((a) => box(a).bottom)) }; })()`);
    ok(!s.small.length && s.gaps <= 1 && s.says && s.low < h, `foot and shelf words at ${w}: ${JSON.stringify(s)}`);
    for (let i = 0; i < 6; i++) {
      await t.ev(`scrollTo(0, 0)`); const [x, y] = await t.ev(`(() => { const r = document.querySelectorAll('.picks a')[${i}].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await t.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); await settle(t);
      ok(await t.ev(`(() => { const a = document.querySelectorAll('.picks a')[${i}], r = document.querySelector(a.hash + ' h2').getBoundingClientRect(); return location.hash === a.hash && r.top >= 0 && r.bottom <= innerHeight; })()`), `shelf word ${i + 1} at ${w}: its shelf's name is in view`);
    }
    await t.close();
  }
  // 3h. a set with a long name in a low window: its button is whole in the first view
  for (const [id, w, h] of [['one-piece-st37-38', 1366, 625], ['mtg-nauctis', 1280, 620]]) {
    const t = await b.page({ w, h, reduce: true }); await t.go(base + `/shop/${id}/`); await settle(t); const free = await t.ev(`innerHeight - document.querySelector('.act .btn').getBoundingClientRect().bottom`); ok(free >= 0, `${id} at ${w} x ${h}: ${free}px under its button`); await t.close();
  }
  // 4. forms: an empty submit marks every needed field, says why and focuses the first; a good one is sent for real, and the "sent" panel takes the focus and the form's place
  const FORMS = [['/events/', 'signup'], ['/shop/', 'request'], ['/sell/', 'buylist'], ['/visit/', 'contact']];
  for (const [p, id] of FORMS) {
    const t = await b.page({ w: 390, h: 844 }); await t.go(base + p); await until(t, `document.getElementById('check')?.hidden !== false`, 10000);
    await t.ev(`window.__errs = []; addEventListener('error', (e) => __errs.push(e.message)); document.querySelector('#${id} [type=submit]').click()`); await until(t, `!!document.activeElement.closest('.field.bad')`);
    let s = await t.ev(`(() => { const bad = [...document.querySelectorAll('#${id} .field.bad')], a = document.activeElement; return { errs: __errs, bad: bad.length, first: a.closest('.field') === bad[0], said: bad.every((x) => x.querySelector('small').textContent.trim() && x.querySelector('[aria-invalid=true]')), read: document.getElementById(a.getAttribute('aria-describedby'))?.textContent, url: location.pathname + location.search }; })()`);
    ok(!s.errs.length && s.bad >= 3 && s.first && s.said && s.read && s.url === p, `form ${p}: empty submit marks the fields and focuses the first ${JSON.stringify(s)}`);
    await t.ev(`(() => { const f = document.getElementById('${id}'), set = (n, v) => { let e = f.elements[n]; if (e instanceof RadioNodeList) { e = [...e].find((r) => r.value === v); e?.click(); } else if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } };
      set('name', 'A11y'); set('email', 'a11y${Math.random().toString(36).slice(2, 9)}@example.com'); set('cards', 'Sol Ring'); set('message', 'Hello <b>&'); set('payout', 'cash'); set('game', 'magic'); if (f.elements.event_id) set('event_id', [...f.elements.event_id.options].at(-1).value); })()`);
    // a send that fails says so, and the words go with the next change (D36)
    await t.ev(`window.__fetch = fetch; window.fetch = async () => { throw 0; }; document.querySelector('#${id} [type=submit]').click()`); await until(t, `!document.querySelector('#${id} .said').hidden`);
    s = await t.ev(`(() => { const f = document.getElementById('${id}'), said = f.querySelector('.said'), shown = !said.hidden; f.elements.name.dispatchEvent(new Event('input', { bubbles: true })); window.fetch = window.__fetch; return { shown, gone: said.hidden, kept: f.elements.name.value }; })()`);
    ok(s.shown && s.gone && s.kept === 'A11y', `form ${p}: a refusal is shown, keeps the text and goes with the next change ${JSON.stringify(s)}`);
    await t.ev(`document.querySelector('#${id} [type=submit]').click()`); await until(t, `document.activeElement.id === '${id}-sent'`, 6000);
    s = await t.ev(`({ errs: __errs, focus: document.activeElement.id, form: document.getElementById('${id}').hidden, words: document.getElementById('${id}-sent').innerText.length, way: document.querySelector('#${id}-sent .lines a')?.target, url: location.pathname + location.search })`);
    ok(!s.errs.length && s.focus === id + '-sent' && s.form && s.words > 20 && s.way === '_blank' && s.url === p, `form ${p}: sent, the panel has the focus ${JSON.stringify(s)}`);
    await t.ev(`document.documentElement.style.fontSize='200%'`); ok(await t.ev(`[...document.querySelector('#${id}-sent .lines a').getClientRects()].filter((r) => r.width).length === 1`), `form ${p}: "Instagram" stays whole at 200% text`); await t.ev(`document.documentElement.style.fontSize=''`);
    // on a shared phone the next person who goes Back finds an empty form (Chrome keeps the page here; forms.js also empties it on leaving, for a browser that does not); a form not sent keeps its text
    const back = async () => { await t.go(base + '/privacy/'); await t.ev('history.back()').catch(() => {}); await until(t, `location.pathname === '${p}' && document.readyState === 'complete' && !document.documentElement.dataset.wait`, 8000); await sleep(300); return t.ev(`(() => { const f = document.getElementById('${id}'), panel = document.getElementById('${id}-sent'); return { kept: !!window.__kept, form: !f.hidden, panel: !panel.hidden, left: [f.elements.name.value, f.elements.email.value, (f.elements.message ?? f.elements.cards ?? f.elements.players_note).value, panel.querySelector('.lines').textContent].join(''), focus: document.activeElement.tagName }; })()`); };
    const fill = `(() => { const e = document.querySelector('#${id} [name=name]'); e.value = 'Halfway'; e.dispatchEvent(new Event('input', { bubbles: true })); })()`;
    await t.ev('window.__kept = 1'); s = await back();
    ok(s.kept && s.form && !s.panel && !s.left && s.focus === 'BODY', `form ${p}: Back after sending, page kept ${JSON.stringify(s)}`);
    await t.ev(fill); s = await back(); ok(s.left === 'Halfway', `form ${p}: Back keeps what was not sent ${JSON.stringify(s)}`);
    await t.close();
  }
  // 5. scripts OFF: no control of any form, no link that needs a script, and the line that says who to ask is in its place, at 100% and 200% text
  const noJs = async (w) => { const t = await b.page({ w, h: 844 }); await t.cdp('Emulation.setScriptExecutionDisabled', { value: true }); return t; };
  for (const w of [390, 1280]) for (const p of PATHS) {
    const t = await noJs(w); await t.go(base + p);
    for (const z of ['', '200%']) {
      if (z) { await t.ev(`document.documentElement.style.fontSize='${z}'`); await settle(t); }
      const s = await t.ev(`(() => { const on = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0; return { left: [...document.querySelectorAll('button, input, select, textarea, .needs-js')].filter(on).map((e) => e.outerHTML.slice(0, 60)), forms: document.querySelectorAll('form[method=post]').length, ask: [...document.querySelectorAll('form[method=post] .no-js')].filter((e) => on(e) && e.querySelector('a')).length }; })()`);
      ok(!s.left.length && s.forms === s.ask, `scripts off ${p} @${w} ${z || '100%'}: ${JSON.stringify(s)}`);
      const r = await t.ev(zoomProbe); ok(!r.length, `scripts off ${p} @${w} ${z || '100%'}: ${r.join('; ')}`);
    }
    await t.close();
  }
  // 6. asking for a set (/shop/?hold=<id>#hold-<id>): the box is filled, the heading has the focus and stays in view; an id we do not know fills nothing, says so and puts the cursor in the box
  {
    const seen = `(() => { const a = document.activeElement, r = a.getBoundingClientRect(), n = document.getElementById('not-that'); return { id: a.id, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, val: document.getElementById('f-cards').value, said: !n.hidden && n.getBoundingClientRect().bottom > 0 && n.getBoundingClientRect().top < innerHeight }; })()`;
    for (const [w, z] of [[390, ''], [390, '200%'], [1280, ''], [1280, '200%']]) for (const [id, at] of [['mtg-star-trek', 'want-h'], ['riftbound-legacy', 'want-h'], ['gone-set', 'f-cards'], ['%3Cimg%20src%3Dx%3E', 'f-cards']]) {
      const t = await b.page({ w, h: 844 }); if (z) await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `document.documentElement.style.fontSize = '${z}'` });
      await t.go(base + '/shop/?hold=' + id + '#hold-' + id); await until(t, `document.activeElement.id === '${at}'`); await until(t, `document.getElementById('now').ariaBusy !== 'true'`); await settle(t);
      const r = await t.ev(seen), known = at === 'want-h';
      ok(r.id === at && (known ? /^Hold one: \S/.test(r.val) && !r.said : r.val === '' && r.said) && r.bottom > 0 && r.top < r.vh && (!known || r.top >= 0 && r.bottom <= r.vh), `hold ${id} @${w} ${z || '100%'}: ${JSON.stringify(r)}`);
      await t.close();
    }
  }
  // 6c. a set with more than one product: the question which one, "not sure" chosen, and an answer that changes only our own line
  {
    const t = await b.page({ w: 390, h: 844 }), S = `(() => { const q = document.getElementById('f-which'), on = q.getClientRects().length > 0; return { n: on ? q.options.length - 1 : 0, now: on ? q.selectedOptions[0].textContent : '', lines: document.getElementById('f-cards').value.split('\\n') }; })()`;
    const pick = (i) => t.ev(`(async () => { const q = document.getElementById('f-which'); q.selectedIndex = ${i}; q.dispatchEvent(new Event('change', { bubbles: true })); await document.activeViewTransition?.updateCallbackDone; return q.selectedOptions[0].textContent.replaceAll('‑', '-'); })()`), open = async (u) => { await t.go(base + u); await until(t, `!('wait' in document.documentElement.dataset)`); return t.ev(S); }, is = (what, s, n, ...lines) => ok(s.n === n && s.lines.join('|') === lines.join('|') && (!n || s.now), `which one, ${what}: ${JSON.stringify(s)}`);
    is('two decks', await open('/shop/?hold=one-piece-st37-38'), 2, 'Hold one: One Piece, Starter Decks ST-37 and ST-38, not sure which one');
    is('one product', await open('/shop/?hold=hololive-volume-vortex'), 0, 'Hold one: Hololive, Volume Vortex');
    const TREK = 'Hold one: Magic, Star Trek, not sure which one'; let s = await open('/shop/?hold=mtg-star-trek'); is('ten products', s, 10, TREK); ok(s.now === 'Not sure yet', 'which one: not sure is chosen');
    const one = await pick(2); is('chosen', await t.ev(S), 10, 'Hold one: ' + one); await pick(0); is('not sure again', await t.ev(S), 10, TREK);
    await t.ev(`document.getElementById('f-cards').value = '2x Sol Ring\\nmy own words'`); const two = await pick(3); is('our line is gone', await t.ev(S), 10, '2x Sol Ring', 'my own words', 'Hold one: ' + two);
    await t.ev(`document.querySelector('[data-set="one-piece-st37-38"] a[href*="?hold="]').click(); document.activeViewTransition?.updateCallbackDone`); const deck = await pick(1); is('a second set', await t.ev(S), 2, '2x Sol Ring', 'my own words', 'Hold one: ' + two, 'Hold one: ' + deck);
    await t.go(base + '/shop/mtg-star-trek/'); const box = await t.ev(`(() => { const a = document.querySelector('a[href*="box="]'); return a.pathname + a.search; })()`); s = await open(box); ok(!s.n && s.lines.length === 1 && /^Hold one: Star Trek /.test(s.lines[0]), 'which one, chosen on the page of the set: ' + JSON.stringify(s)); await t.close();
  }
  // 6b. pictures: the file the browser picked is at most twice what is drawn (a picture that fills a frame is drawn wider than the frame). Where the smallest file we have is still too large it is a note: that needs a new file, not a new page.
  const tooBig = new Set();
  for (const w of [390, 768, 1280]) for (const p of PATHS) {
    const t = await b.page({ w, h: 844 }); await t.go(base + p); await until(t, `!document.documentElement.dataset.wait`); await t.ev(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } })()`); await settle(t);
    const r = await t.ev(`[...document.querySelectorAll('img[srcset]')].filter((i) => i.currentSrc && i.checkVisibility() && i.offsetWidth).map((i) => { const cs = getComputedStyle(i), k = i.width && +i.getAttribute('width') / +i.getAttribute('height'), fit = cs.objectFit, W = i.offsetWidth, H = i.offsetHeight, slot = fit === 'cover' ? Math.max(W, H * k) : fit === 'contain' ? Math.min(W, H * k) : W, path = new URL(i.currentSrc).pathname, file = parseInt(i.srcset.split(/,\\s*/).find((c) => c.trim().startsWith(path)).trim().split(/\\s+/)[1]); return { path, file, slot: Math.round(slot), least: file === Math.min(...i.srcset.split(/,\\s*/).map((c) => parseInt(c.trim().split(/\\s+/)[1]))) }; }).filter((x) => x.file > 2 * x.slot).map((x) => [x.path + ' for ' + x.slot + 'px', x.least])`);
    for (const [m, least] of r) if (least) tooBig.add(m); const bad = r.filter((x) => !x[1]).map((x) => x[0]);
    ok(!bad.length, `pictures ${p} @${w}: more than twice their slot: ${[...new Set(bad)].join(', ')}`); await t.close();
  }
  if (tooBig.size) console.log('NOTE, the smallest file is more than twice its slot: ' + [...tooBig].join(', '));
  // 7. when every set is old (client date 2028-08-01) Home's sets and their heading are gone
  for (const w of [390, 1280]) {
    const t = await b.page({ w, h: 844 });
    await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{ const R = Date; const T = R.parse('2028-08-01T16:00:00Z'); Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; }` });
    await t.go(base + '/');
    const r = await t.ev(`({ sec: ['new', 'later'].map((id) => !document.getElementById(id).getClientRects().length), h2: [...document.querySelectorAll('h2')].filter((e) => /^(New and next|New sets|More sets)$/.test(e.textContent.trim()) && e.getClientRects().length).length })`);
    ok(r.h2 === 0 && r.sec.every(Boolean), `stale releases @${w}: no heading left behind ${JSON.stringify(r)}`);
    await t.close();
  }
} finally { await b.quit(); server?.kill(); }
console.log(fails.length ? `a11y: ${fails.length} failure(s)` : 'a11y: all checks passed');
process.exit(fails.length ? 1 : 0);
