import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import releases from '../src/data/releases.json' with { type: 'json' };
import contents from '../src/data/product-contents.json' with { type: 'json' };
import { boxLines, boxName, copyFor, D4, productReleases, productsFor, setsData, splitLine } from '../src/lib/product.js';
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
  for (const l of lines.flatMap(boxLines)) {
    const s = splitLine(l), parts = [s.n, s.text, s.small].filter(Boolean), words = (x) => x.replace(/[()\s]/g, '');
    for (const x of parts) assert.equal(x.split('(').length, x.split(')').length, l);
    assert.equal(words(parts.join('')), words(l), l);
  }
  for (const l of shown) assert.doesNotMatch(l, /publisher:|not stated/i);
  assert.deepEqual(splitLine('15 basic lands (5 full art)'), { n: '15', text: 'basic lands', small: '5 full art' });
  assert.deepEqual(splitLine('2 packs (a) and a coin (b) each'), { n: '2', text: 'packs (a) and a coin (b) each', small: undefined });
  assert.deepEqual(splitLine('Federation Fleet'), { text: 'Federation Fleet' });
});

test('T4: the counts of a whole set are numbers with "in the whole set", no rarity codes, and "Open one" stands only over more than one product', { skip }, () => {
  const says = { 'hololive-volume-vortex': ['125 card types in the whole set', '130 parallel versions', '25 holomem in the whole set', 'Packs per box and cards per pack: not announced yet'], 'hololive-bouncer-bound': ['24 holomem in the whole set'], 'one-piece-eb06': ['67+1 card types in the whole set'], 'one-piece-op19': ['126+1 card types in the whole set'] };
  for (const [id, lines] of Object.entries(says)) assert.deepEqual(productsFor(id).flatMap((b) => b.lines), lines, id);
  assert.deepEqual(splitLine('126+1 card types in the whole set'), { n: '126+1', text: 'card types in the whole set', small: undefined });
  for (const id of ids) { const h = read(`shop/${id}/index.html`); assert.equal(h.includes('Open one to see what is in it.'), productsFor(id).length > 1, id); assert.doesNotMatch(h, /\b(?:OSR|OUR|RR|SEC|parallel types|a total of)\b/, id); }
  assert.match(fs.readFileSync(path.join(root, 'src/styles/product.css'), 'utf8'), /\.count \[data-soon\] \{ min-width: 100%;/, 'what is not announced has a line of its own');
});

test('T4: before the release the line under the button says "once it is out", and those words go by themselves on the day', { skip }, () => {
  const day = zoned('America/New_York').date;
  for (const r of productReleases()) {
    const line = read(`shop/${r.id}/index.html`).match(/<p class="shelf-line">(.*?)<\/p>/)[1];
    assert.equal(line, r.releaseDate > day ? 'You pay at the counter<span data-soon>, once it is out</span>.' : 'You pay at the counter. Ask there what is on the shelf.', r.id);
  }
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

test('the page of a set: date and button come first, on phones before the card, and a set beside it says whose it is, half as wide', { skip }, () => {
  for (const id of ids) {
    const h = read(`shop/${id}/index.html`), l = h.slice(h.indexOf('id="ledge"')), at = ['class="date"', 'class="tell"', '<p class="act"><a class="btn dark needs-js"', 'class="shelf-line"', 'class="next"', 'class="linked"'].map((s) => l.indexOf(s));
    assert.ok(at[0] > 0 && at.every((n, i) => !i || n > at[i - 1]), id + ': ' + at); if (h.includes('id="kin-t"')) assert.match(h, /<a><span class="from"><\/span> <span class="stands"/, id);
  }
  const css = fs.readFileSync(path.join(root, 'src/styles/product.css'), 'utf8'), phone = css.match(/@container page \(max-width: 59\.99rem\) \{(.*)\}/)[1], row = (s) => Number(phone.match(new RegExp('\\' + s + ' \\{ grid-(?:row|area): (\\d)'))[1]); // the box of words begins in row 3 of the page, so its row 2 is the page's 4
  assert.equal(row('.thing'), 5); assert.ok(row('.act') + 2 < row('.thing') && row('.tell') + 2 > row('.thing')); assert.match(css, /--half: calc\(var\(--cw\) \/ 2\)/); assert.deepEqual([...css.matchAll(/\.stands \.card \{[^}]*--cw: ([^;]+);/g)].map((m) => m[1]), ['var(--half)'], 'at every width');
  assert.match(fs.readFileSync(path.join(root, 'public/js/product.js'), 'utf8'), /\$\('\.from', li\)\.textContent = \(r === next \? 'Next' : 'Also'\) \+ ' from ' \+ GAMES\[r\.gameId\]/);
});

test('ST-38 is not cut at its hyphen in the words of a set, and in a low window the button moves up', { skip }, () => {
  for (const id of ids) { const line = read(`shop/${id}/index.html`).match(/<p class="line">([^<]*)</)[1]; assert.doesNotMatch(line, /[A-Z]{2}-\d/, id); }
  assert.match(fs.readFileSync(path.join(root, 'src/styles/product.css'), 'utf8'), /@media \(max-height: 42rem\) \{ \.one \.title \{ padding: \.4rem 0; \} \.one \.title\.long \{ font-size: 7\.6cqi; \}.* \.boxed\.alone \.title\.long \{ font-size: 6\.1cqi; \}/, 'a long title gives back what its open lines take');
});

test('the one box a photo shows is known, so another one is not asked for under it', () => {
  assert.deepEqual(Object.fromEntries(productReleases().filter((r) => r.product).map((r) => [r.id, setsData[r.id].photo])), { 'mtg-star-trek': 'trk-bundle', 'pokemon-delta-reign': 'me06-etb', 'one-piece-st37-38': 'st-37' });
  for (const r of productReleases()) assert.ok(r.product ? setsData[r.id].photo in setsData[r.id].boxes : !setsData[r.id].photo, r.id);
});

// hold.js on a page of nothing but what it touches.
function held(search) {
  const cls = new Set(), add = (c) => cls.add(c), photo = { remove() { card.photo = false; } }, card = { photo: true, className: 'card ink-blue boxcard wide', dataset: { card: 'x' }, cloneNode() { return card; }, querySelector: (s) => (s !== '.cut-out' ? { setAttribute(k, v) { card[k] = v; } } : card.photo ? photo : null) };
  const h = { textContent: 'Tell us what you are after', dataset: {}, replaceChildren(...n) { h.now = n.map((x) => x.textContent ?? x); } }, li = { dataset: {}, append() {} };
  const history = { scrollRestoration: 'auto' }, document = { documentElement: { classList: { add, toggle: (c, on) => (on ? add(c) : cls.delete(c)) } }, getElementById: (id) => (id === 'want-h' ? h : { textContent: JSON.stringify(setsData) }), createElement: (t) => (t === 'li' ? li : {}), querySelector: () => ({ cloneNode: () => card, append() {} }) };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'public/js/hold.js'), 'utf8'), { document, history, location: { search }, URLSearchParams, CSS: { escape: (s) => s } }); return { stay: history.scrollRestoration, head: h.now, was: h.dataset.was, cls: [...cls].sort().join(' '), photo: card.photo, card: card.className, ...(card.href && { art: card.viewBox + card.href }) };
}
test('Shop on a large screen: the list stands beside game, name and email; a set asked for has no list and keeps one column', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles/shop.css'), 'utf8'), wide = css.slice(css.indexOf('(min-width: 94rem)')); assert.match(css, /\(min-width: 94rem\)/);
  assert.match(wide, /html:not\(\.short\) \.pad \.needs-js \{ display: grid;/); assert.match(wide, /\.ruled \{ grid-area: 1 \/ 1 \/ 12;/);
  assert.match(wide, /\.pad \.ruled textarea \{ field-sizing: fixed; max-height: none; resize: none; \}/, 'as tall as its row, so the help line stays right under it when a refusal makes the other column longer; no handle, or it hangs alone again');
  assert.match(wide, /\.pad #which \{ grid-column: 1; \} \.which \.pad \.ruled \{ grid-row-start: 2; \}/, '"Which one?" stands over the list, as it does in the page: the Tab key goes down one column, then the other');
});
test('"Write another list" puts the cursor in the list: "Which one?" stands before it, out of sight and without a name', needsBuild, () => {
  const form = html('shop/index.html').match(/<form[^>]*id="request"[\s\S]*?<\/form>/)[0]; assert.doesNotMatch(form.match(/<select id="f-which"[^>]*>/)[0], /name=/); assert.match(form.match(/<(?:input|select|textarea)[^>]* name="[^>]*>/)[0], /id="f-cards"/);
  assert.match(fs.readFileSync(path.join(root, 'public/js/forms.js'), 'utf8'), /again\(\); form\.querySelector\('\.field \[name\]:not\(\[type=radio\]\)'\)\.focus\(\);/);
});
test('a set asked for: its name on a second line, only what we do not know is asked, and no photo of another box', () => {
  const was = 'Tell us what you are after', whole = 'card ink-blue boxcard wide';
  assert.deepEqual(held('?hold=mtg-star-trek'), { stay: 'manual', head: ['Ask us to hold ', 'Star Trek'], was, cls: 'short which', photo: true, card: whole });
  assert.deepEqual(held('?hold=mtg-star-trek&box=trk-bundle'), { stay: 'manual', head: ['Ask us to hold ', 'Star Trek Bundle'], was, cls: 'short', photo: true, card: whole });
  assert.deepEqual(held('?hold=mtg-star-trek&box=trk-collector-booster-box'), { stay: 'manual', head: ['Ask us to hold ', 'Star Trek Collector Booster Box'], was, cls: 'short', photo: false, card: 'card ink-blue nopic unboxed', art: '0 0 340 490/img/art.svg#s-planet' });
  assert.equal(held('?hold=one-piece-st37-38&box=st-38').art, '0 0 340 490/img/art.svg#s-decks', 'both drawn boxes, not the rays that stand behind the photo'); assert.equal(held('?hold=one-piece-st37-38&box=st-37').art, undefined);
  for (const q of ['', '?hold=nothing', '?hold=constructor']) assert.deepEqual(held(q), { stay: 'auto', head: undefined, was: undefined, cls: '', photo: true, card: whole }, q);
});

test('the form for a set: hold.js right above it, one line opens the list and the game, and a hold on Shop is a step that Back undoes', { skip }, () => {
  const h = html('shop/index.html'), js = fs.readFileSync(path.join(root, 'public/js/shop.js'), 'utf8'), css = fs.readFileSync(path.join(root, 'src/styles/shop.css'), 'utf8');
  const at = ['id="want-h"', 'id="sets-data"', 'src="/js/hold.js"', 'id="request"', 'id="f-which"', '<p class="add"><button class="all" type="button">Add something else</button></p>', 'id="f-cards"', 'id="f-game"', 'id="f-name"'].map((s) => h.indexOf(s)); assert.ok(at.every((n, i) => n > (at[i - 1] ?? 0)), String(at));
  assert.match(css, /#which, \.add \{ display: none; \}/); assert.match(css, /\.short :is\(\.ruled, \.ruled \+ \.field\) \{ display: none; \}/); assert.match(js, /classList\.toggle\('short', lines\.value\.trim\(\) === s\.line\)/, 'only while our line is the only one'); assert.match(js, /\$\('\.add button'\)\.addEventListener\('click', \(\) => swap\(\(\) => \{ page\.classList\.remove\('short'\); lines\.focus\(\)/);
  assert.match(js, /requestAnimationFrame\(\(\) => \{ a\.focus\(\{ preventScroll: true \}\); scrollTo\(\{ top: scrollY \+ a\.getBoundingClientRect\(\)\.top - state\.y, behavior: 'instant' \}\); \}\)/, 'after the browser went to the #word in the address: it takes the focus away');
  assert.match(css, /\.js\.asks \{ scrollbar-gutter: stable; \} \.js\.asks \.foot-bar \{ visibility: hidden; \}/, 'nothing jumps when the shelves come in');
  assert.match(js, /WORDS = \[head\.dataset\.was \?\? head\.textContent/, '"Ask for another" brings the first heading back');
});

// The part of shop.js that asks for a set, run on a page of nothing but what it touches, with a history of its own. again: the page is read again where it stands.
function shop(at = '/shop/', entries = [{ url: 'https://x' + at, state: null }], i = 0) {
  const js = fs.readFileSync(path.join(root, 'public/js/shop.js'), 'utf8'), code = js.match(/function add\(text\).*/)[0] + '\n' + js.slice(js.indexOf("const form = $('#request')"), js.indexOf('drawStock(); fresh')) + "\nif (url.has('hold')) hold(url.get('hold'), url.get('box'));";
  const node = () => ({ value: '', hidden: false, dataset: {}, options: [{}], on: {}, addEventListener(t, f) { (this.on[t] ??= []).push(f); }, dispatchEvent(e) { for (const f of this.on[e.type] ?? []) f(e); }, replaceChildren(...kids) { this.kids = kids; }, setSelectionRange() {}, focus() {}, setAttribute() {} });
  const nodes = {}, $ = (s) => (s.startsWith('.shelves') ? null : (nodes[s] ??= node())), cls = new Set(), page = { classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } }, listen = {}, doc = {}, location = { get href() { return entries[i].url; }, get search() { return new URL(entries[i].url).search; } };
  const history = { get state() { return entries[i].state; }, replaceState(s) { entries[i].state = s; }, pushState(s, _, u) { entries.splice(++i, 99, { url: u, state: s }); } }, link = (id) => ({ href: 'https://x' + holdHref(id), focus() {}, getBoundingClientRect: () => ({ top: 300 }) }), sent = {}, moves = [], frames = [];
  const world = { swap: (f) => f(), news: (f) => f(), $, $$: () => ids.map(link), page, inUse: () => false, land() { world.aim = (how) => moves.push('form ' + how); }, el: (tag, cls, textContent) => ({ ...node(), textContent }), HOLD: 'Hold one: ', GAMES, rows: releases, sets: setsData, startForm(f, o) { sent.reset = o.reset; }, url: new URLSearchParams(location.search), location, history, CSS: { escape: String }, URL, URLSearchParams, Event: class { constructor(type) { this.type = type; } }, document: { addEventListener(t, f) { doc[t] = f; } }, addEventListener(t, f) { listen[t] = f; }, requestAnimationFrame(f) { frames.push(f); }, scrollY: 0, scrollTo() { moves.push('shelf'); }, scrollBy() { moves.push('aside'); }, aim: null };
  vm.runInNewContext(code, world);
  const [lines, game, which] = ['#f-cards', '#f-game', '#f-which'].map($);
  return { lines, game, get name() { return $('#want-h').kids?.at(-1).textContent; }, press(id) { const a = link(id); doc.click({ target: { closest: () => a }, preventDefault() {} }); }, go(n) { i += n; listen.popstate({ state: entries[i].state }); }, pick(b) { which.value = b; which.dispatchEvent({ type: 'change' }); }, send() { $('#request').hidden = true; $('#request-sent').hidden = false; }, another() { $('#request').hidden = false; $('#request-sent').hidden = true; lines.value = game.value = ''; sent.reset(); },
    frame() { moves.length = 0; for (const f of frames.splice(0)) f(); return moves.join(', '); },
    again: () => shop(at, entries, i), get now() { return [lines.value.replaceAll('Hold one: ', ''), game.value, [...cls].sort().join(' '), which.value].join(' | '); } };
}
test('the heading names the set just asked for, also one that stood in the list before', () => {
  const s = shop(); s.press('mtg-star-trek'); assert.equal(s.name, 'Star Trek'); s.pick('trk-scene-box'); s.press('pokemon-delta-reign'); assert.match(s.name, /Delta Reign/);
  s.press('mtg-star-trek'); assert.equal(s.name, 'Star Trek Scene Box'); s.press('one-piece-eb06'); s.go(-1); assert.equal(s.name, 'Star Trek Scene Box', 'and after Back');
});
const TREK = 'Magic, Star Trek, not sure which one', BLUE = 'One Piece, Extra Booster EB-06: East Blue';
test('Back after a second hold gives the first one back whole: its line, its question with the answer, its game, the short form', () => {
  const s = shop(); s.press('mtg-star-trek'); const first = s.now; assert.equal(first, TREK + ' | magic | short which | ');
  s.press('one-piece-eb06'); assert.equal(s.now, TREK + '\n' + BLUE + ' | other |  | '); s.go(-1); assert.equal(s.now, first); s.go(-1); assert.equal(s.now, ' |  |  | ');
  s.press('mtg-star-trek'); s.pick('trk-bundle'); s.press('one-piece-eb06'); s.go(-1); assert.equal(s.now, 'Star Trek Bundle | magic | short which | trk-bundle');
  const from = shop(holdHref('mtg-star-trek')); from.press('riftbound-legacy'); from.go(-1); assert.equal(from.now, first, 'who came from the page of the set');
  const own = shop(); own.lines.value = 'Pikachu'; own.game.value = 'pokemon'; own.press('mtg-star-trek'); assert.match(own.now, /\| other \|/); own.go(-1); assert.equal(own.now, 'Pikachu | pokemon |  | ', 'the game the visitor picked');
});
test('Forward goes through every request, one by one or both at once, also when the page was read again', () => {
  const s = shop(), both = TREK + '\n' + BLUE + ' | other |  | ', first = TREK + ' | magic | short which | '; s.press('mtg-star-trek'); s.press('one-piece-eb06');
  s.go(-1); s.go(-1); s.go(1); assert.equal(s.now, first); s.go(1); assert.equal(s.now, both); s.go(-2); assert.equal(s.now, ' |  |  | '); s.go(2); assert.equal(s.now, both);
  const r = s.again(); assert.equal(r.now, BLUE + ' | one-piece | short | '); r.go(-1); assert.equal(r.now, first); r.go(-1); assert.equal(r.now, ' |  |  | '); r.go(1); r.go(1); assert.equal(r.now, both);
});
test('Forward ends at the form, also when the browser glides back to the shelf where the next press was made', () => {
  const s = shop(); for (const id of ['mtg-star-trek', 'pokemon-delta-reign', 'mtg-star-trek']) s.press(id); for (const n of [-1, -1, -1]) { s.go(n); assert.equal(s.frame(), 'shelf'); }
  for (const n of [1, 1, 1]) { s.go(n); assert.equal(s.frame(), 'aside, form instant'); }
});
test('a line the visitor changed stays on Back, and Forward does not ask for the set a second time; what was sent is not sent again', () => {
  const s = shop(); s.press('mtg-star-trek'); s.lines.value += ' foil please'; s.go(-1); s.go(1); assert.equal(s.lines.value, 'Hold one: ' + TREK + ' foil please'); s.lines.value = ''; s.go(-1); s.go(1); assert.equal(s.lines.value, 'Hold one: ' + TREK, 'an empty list gets our line');
  const t = shop(); t.press('mtg-star-trek'); t.send(); t.press('one-piece-eb06'); assert.equal(t.now, BLUE + ' | one-piece | short | '); t.send(); t.go(-1); assert.equal(t.lines.value, 'Hold one: ' + BLUE, 'Back leaves alone what was sent');
  const u = shop(); u.press('mtg-star-trek'); u.press('one-piece-eb06'); u.another(); u.go(-1); assert.equal(u.lines.value, '');
});
test('the same set again is the same request, also after its question was answered; Forward brings the answer back', () => {
  const s = shop(), one = 'Star Trek Bundle | magic | short which | trk-bundle'; s.press('mtg-star-trek'); s.pick('trk-bundle'); s.press('mtg-star-trek'); assert.equal(s.now, one); s.go(-1); assert.equal(s.now, one, 'the first press still asks for it');
  const t = shop(), both = 'Star Trek Bundle\n' + BLUE + ' | other |  | '; t.press('mtg-star-trek'); t.pick('trk-bundle'); t.press('one-piece-eb06'); t.go(-2); assert.equal(t.now, ' |  |  | '); t.go(1); assert.equal(t.now, one); t.go(1); assert.equal(t.now, both); t.go(-2); t.go(2); assert.equal(t.now, both);
});

test('the ledge has the height of the smaller cards before they come, or the set\'s own card jumps', () => {
  assert.match(fs.readFileSync(path.join(root, 'src/styles/product.css'), 'utf8'), /@container page \(min-width: 60rem\) \{[^@]*\n  \.kin \{ grid-area: 2 \/ 2;[^}]*min-height: calc\(5\.2cqi \+ 10\.1rem \+ \.7 \* var\(--cw\)\);/);
});
