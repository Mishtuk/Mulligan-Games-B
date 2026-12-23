import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import releases from '../src/data/releases.json' with { type: 'json' };
import contents from '../src/data/product-contents.json' with { type: 'json' };
import { boxLine, boxName, copyFor, D4, productReleases, productsFor, setsData, splitLine } from '../src/lib/product.js';
import { zoned } from '../src/lib/hours.js';
import { GAMES } from '../src/lib/nights.js';
import { holdHref } from '../src/lib/shop.js';
import { nightFor } from '../public/js/play.js';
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
  for (const [id, b] of Object.entries(setsData['one-piece-st37-38'].boxes)) { assert.match(b, /^Starter Deck ST‑3[78]: /, id); assert.doesNotMatch(b, /pack|box/i); }
  for (const p of pages) assert.doesNotMatch(html(p).replace(/<script\b[\s\S]*?<\/script>/g, ''), /starter (?:deck )?packs?\b|booster[^<]{0,20}ST.3[78]|ST.3[78][^<]{0,12}\bpacks?\b/i, p);
});

test('every set stands there as its card, scripts or not: its picture or drawing, its date, and the other sets of its game without a box', { skip }, () => {
  let cards = 0; const day = zoned('America/New_York').date; // the day of the build, as listed.js has it
  for (const r of productReleases()) {
    const h = read(`shop/${r.id}/index.html`), thing = h.slice(h.indexOf('class="thing"'), h.indexOf('id="ledge"')), kin = releases.filter((x) => x.gameId === r.gameId && x.id !== r.id && !x.product).length;
    assert.match(thing, /class="card [^>]*data-card="own"/, r.id); assert.equal(h.includes('id="kin-t"'), kin > 0 && !(r.product && copyFor(r).h1.length > 24), r.id + ': the ledge, not beside a box with a long name'); assert.equal(h.includes('>Prerelease here? Ask at the counter.</p>'), !!r.prereleaseDate && r.releaseDate > day, r.id + ': there from the start, so nothing jumps'); const soon = releases.filter((x) => x.gameId === r.gameId && x.id !== r.id && x.releaseDate > day).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))[0]; assert.ok(h.includes(soon ? `<p class="next">Next in ${GAMES[r.gameId]}, ` : '<p class="next" hidden></p>') && (!soon || h.match(/class="next">([^\n]*?)<\/p>/)[1].includes(`href="/shop/${soon.id}/"`)), r.id + ': the next set too'); assert.match(h, /class="linked" hidden/);
    cards++;
    assert.match(thing, new RegExp('>' + Number(r.releaseDate.slice(8)) + '</b>'), r.id);
    const p = r.product; if (p) assert.ok(thing.includes(p.webp.at(-1)[0]), r.id); else assert.match(thing, /art\.svg#[so]-/, r.id); // a scene, or an object on the rays
  }
  assert.ok(cards > 0); assert.equal(cards, releases.filter((r) => /^Confirmed/.test(r.certainty)).length);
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

test('the night on the page of a set: its own, after release also the game\'s next, or that the game has none in these four weeks', () => {
  const day = '2027-01-13', min = 1110, n = (title, date, game = 'magic', more = {}) => ({ title, date, game, time: '19:00', seats: 28, seats_left: 9, fee_cents: 500, ...more });
  const draft = n('Draft', '2027-01-13'), pre = n('Nauctis Prerelease', '2027-01-30'), set = (short, gameId) => ({ short, gameId }), nauctis = set('Nauctis', 'magic'), trek = set('Star Trek', 'magic'), delta = set('Delta Reign', 'pokemon');
  assert.equal(nightFor(nauctis, false, [draft], day, min), null, 'before release a night of another set says nothing');
  assert.deepEqual(nightFor(nauctis, false, [draft, pre], day, min), { night: pre, own: true }); assert.deepEqual(nightFor(trek, true, [draft, pre], day, min), { night: draft, own: false });
  const none = { none: true }; assert.deepEqual(nightFor(delta, true, [draft], day, min), none); assert.deepEqual(nightFor(delta, false, [], day, min), none);
  assert.deepEqual(nightFor(delta, true, [n('League', '2027-01-20', 'pokemon', { cancelled: 1 })], day, min), none, 'only a cancelled one'); assert.deepEqual(nightFor(delta, true, [n('League', day, 'pokemon', { time: '10:00' })], day, min), none, 'only one that is over');
  assert.deepEqual(nightFor(delta, true, [n('League', '2027-02-10', 'pokemon')], day, min), none, 'after the four weeks'); assert.equal(nightFor(delta, true, [n('League', day, 'pokemon', { time: '18:00' })], day, min), null, 'one that runs now');
  assert.match(fs.readFileSync(path.join(root, 'public/js/product.js'), 'utf8'), /hit = ok && nightFor\(/, 'a refused list says neither');
});

test('asking for a set with more than one product asks which one: "not sure" first, nothing new is sent, and every line we write fits the box', { skip }, () => {
  const h = html('shop/index.html'), which = h.match(/<select id="f-which"[^>]*>.*?<\/select>/s)[0]; assert.equal(which, '<select id="f-which"><option value="">Not sure yet</option></select>'); assert.ok(h.indexOf(which) < h.indexOf('id="f-cards"'));
  assert.equal(setsData['one-piece-st37-38'].boxes['st-38'], 'Starter Deck ST‑38: Baroque Works', 'the heading does not break inside ST-38'); assert.match(fs.readFileSync(path.join(root, 'public/js/shop.js'), 'utf8'), /sure = \(text\) => \(HOLD \+ text\)\.replaceAll\('‑', '-'\)/, 'the line the store reads has the plain one');
  for (const [id, s] of Object.entries(setsData)) { const game = GAMES[productReleases().find((r) => r.id === id).gameId]; for (const line of ['Hold one: ' + game + ', ' + s.name + ', not sure which one', ...Object.values(s.boxes).map((b) => 'Hold one: ' + b)]) assert.ok(line.length <= 100, line); }
  assert.match(h, /Product pictures: Wizards of the Coast, The Pokemon Company International, Bandai \/ ONE PIECE CARD GAME\. Star Trek is/);
});
