import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import releases from '../src/data/releases.json' with { type: 'json' };
import contents from '../src/data/product-contents.json' with { type: 'json' };
import { boxLine, boxName, copyFor, D4, productReleases, productsFor, setsData, splitLine } from '../src/lib/product.js';
import { holdHref, INK } from '../src/lib/shop.js';
import { html, needsBuild, pages, ranOn } from './built.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { skip } = needsBuild;
const read = (f) => fs.readFileSync(path.join(dist, f), 'utf8');
const ids = productReleases().map((r) => r.id);
const text = (h) => h.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('every release has a title, description, h1 and summary within the limits, also a row the writer has not covered', () => {
  const made = { id: 'made-up', game: 'Magic: The Gathering', name: 'Made Up Set', releaseDate: '2027-06-04', certainty: 'Confirmed' };
  for (const r of [...productReleases(), made, { ...made, name: 'Very long name '.repeat(20) }]) {
    const c = copyFor(r);
    for (const k of ['title', 'description', 'h1', 'summary']) { assert.ok(c[k], r.id + ' ' + k); assert.doesNotMatch(c[k], /undefined|null|NaN/); }
    assert.ok(c.title.length <= 60 && c.title.endsWith('| Mulligan Games'), c.title);
    assert.ok(c.description.length <= 155, c.description);
  }
  assert.equal(copyFor(made).summary, 'Made Up Set, Magic: The Gathering. Release date: Jun 4, 2027.');
  assert.deepEqual(productsFor('hololive-diva-fever'), []);
});

test('every confirmed release has a page, none takes the address of the singles search, every link to one opens, and the sitemap lists them', { skip }, () => {
  assert.ok(!ids.includes('singles'));
  const site = read('sitemap.xml');
  for (const id of ids) { assert.ok(fs.existsSync(path.join(dist, 'shop', id, 'index.html')), id); assert.match(site, new RegExp(`<loc>[^<]*/shop/${id}/</loc>`)); }
  for (const p of pages) for (const [, to] of html(p).matchAll(/href="\/(shop\/[^"?#]*)/g)) assert.ok(fs.existsSync(path.join(dist, to, 'index.html')), `${p}: ${to}`);
});

test('contents: every line is split whole, no part holds half a bracket, a remark for ourselves is cut', () => {
  const lines = Object.values(contents).flatMap((x) => (x.products ?? []).flatMap((p) => p.contents)), shown = ids.flatMap(productsFor).flatMap((b) => b.lines);
  assert.ok(lines.length >= 104, lines.length + ' lines');
  for (const l of lines) {
    const s = splitLine(boxLine(l)), parts = [s.n, s.text, s.small].filter(Boolean), words = (x) => x.replace(/[()\s]/g, '');
    for (const x of parts) assert.equal(x.split('(').length, x.split(')').length, l);
    assert.equal(words(parts.join('')), words(boxLine(l)), l);
  }
  for (const l of shown) assert.doesNotMatch(l, /publisher:|not stated/i);
  assert.deepEqual(splitLine('15 basic lands (5 full art)'), { n: '15', text: 'basic lands', small: '5 full art' });
  assert.deepEqual(splitLine('2 packs (a) and a coin (b) each'), { n: '2', text: 'packs (a) and a coin (b) each', small: undefined });
  assert.deepEqual(splitLine('Federation Fleet'), { text: 'Federation Fleet' });
});

test('contents lists: confirmed boxes only, as the publisher has them; no prerelease kit, welcome deck or Pokemon Center item, here or in what a hold can name', { skip }, () => {
  const never = /prerelease|welcome deck|pokemon center/i, bare = (h) => text(h.replace(/<[^>]*>/g, ' ')).replace(/[()\s]/g, '');
  for (const id of ids) {
    const h = read(`shop/${id}/index.html`), main = h.slice(h.indexOf('<section class="sheet inside"'), h.indexOf('<section class="here')), page = bare(main), all = contents[id]?.products ?? [], mine = productsFor(id);
    assert.equal((main.match(/<details\b/g) ?? []).length, h.includes('sheet inside') ? mine.length : 0, id); if (!mine.length) continue;
    for (const b of mine) for (const l of b.lines) assert.ok(page.includes(l.replace(/[()\s]/g, '')) || /not announced/.test(l), `${id}: ${l}`);
    for (const p of all.filter((x) => !mine.some((b) => b.id === x.id))) assert.ok(p.certainty !== 'Confirmed' || never.test(p.type + ' ' + p.name), `${id}: ${p.name} is left out`);
    for (const name of [...mine.map((b) => b.name), ...Object.values(setsData[id].boxes)]) assert.doesNotMatch(name, never, id);
    assert.deepEqual(Object.keys(setsData[id].boxes), mine.map((b) => b.id));
    for (const to of [holdHref(id), ...mine.map((b) => holdHref(id, b.id))]) assert.ok(text(h).includes(`href="${to}"`), to);
  }
  assert.equal(boxName({ name: 'Starter Deck -A B- [ST-37]' }), 'Starter Deck ST-37: A B'); assert.equal(D4, 'Contents not announced yet');
});

test('a One Piece starter deck is a deck on every page and in a hold, never a pack', { skip }, () => {
  for (const [id, b] of Object.entries(setsData['one-piece-st37-38'].boxes)) { assert.match(b, /^Starter Deck ST-3[78]: /, id); assert.doesNotMatch(b, /pack|box/i); }
  for (const p of pages) assert.doesNotMatch(html(p).replace(/<script\b[\s\S]*?<\/script>/g, ''), /starter (?:deck )?packs?\b|booster[^<]{0,20}ST.3[78]|ST.3[78][^<]{0,12}\bpacks?\b/i, p);
});

test('a set without a box stands there as its card, scripts or not: the scene and ink of cards.js, its date, and the other sets of its game', { skip }, async () => {
  globalThis.document ??= { getElementById: () => null }; const { releaseArt, releaseInk } = await import('../public/js/cards.js'); let cards = 0;
  for (const r of productReleases()) {
    const h = read(`shop/${r.id}/index.html`), thing = h.slice(h.indexOf('class="thing"'), h.indexOf('id="ledge"')), kin = releases.filter((x) => x.gameId === r.gameId && x.id !== r.id).length;
    assert.equal(/class="card /.test(thing), !r.product, r.id); assert.equal(h.includes('id="kin-t"'), !r.product && kin > 0, r.id + ': the ledge'); assert.match(h, /class="next" hidden/); assert.match(h, /class="linked" hidden/);
    if (r.product) continue; cards++;
    assert.match(thing, new RegExp('class="card ink-' + releaseInk(r, INK[r.gameId]) + '[ "]'), r.id); assert.match(thing, new RegExp('>' + Number(r.releaseDate.slice(8)) + '</b>'), r.id);
    if (r.image) assert.ok(thing.includes(r.image.webp.at(-1)[0]), r.id); else assert.ok(thing.includes('/img/art.svg#' + releaseArt(r)[0][0] + '"'), r.id + ' ' + releaseArt(r));
  }
  assert.ok(cards >= 5, cards + ' cards');
  const data = JSON.parse(read('shop/' + ids[0] + '/index.html').match(/id="releases-data"[^>]*>([\s\S]*?)<\/script>/)[1]); for (const x of data) assert.ok(x.short && x.short.length <= x.name.length, x.id);
});

test('the Delta Reign trainer box says plainly which count the publisher does not give, last', () => {
  const l = contents['pokemon-delta-reign'].products.find((p) => /elite trainer/i.test(p.name)).contents; assert.equal(l.at(-1), 'Damage-counter dice. The publisher gives no number.'); assert.equal(l.filter((x) => /dice/i.test(x)).length, 1);
});

test('no price on a product page: no "$", no msrp, and its data claims no offer', { skip }, () => {
  for (const id of ids) {
    const h = read(`shop/${id}/index.html`), main = h.slice(h.indexOf('<main'), h.indexOf('</main>'));
    assert.doesNotMatch(main, /\$\d|\$\s?\d|msrp/i, id);
    assert.doesNotMatch(h, /"offers"|"price"|availability/i, `${id} JSON-LD must not claim an offer`);
  }
});
