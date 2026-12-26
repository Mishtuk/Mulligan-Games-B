// One card travels to the next page (js/travel.js): which one, there and back, and when none does. And the ring check, with its two planted faults.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { html, needsBuild, pages, ranOn, read, root, walk } from './built.mjs';
import { ring } from '../tools/ring.mjs';

const O = 'https://shop.test', NIGHT = O + '/events/?night=0b0d7b4e-7d0e-4a0e-9c55-aaaaaaaaaaaa#seat', SET = O + '/shop/mtg-star-trek/'; // a night a manager added has no date in its address
const card = (mark, hrefs = [], { top = 100, img = { complete: true } } = {}) => ({ dataset: { card: mark }, style: {}, offsetWidth: 340, offsetHeight: 475, closest: () => null, querySelector: () => img, querySelectorAll: () => hrefs.map((href) => ({ href })), getBoundingClientRect: () => ({ width: 340, top, bottom: top + 475 }) });
const page = (cards, { hash = '', activation, size = ['340px', '475px'], support = true } = {}) => {
  const on = {}, went = [], waits = [], root = {}, self = { CSSStyleSheet: class { replaceSync(s) { this.css = s; } }, document: { documentElement: { style: root }, head: { append: (l) => waits.push(l.href) }, createElement: () => ({ setAttribute() {} }), querySelectorAll: () => cards, getElementById: (id) => ({ scrollIntoView: () => went.push(id) }) }, location: { hash }, innerHeight: 900, setTimeout: (f, ms) => (ms < 100 ? setTimeout(f) : 0), addEventListener: (n, f) => { on[n] = f; }, getComputedStyle: () => ({ width: size[0], height: size[1] }) };
  self.self = self; if (support) self.onpagereveal = null; if (activation) self.navigation = { activation }; vm.runInNewContext(read('public/js/travel.js'), self);
  const fire = async (type, a, ready = Promise.resolve()) => { let end; const t = { types: new Set(), waits: 0, ready, finished: new Promise((r) => { end = r; }), skipTransition() { this.skipped = true; }, waitUntil(p) { this.waits++; this.until = p; } }; on[type]({ type, viewTransition: t, activation: a }); await new Promise(setImmediate); const named = () => cards.findIndex((c) => c.style.viewTransitionName === 'card'); return { named: named(), skipped: !!t.skipped, types: [...t.types].join(), waits: t.waits, root: root.viewTransitionName, t, async after() { end(); await new Promise(setImmediate); return [named(), root.viewTransitionName]; } }; };
  return { fire, went, waits, on, sheets: self.document.adoptedStyleSheets };
};
const push = (url) => ({ navigationType: 'push', entry: { url, index: 1 }, from: { url: O + '/', index: 0 } }), back = (from, to) => ({ navigationType: 'traverse', entry: { url: to, index: 0 }, from: { url: from, index: 1 } });

test('the card that links to the next page goes, the page\'s own card receives it, and Back is the same in reverse', async () => {
  const shelf = () => [card('', [O + '/shop/x/']), card('', [SET])], own = () => [card('own')];
  assert.equal((await page(shelf()).fire('pageswap', push(SET))).named, 1); assert.equal((await page(own(), { activation: push(SET) }).fire('pagereveal')).named, 0);
  assert.equal((await page(own()).fire('pageswap', back(SET, O + '/shop/'))).named, 0); assert.equal((await page(shelf(), { activation: back(SET, O + '/shop/') }).fire('pagereveal')).named, 1);
  assert.equal((await page([card('', [O + '/events/?night=other#seat']), card('', [NIGHT])]).fire('pageswap', push(NIGHT))).named, 1, 'by the link as text');
});

test('no card in sight, a text link, or a browser without it: the page before comes off, and no card moves', async () => {
  for (const cards of [[], [card('', [O + '/shop/x/'])], [card('', [SET], { top: 900 })], [card('', [SET], { top: -475 })]]) { const r = await page(cards).fire('pageswap', push(SET)); assert.deepEqual([r.named, r.skipped], [-1, false]); }
  const old = page([card('')], { support: false }); assert.deepEqual([Object.keys(old.on), old.sheets], [[], undefined]);
  assert.match(page([]).sheets[0].css, /prefers-reduced-motion: no-preference.*navigation: auto/);
  const r = await page([card('own')], { activation: push(SET) }).fire('pagereveal'); assert.equal(r.root, 'none', 'the new page is no picture: it takes every press'); assert.deepEqual(await r.after(), [-1, ''], 'the name goes with the move, or the next change on this page would fly the card again');
});

test('a move that is called off, here or by the browser, leaves no error in the console', async () => { // node:test fails on a rejection nobody took
  for (const cards of [[], [card('', [SET])]]) for (const type of ['pageswap', 'pagereveal']) await page(cards).fire(type, push(SET), Promise.reject(new Error('called off')));
});

test('the seat form is in place before the card lands, but Back keeps its own place', async () => {
  const there = page([card('own')], { hash: '#seat', activation: push(NIGHT) }); await there.fire('pagereveal'); assert.deepEqual(there.went, ['seat']); assert.deepEqual(there.waits, ['#seat'], 'the first picture waits for it'); assert.deepEqual(page([]).waits, []);
  const home = page([card('', [NIGHT])], { hash: '#seat', activation: back(NIGHT, O + '/') }); await home.fire('pagereveal'); assert.deepEqual(home.went, []);
});

test('late: the old card stands in for a picture on its way, until it is there; cut: only for an end of another shape', async () => {
  const come = async (img, size) => { const r = await page([card('own', [], { img })], { activation: push(SET), size }).fire('pagereveal'); return [r.types, r.waits]; };
  assert.deepEqual(await come({ complete: true }), ['', 0]); assert.deepEqual(await come({ complete: false }), ['late', 1]); assert.deepEqual(await come(null), ['', 0]);
  const img = { complete: false }, r = await page([card('own', [], { img })], { activation: push(SET) }).fire('pagereveal'); img.onload(); await r.t.until; assert.equal([...r.t.types].join(), '', 'here now: the new face is laid on');
  assert.deepEqual(await come({ complete: true }, ['600px', '475px']), ['cut', 0]);
});

test('travel.js is a plain script right after theme-init.js on every page, and nothing else names a card', needsBuild, (t) => {
  ranOn(t); for (const p of pages) assert.equal(/theme-init\.js"><\/script>\s*<script src="\/js\/travel\.js"><\/script>/.test(html(p)), true, p);
  for (const f of [...walk(path.join(root, 'public/js')), ...walk(path.join(root, 'src'))].filter((x) => !x.endsWith('travel.js') && /\.(?:js|css|astro)$/.test(x))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /viewTransitionName = 'card'|view-transition-name: (?!none)|@view-transition/, f);
});

// Drawn pictures: a control of 40 by 20 on a ground, and rings as [colour, from, to] in pixels off its edge, painted from the outside in.
const INK = .006, BONE = .86, ORANGE = .4, TABLE = .003;
const shot = (ground, control, lines = []) => { const a = new Float32Array(88 * 68).fill(ground); for (const [v, , to] of [...lines, [control, 0, 0]].sort((x, y) => y[2] - x[2])) for (let y = 24 - to; y < 44 + to; y++) for (let x = 24 - to; x < 64 + to; x++) a[y * 88 + x] = v; return a; };
const look = (ground, control, lines) => { const r = ring(shot(ground, control, lines), shot(ground, control), 88, 68, { x: 24, y: 24, w: 40, h: 20 }); return r.seen >= r.drawn / 2 && r.seen >= 10; };
test('the ring check: two lines pass on every ground; an orange line on an orange button and a cream one on paper fail', () => {
  const two = [[INK, 0, 2], [BONE, 2, 5], [INK, 5, 7]];
  for (const ground of [TABLE, BONE, ORANGE, .2, .5, 1]) for (const control of [TABLE, BONE, ORANGE, .2]) assert.ok(look(ground, control, two), ground + ' ' + control);
  assert.equal(look(TABLE, ORANGE, [[ORANGE, 0, 3]]), false, 'orange on orange'); assert.equal(look(BONE, BONE, [[BONE, 0, 3]]), false, 'cream on paper'); assert.equal(look(BONE, INK, [[BONE, 0, 3]]), false, 'cream on paper, black button');
  assert.equal(look(TABLE, ORANGE, []), false, 'no ring'); assert.equal(look(TABLE, ORANGE, [[TABLE, 0, 2], [ORANGE, 2, 5]]), true, 'the same orange line with a gap can be seen');
});
