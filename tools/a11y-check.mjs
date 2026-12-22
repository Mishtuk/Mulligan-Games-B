// npm run a11y [baseUrl]: accessibility and motion checks in real Chrome (CDP). Needs `npm run build` first.
// Without a URL it serves dist/ itself on port 4399. Checks: 200% text zoom on all paths at 1280/390/320 (no sideways
// scroll, no clipped text), tilted text stays within 3deg and nothing sits on top of text, drawn shapes are aria-hidden,
// body text >= .8rem, headings in order and pictures with a size on the page as drawn, Home's sets and hands of cards, reduced motion emulated => 0 animations and no transitions, forms: empty submit -> focused error summary, ?sent= -> success panel, and with scripts OFF every form posted for real (good and bad email) plus every :target result panel (success, waitlist, error) visible and in view at 100% and 200% text.
import { spawn } from 'node:child_process';
import { launch, sleep } from './cdp.mjs';

const ALL = ['/', '/events/', '/shop/', '/sell/', '/visit/', '/privacy/', '/nope', ...['mtg-star-trek','pokemon-delta-reign','riftbound-legacy','hololive-volume-vortex','one-piece-st37-38'].map((id) => `/shop/${id}/`)];
let base = process.argv[2], server = null;
if (!base) {
  const port = process.env.PORT || 4399; base = `http://localhost:${port}`;
  server = spawn(process.execPath, ['tools/serve.mjs'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  for (let i = 0; i < 30; i++) { try { if ((await fetch(base + '/')).ok) break; } catch {} await sleep(200); }
}
// Pages not built yet are named and left out; everything about them starts by itself once they are there.
const PATHS = []; for (const p of ALL) { const r = await fetch(base + p), t = await r.text(); if (/<html/i.test(t) && (r.ok || p === '/nope')) PATHS.push(p); }
const built = (p) => PATHS.includes(p), gone = ALL.filter((p) => !built(p));
if (!built('/')) { console.error('a11y: no Home at ' + base); server?.kill(); process.exit(2); }
if (gone.length) console.log('SKIP, not built yet: ' + gone.join(' '));
const fails = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('FAIL', m); } };

// Bounded waits for the real condition (never a fixed sleep that measures layout or focus): until() polls an expression, settle()
// waits for fonts loaded and page height and scroll position unchanged for 3 reads in a row (max 3s).
const until = async (t, expr, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; ) { if (await t.ev(expr).catch(() => false)) return true; await sleep(50); } return false; };
const settle = async (t, ms = 3000) => { let last = '', same = 0; for (const end = Date.now() + ms; Date.now() < end && same < 3; ) { const v = await t.ev(`document.fonts.status + '|' + document.documentElement.scrollHeight + '|' + scrollY`).catch(() => ''); same = v === last ? same + 1 : 0; last = v; await sleep(40); } };

// Not counted: the cards still held in the fan (their paper is pushed below the edge on purpose) and names cut after two lines with "..." (the list under the cards has them whole).
// Sideways scroll, anything past the right edge outside a scroller, clipped text.
const zoomProbe = `(() => { const out = [], de = document.documentElement;
 if (de.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + de.scrollWidth + ' > ' + innerWidth);
 for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e), r = e.getBoundingClientRect();
  if (!r.width || cs.visibility === 'hidden' || e.closest('[hidden],.vh,.hp,thead,.hand .card:not(.up),[inert]')) continue;
  if (r.right > innerWidth + 1) { let p = e.parentElement, scr = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || (o === 'clip' && p.closest('[aria-hidden=true],section') && !e.textContent.trim())) { scr = true; break; } p = p.parentElement; } if (!scr) out.push('past right edge: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30)); }
  if (!e.children.length && cs.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && cs.textOverflow !== 'ellipsis') out.push('clipped x: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30));
  if (cs.overflowY === 'hidden' && cs.webkitLineClamp === 'none' && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0 && e.textContent.trim()) out.push('clipped y: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 30)); }
 return [...new Set(out)].slice(0, 8); })()`;

// .pick is the unseen button over a whole card: its words are for screen readers only.
// Cards still held in the fan lean and overlap by design (D24); the one picked up is held to the rule.
// Effective rotation of every text element <= 3deg; no text covered by an unrelated element; drawn shapes hidden from AT.
const shapeProbe = `(() => { const out = [];
 const ang = (e) => { let a = 0; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.transform !== 'none') { const m = new DOMMatrix(cs.transform), f = m.a < 0 && !m.is2D ? -1 : 1; a += Math.atan2(f * m.b, f * m.a) * 180 / Math.PI; } if (cs.rotate !== 'none') a += parseFloat(cs.rotate); } return a; };
 const hasText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
 for (const e of document.querySelectorAll('body *')) { if (!hasText(e) || e.closest('.hand .card:not(.up),.hand .back,[inert],.pick')) continue; const r = e.getClientRects()[0] ?? e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden],.vh,.hp,thead') || e.closest('details:not([open]) > :not(summary)')) continue;
  const a = ang(e); if (Math.abs(a) > 3) out.push('text rotated ' + a.toFixed(1) + 'deg: ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24));
  const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 12); if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
  const clipped = (() => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { if (getComputedStyle(n).overflow !== 'visible') { const q = n.getBoundingClientRect(); if (cx < q.left || cx > q.right || cy < q.top || cy > q.bottom) return true; } } return false; })(); if (clipped) continue;
  const top = document.elementFromPoint(cx, cy); if (top && top !== e && !e.contains(top) && !top.contains(e) && !(top.tagName === 'A' && top.closest('li,article,tr,.pocket')?.contains(e))) out.push('text covered by ' + top.tagName + '.' + top.className + ': ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24)); }
 for (const e of document.querySelectorAll('.cback,.sleeve,.slots,.clip,.tape,.misprint,.box-sil,.stub-no,[class*=mp-]')) if (!e.closest('[aria-hidden=true]')) out.push('drawn shape not aria-hidden: ' + e.tagName + '.' + e.className);
 return [...new Set(out)].slice(0, 10); })()`;

// Body text under 12.8px (.8rem); decorative aria-hidden text is exempt.
const smallProbe = `(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const cs = getComputedStyle(e);
 if (!e.getBoundingClientRect().width || cs.visibility === 'hidden' || e.closest('.vh,.hp,.pick,[hidden],[aria-hidden=true]')) continue;
 if (parseFloat(cs.fontSize) < 12.79) out.push(cs.fontSize + ' ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 24)); } return [...new Set(out)].slice(0, 8); })()`;

// A word split across two lines (Range rects per word) in pocket titles and short labels (chips, buttons, summaries, nav).
const wordProbe = `(() => { const out = [], sel = '.pocket-title, .chip, .btn, button, summary, nav a, label, th, .sign *, .slab > *';
 for (const e of document.querySelectorAll(sel)) { if (!e.getBoundingClientRect().width || e.closest('[hidden],.vh,.hp,.pick,thead,details:not([open]) > :not(summary)')) continue;
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode()); ) { const re = /\\S+/g; for (let m; (m = re.exec(n.data)); ) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
   const tops = new Set([...r.getClientRects()].filter((q) => q.width).map((q) => Math.round(q.top / 4))); if (tops.size > 1 && getComputedStyle(n.parentElement).visibility !== 'hidden') out.push(m[0] + ' in ' + e.tagName + '.' + e.className); } } }
 return [...new Set(out)].slice(0, 8); })()`;

// Text contrast on Home, header and footer too: text in the page is made transparent, the page is screenshotted, and every sample
// of the pixels behind each line of text (5x3 grid, worst one counts) must reach 4.5:1 (3:1 at 24px+). Unlike check-site's
// GROUND this does not skip text on boxes, so the set pictures and the coloured panels are measured.
const contrastProbe = `async (p) => { const f = [], im = await createImageBitmap(new Blob([Uint8Array.from(atob(p), (c) => c.charCodeAt())])),
 c = new OffscreenCanvas(im.width, im.height).getContext('2d'), k = im.width / innerWidth; c.drawImage(im, 0, 0);
 const Y = (a) => { const [r, g, b] = a.map((v) => ((v /= 255) <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
 let n = 0;
 for (const e of document.querySelectorAll('header *, main *, footer *')) { if (e.closest('.hand .card:not(.up),.hand .back,.pick,[inert]') || ![...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) || e.closest('[hidden],.vh,[aria-hidden=true]')) continue;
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
  // 1d. contrast behind all text of Home but the cards still held in the fan (4.5:1, 3:1 at 24px+), 390 and 1280
  for (const th of ['dark', 'light']) for (const w of [390, 1280]) {
    const t = await b.page({ w, h: 800, reduce: true }); await themed(t, th); await t.go(base + '/'); // reduced motion: nothing turns between the picture and the reading
    await until(t, `document.getElementById('check').hidden`, 10000); // live data is in: it may add a line, which would move everything between the picture and the reading
    ok(await t.ev(`document.documentElement.dataset.theme`) === th, `contrast pass runs in the ${th} theme`);
    await t.ev(`document.querySelectorAll('img[src]').forEach((i) => (i.loading = 'eager')); document.querySelectorAll('header *, main *, footer *').forEach((e) => { e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('transition', 'none', 'important'); })`); await until(t, `[...document.querySelectorAll('img[src]')].every((i) => i.complete)`); await settle(t);
    const h = await t.ev(`document.documentElement.scrollHeight`);
    await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(h, 16000), deviceScaleFactor: 1, mobile: w < 600 }); await settle(t);
    await t.ev(`document.documentElement.scrollTop = 0; new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))`); // the transparent text must be painted
    const shot = await t.cdp('Page.captureScreenshot', { format: 'png' }); if (process.env.SCRIM_SHOT) (await import('node:fs')).writeFileSync(process.env.SCRIM_SHOT + w + '.png', Buffer.from(shot.data, 'base64'));
    // colours come from the live page, so restore them for reading getComputedStyle while the screenshot holds the pixels
    await t.ev(`document.querySelectorAll('header *, main *, footer *').forEach((e) => { e.style.removeProperty('color'); e.style.removeProperty('text-shadow'); })`);
    const r = await t.ev(`(${contrastProbe})("${shot.data}")`);
    ok(r.n >= 20, `text contrast ${th} @${w}: only ${r.n} text nodes found on Home`);
    for (const m of r.f) ok(false, `text contrast ${th} @${w}: ${m}`);
    await t.close();
  }
  // 1b. no word broken mid-word in pocket titles, slabs and short labels at 320, 390, 430 and the two-column 768 and 1024
  // (loop 60: the Home Sell slab stacked "Your cards" one letter per line at 768)
  for (const w of [320, 390, 430, 768, 1024]) for (const p of PATHS) {
    const t = await b.page({ w, h: 800 }); await t.go(base + p);
    const r = await t.ev(wordProbe); if (r.length) ok(false, `word broken mid-word ${w} ${p}: ${r.join('; ')}`);
    await t.close();
  }
  // 1c. Sell side column: if it is ever sticky it must fit the window (loop 74 made it static, ending level with the slip)
  if (built('/sell/')) for (const h of [500, 700, 800]) {
    const t = await b.page({ w: 1280, h }); await t.go(base + '/sell/');
    const q = (open) => t.ev(`(() => { document.querySelectorAll('.sell-side details').forEach((d) => (d.open = ${open})); const e = document.querySelector('.sell-side'); return { pos: getComputedStyle(e).position, tall: Math.round(e.getBoundingClientRect().height) }; })()`);
    for (const open of [false, true]) {
      const r = await q(open);
      ok(r.pos !== 'sticky' || r.tall + 88 <= h, `sell side ${open ? 'guide open' : 'folded'} @1280x${h}: never sticky when taller than the window ${JSON.stringify(r)}`);
    }
    await t.close();
  }
  // 1e. Visit: the address placard and the storefront (drawn or photo) start level (within 4px) wherever they sit side by side (768-1600)
  if (built('/visit/')) for (const w of [768, 1024, 1280, 1600]) {
    const t = await b.page({ w, h: 900 }); await t.go(base + '/visit/'); await settle(t);
    const r = await t.ev(`(() => { const p = document.querySelector('.placard').getBoundingClientRect(), f = [...document.querySelectorAll('.storefront, .visit-photo')].find((e) => e.getClientRects().length)?.getBoundingClientRect();
      return { placard: Math.round(p.top), front: f ? Math.round(f.top) : null, sideBySide: !!f && f.left > p.right - 2 }; })()`);
    ok(r.front !== null, `visit @${w}: a storefront is visible`);
    if (r.sideBySide) ok(Math.abs(r.placard - r.front) <= 4, `visit @${w}: placard and storefront top edges level (4px) ${JSON.stringify(r)}`);
    await t.close();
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
    await t.ev(`document.querySelector('.theme').click()`); ok(await th() === 'light|Switch to dark theme|light', 'theme: click saves light ' + await th());
    await t.close();
    const u = await b.page({ w: 390, h: 844 }); await u.go(base + '/'); const g = () => u.ev(`document.documentElement.dataset.theme + '|' + document.querySelector('.theme').getAttribute('aria-label')`);
    ok(await g() === 'light|Switch to dark theme', 'theme: light survives a reload (and a new tab, same storage) ' + await g());
    await u.ev(`document.querySelector('.theme').click()`); await u.go(base + '/'); ok(await g() === 'dark|Switch to light theme', 'theme: back to dark survives a reload ' + await g());
    // storage that throws: the page still renders dark and the button still works for this visit
    await u.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })" }); await u.go(base + '/');
    ok(await g() === 'dark|Switch to light theme', 'theme: blocked storage stays dark ' + await g());
    await u.ev(`document.querySelector('.theme').click()`); ok(await g() === 'light|Switch to dark theme', 'theme: blocked storage, click still flips for this visit');
    await u.close();
  }
  // 2b. Events filter in the accessibility tree: every game filter => a status line with the count (or "No X nights listed"),
  // and hidden days/rows/tickets are gone from the tree (not just painted away).
  if (built('/events/')) {
    const games = JSON.parse((await import('node:fs')).readFileSync('src/data/games.json', 'utf8'));
    for (const g of games) {
      const t = await b.page({ w: 1280, h: 900 }); await t.go(base + '/events/?game=' + g.id); await until(t, `!!document.getElementById('ev-status')?.textContent.trim()`);
      await t.cdp('Accessibility.enable');
      const { nodes } = await t.cdp('Accessibility.getFullAXTree');
      const live = (n) => !n.ignored;
      const names = (role) => nodes.filter((n) => live(n) && n.role?.value === role).map((n) => n.name?.value || '');
      const dom = await t.ev(`({ rows: [...document.querySelectorAll('tbody tr[data-game]')].map((r) => ({ game: r.dataset.game, fmt: r.querySelector('th')?.textContent.trim().slice(0, 20), hidden: r.hidden || !!r.closest('[hidden]') })),
        days: [...document.querySelectorAll('.day')].map((d) => ({ h: d.querySelector('h3').firstChild.textContent.trim(), hidden: !!d.closest('[hidden]') })),
        tickets: [...document.querySelectorAll('.ticket[data-game]')].map((r) => ({ game: r.dataset.game, h: r.querySelector('h3').textContent.trim(), hidden: r.hidden })) })`);
      const shown = dom.rows.filter((r) => !r.hidden).length;
      // A game with zero listed nights shows every row (what is on instead) with its own status line and an Ask us link.
      const empty = !dom.rows.some((r) => r.game === g.id);
      const want = empty ? `No ${g.name} nights listed. Showing what is on instead: ` : `${shown} ${g.name} ${shown === 1 ? 'night' : 'nights'} this week`;
      const st = nodes.filter((n) => live(n) && n.role?.value === 'status' && n.name?.value !== undefined).map((n) => n.childIds && nodes.filter((c) => n.childIds.includes(c.nodeId)).map((c) => c.name?.value).join(''));
      ok(empty ? st.some((x) => x.startsWith(want) && x.endsWith(`Ask us about ${g.name}.`)) : st.includes(want), `events filter ${g.id}: status line "${want}" in the AX tree, got ${JSON.stringify(st)}`);
      ok(dom.rows.every((r) => r.hidden === (!empty && r.game !== g.id)), `events filter ${g.id}: ${empty ? 'all rows stay unhidden' : 'only ' + g.id + ' rows left unhidden'}`);
      if (empty) ok(nodes.some((n) => live(n) && n.role?.value === 'link' && n.name?.value === `Ask us about ${g.name}`), `events filter ${g.id}: "Ask us about ${g.name}" link in the AX tree`);
      const heads = names('heading'), rowheads = names('rowheader');
      for (const d of dom.days) ok(d.hidden === !heads.some((h) => h.startsWith(d.h)), `events filter ${g.id}: ${d.h} ${d.hidden ? 'hidden day still in' : 'shown day missing from'} the AX tree`);
      ok(rowheads.length === shown, `events filter ${g.id}: ${rowheads.length} row headers in the AX tree, ${shown} rows shown`);
      for (const k of dom.tickets) ok(k.hidden === !heads.includes(k.h), `events filter ${g.id}: ticket "${k.h}" ${k.hidden ? 'hidden but in' : 'shown but not in'} the AX tree`);
      await t.close();
    }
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
  // 4. forms: an empty submit shows a focused error summary (no script error); ?sent= shows the focused success panel
  for (const [p, name, fid] of [['/events/', 'signup', 'signup-form'], ['/shop/', 'request', 'request-form'], ['/sell/', 'buylist', 'buylist-form'], ['/visit/', 'contact', 'contact-form']].filter(([p]) => built(p))) {
    const t = await b.page({ w: 390, h: 844 }); await t.go(base + p);
    await t.ev(`window.__errs = []; addEventListener('error', (e) => __errs.push(e.message)); const f = document.getElementById('${fid}'); for (const el of f.querySelectorAll('input:not([type=hidden]):not([type=radio]), textarea')) el.value = ''; const s = f.querySelector('#su-event'); if (s) s.value = ''; f.querySelector('button[type=submit]').click()`); await until(t, `document.activeElement.classList.contains('form-msg')`, 5000);
    let s = await t.ev(`(() => { const a = document.activeElement; return { errs: __errs, focus: a.id, panel: a.classList.contains('form-msg') && !a.hidden, links: a.querySelectorAll('a').length, url: location.pathname + location.search }; })()`);
    ok(!s.errs.length && s.panel && s.links > 0 && s.url === p, `form ${p}: empty submit shows a focused error summary ${JSON.stringify(s)}`);
    const sent = p === '/events/' ? 'signup' : name;
    await t.go(`${base}${p}?sent=${sent}`); await until(t, `document.activeElement.id === '${name}-ok'`, 5000);
    s = await t.ev(`({ focus: document.activeElement.id, hidden: document.getElementById('${fid}').hidden })`);
    ok(s.focus === `${name}-ok` && s.hidden, `form ${p}: ?sent=${sent} focuses the success panel ${JSON.stringify(s)}`);
    await t.close();
  }
  // 5. scripts OFF, end to end: post all 4 forms through the browser (good and bad email); the Worker redirects to #<form>-ok|-wait|-err,
  // that result panel must show and sit in view, at 100% and at 200% text. Then every result panel by URL, at 390 and 1280.
  const FORMS = [['/shop/', 'request-form'], ['/events/', 'signup-form'], ['/sell/', 'buylist-form'], ['/visit/', 'contact-form']].filter(([p]) => built(p));
  const panelProbe = `(() => { const e = document.querySelector(':target'); if (!e) return { id: null }; const r = e.getBoundingClientRect(); return { id: e.id, disp: getComputedStyle(e).display, top: Math.round(r.top), bottom: Math.round(r.bottom), tall: Math.round(r.height), vh: innerHeight, text: e.textContent.trim().length, txt: e.textContent.trim() }; })()`;
  const refocus = `(() => { const id = location.hash.slice(1); location.hash = ''; location.hash = '#' + id; return 0; })()`;
  const panelOk = (r, want) => r.id && want.test(r.id) && r.disp !== 'none' && r.text > 0 && r.top >= 0 && r.bottom <= r.vh; // fully in view, under no header
  const noJs = async (w) => { const t = await b.page({ w, h: 844 }); await t.cdp('Emulation.setScriptExecutionDisabled', { value: true }); return t; };
  for (const bad of [false, true]) for (const [p, fid] of FORMS) {
    const t = await noJs(390); await t.go(base + p);
    const email = bad ? 'not-an-email' : `a11y${Date.now() % 1e6}${Math.random().toString(36).slice(2, 6)}@example.com`;
    await t.ev(`(() => { const f = document.getElementById('${fid}'); f.noValidate = true;
      const set = (n, v) => f.querySelectorAll('[name="' + n + '"]').forEach((e, i) => { if (i === 0 || n !== 'item_name[]') e.value = v; });
      set('name', 'A11y'); set('email', '${email}'); set('cards', 'Sol Ring'); set('message', 'Hello <b>&'); set('item_name[]', 'Sol Ring');
      f.querySelectorAll('[name="item_qty[]"]').forEach((e, i) => (e.value = i ? '' : '1'));
      const pay = f.querySelector('[name=payout][value=cash]'); if (pay) pay.checked = true;
      const ev = f.querySelector('[name=event_id]'); if (ev) ev.selectedIndex = ev.options.length - 1; // furthest night: never already started (the Worker refuses started nights; index 0 failed after 7pm on a Friday)
      f.querySelector('button[type=submit]').click(); return 0; })()`);
    
    // wait (max 6s) for the result page to finish loading and its fonts to settle, so the fragment scroll is final
    for (let i = 0; i < 60 && !(await t.ev(`document.readyState === 'complete' && document.fonts.status === 'loaded' && !!document.querySelector(':target')`).catch(() => false)); i++) await sleep(100);
    await settle(t);
    const want = bad ? /-err$/ : /-(ok|wait)$/, tag = `${bad ? 'bad email' : 'good'} ${p}`;
    let r = await t.ev(panelProbe); ok(panelOk(r, want), `no-JS post, ${tag}: result panel ${JSON.stringify(r)}`);
    await t.ev(`document.documentElement.style.fontSize='200%'`); await t.ev(refocus); await settle(t);
    r = await t.ev(panelProbe); ok(panelOk(r, want), `no-JS post, ${tag}, 200% text: result panel ${JSON.stringify(r)}`);
    await t.close();
  }
  const RESULTS = ['/shop/?sent=request#request-ok', '/shop/?request=error#request-err', '/events/?sent=signup#signup-ok', '/events/?sent=waitlist#signup-wait', '/events/?signup=error#signup-err', '/sell/?sent=buylist#buylist-ok', '/sell/?buylist=error#buylist-err', '/visit/?sent=contact#contact-ok', '/visit/?contact=error#contact-err'].filter((u) => built(u.split('?')[0]));
  for (const [w, zooms] of [[390, ['', '200%']], [1280, ['200%']]]) for (const u of RESULTS) for (const z of zooms) {
    const t = await noJs(w); await t.go(base + u);
    if (z) { await t.ev(`document.documentElement.style.fontSize='${z}'`); await t.ev(refocus); await settle(t); }
    const r = await t.ev(panelProbe); ok(panelOk(r, /./), `no-JS result ${u} @${w} ${z || '100%'}: ${JSON.stringify(r)}`);
    await t.close();
  }
  // 6. prefilled hold flow (Home/Shop ad -> /shop/?hold=<id>#request): with scripts, focus lands on the filled textarea, the status line
  // names the set and the field is in view under no header; with scripts OFF the set's own line (#hold-<id>) is the target, shown and in view, and Tab goes to the cards box; both at 200% text.
  if (built('/shop/')) {
  const holdId = (await (await fetch(base + '/shop/')).text()).match(/data-hold="([^"]+)"/)[1];
  const holdUrl = base + '/shop/?hold=' + holdId + '#hold-' + holdId;
  const inView = `(() => { const e = document.activeElement, r = e.getBoundingClientRect(), h = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0; return { id: e.id, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, hdr: Math.round(h), val: e.value, note: document.getElementById('req-hold')?.textContent, desc: e.getAttribute('aria-describedby') }; })()`;
  for (const [w, z] of [[390, ''], [390, '200%'], [1280, '']]) {
    const t = await b.page({ w, h: 844 }); await t.go(holdUrl);
    if (z) { await t.ev(`document.documentElement.style.fontSize='${z}'`); await t.ev(`document.getElementById('req-cards').blur(); document.getElementById('req-cards').focus()`); await settle(t); }
    // hold.js focuses on the next animation frame: wait (max 3s) for it before measuring, so the check is not a race
    for (let i = 0; i < 30 && !(await t.ev(`document.activeElement && document.activeElement.id === 'req-cards'`)); i++) await sleep(100);
    const r = await t.ev(inView);
    ok(r.id === 'req-cards' && /^Hold: /.test(r.val) && /^Hold for .+ filled in. Add your name and email.$/.test(r.note) && /^req-hold /.test(r.desc) && r.top >= r.hdr && r.bottom <= r.vh, `hold flow @${w} ${z || '100%'}: focus on the filled request field, status line, in view ${JSON.stringify(r)}`);
    await t.close();
  }
  // a set no longer shown (old bookmark): generic line, cursor on the cards box, nothing prefilled, scripts on
  for (const w of [390, 1280]) {
    const t = await b.page({ w, h: 844 }); await t.go(base + '/shop/?hold=gone-set#hold-gone-set');
    await until(t, `document.activeElement && document.activeElement.id === 'req-cards'`);
    const r = await t.ev(inView);
    ok(r.id === 'req-cards' && r.val === '' && r.note === 'Write the set you want held in the cards box below.' && /^req-hold /.test(r.desc) && r.top >= r.hdr && r.bottom <= r.vh, `stale hold @${w}: generic line, focus on the empty cards box, in view ${JSON.stringify(r)}`);
    await t.close();
  }
  // scripts off, a release that is in releases.json but not shown (build date): its anchor shows the generic line and Tab reaches the cards box
  const goneId = (await (await fetch(base + '/shop/')).text()).match(/<p class="hold-line" id="(hold-[^"]+)">Write the set you want held/)?.[1];
  if (goneId) {
    const t = await noJs(390); await t.go(base + '/shop/?hold=' + goneId.slice(5) + '#' + goneId); await settle(t);
    let r = await t.ev(panelProbe); ok(r.id === goneId && r.disp !== 'none' && r.top >= 0 && r.bottom <= r.vh && r.txt === 'Write the set you want held in the cards box below.', `stale hold, scripts off: generic line is the target and in view ${JSON.stringify(r)}`);
    await t.tab(); r = await t.ev(`document.activeElement.id`); ok(r === 'req-cards', `stale hold, scripts off: Tab lands on the cards box (${r})`);
    await t.close();
  }
  for (const z of ['', '200%']) {
    const t = await noJs(390); await t.go(holdUrl);
    if (z) { await t.ev(`document.documentElement.style.fontSize='${z}'`); await t.ev(refocus); await settle(t); }
    let r = await t.ev(panelProbe); ok(r.id === 'hold-' + holdId && r.disp !== 'none' && r.top >= 0 && r.bottom <= r.vh && /^Holding .+? Write "Hold: .+" in the cards box below.$/.test(r.txt), `hold flow, scripts off, ${z || '100%'}: the set's own line is the target, shown and in view ${JSON.stringify(r)}`);
    await t.tab(); r = await t.ev(`({ id: document.activeElement.id, inReq: !!document.activeElement.closest('#request') })`);
    ok(r.inReq && r.id === 'req-cards', `hold flow, scripts off, ${z || '100%'}: first Tab after the jump lands on the cards box ${JSON.stringify(r)}`);
    await t.close();
  }
  }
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
