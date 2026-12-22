import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import releases from '../src/data/releases.json' with { type: 'json' };
import contents from '../src/data/product-contents.json' with { type: 'json' };
import { copyFor, boxLine, productReleases, productsFor, D4 } from '../src/lib/product.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const skip = !fs.existsSync(path.join(dist, 'shop', productReleases()[0].id)) && 'no product page is built yet (order 10 adds them)';
const read = (f) => fs.readFileSync(path.join(dist, f), 'utf8');
const ids = productReleases().map((r) => r.id);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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
  assert.deepEqual(productsFor('hololive-diva-fever'), { shown: [], hidden: 0 });
});

test('every confirmed release has a page, singles is never emitted, and the sitemap lists them', { skip }, () => {
  assert.ok(!ids.includes('singles'));
  assert.ok(!fs.existsSync(path.join(dist, 'shop', 'singles')));
  const site = read('sitemap.xml');
  for (const id of ids) { assert.ok(fs.existsSync(path.join(dist, 'shop', id, 'index.html')), id); assert.match(site, new RegExp(`<loc>[^<]*/shop/${id}/</loc>`)); }
});

test('contents lists match product-contents.json: Confirmed rows only, verbatim (the two "not stated" lines use the writer rewrites)', { skip }, () => {
  for (const id of ids) {
    const h = text(read(`shop/${id}/index.html`));
    const rows = contents[id].products;
    for (const p of rows.filter((x) => x.certainty === 'Confirmed')) {
      assert.ok(h.includes(esc(p.name).replace(/&#39;/g, "'")) || h.includes(p.name.replace(/&/g, '&amp;')) || h.includes(p.name), `${id}: name ${p.name}`);
      for (const l of p.contents) assert.ok(h.includes(boxLine(l)), `${id}: ${l}`);
    }
    for (const p of rows.filter((x) => x.certainty !== 'Confirmed')) { assert.ok(!h.includes(p.name), `${id}: Likely row shown: ${p.name}`); assert.doesNotMatch(h, /not stated/); }
  }
  assert.ok(D4 === 'Contents not announced yet');
});

test('no price on a product page: no "$", no msrp, and its data claims no offer', { skip }, () => {
  for (const id of ids) {
    const h = read(`shop/${id}/index.html`), main = h.slice(h.indexOf('<main'), h.indexOf('</main>'));
    assert.doesNotMatch(main, /\$\d|\$\s?\d|msrp/i, id);
    assert.doesNotMatch(h, /"offers"|"price"|availability/i, `${id} JSON-LD must not claim an offer`);
    assert.match(h, /"@type":"Product"/);
  }
});
