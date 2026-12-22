import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zoned } from '../src/lib/hours.js';
import { releaseLabel, dateLine, isOut, isStale, shownReleases, fmtDate } from '../src/lib/releases.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = JSON.parse(fs.readFileSync(path.join(root, 'src/data/releases.json'), 'utf8'));
const TZ = 'America/New_York';

test('status: out now on and after the release day, coming before', () => {
  assert.equal(releaseLabel('2026-11-13', '2026-11-13'), 'Out now');
  assert.equal(releaseLabel('2026-11-13', '2026-11-20'), 'Out now');
  assert.equal(releaseLabel('2027-02-06', '2026-11-20'), 'Coming soon');
  assert.equal(dateLine('2027-02-06', '2026-11-20'), 'In store Feb 6, 2027');
  assert.equal(dateLine('2026-11-06', '2026-11-20'), 'Released Nov 6');
  assert.equal(fmtDate('2026-11-06', '2026-11-20'), 'Nov 6');
});

test('status: too old after 90 days, kept at exactly 90', () => {
  assert.equal(isStale('2026-08-22', '2026-11-20'), false);
  assert.equal(isStale('2026-08-21', '2026-11-20'), true);
  assert.deepEqual(shownReleases([{ releaseDate: '2026-01-01' }, { releaseDate: '2027-01-01' }, { releaseDate: '2026-11-13' }], '2026-11-20').map((r) => r.releaseDate), ['2026-11-13', '2027-01-01']);
});

test('status: real data, fixed build days: Star Trek is shown through Feb 11 2027 (day 90) and gone from Feb 12', () => {
  const ids = (t) => shownReleases(rel, t).map((r) => r.id);
  assert.ok(ids('2026-11-20').includes('mtg-star-trek'));
  assert.ok(ids('2027-02-11').includes('mtg-star-trek'));
  assert.ok(!ids('2027-02-12').includes('mtg-star-trek'));
  assert.ok(!ids('2027-02-20').includes('mtg-star-trek')); // a build on 2027-02-20 does not advertise Star Trek as new
  assert.equal(releaseLabel('2026-11-13', '2027-02-20'), 'Out now');
  assert.deepEqual(ids('2027-02-20'), ['mtg-nauctis', 'riftbound-legacy', 'hololive-bouncer-bound', 'one-piece-eb06', 'one-piece-st37-38', 'one-piece-op19', 'hololive-volume-vortex']); // out first, then coming by date
  assert.equal(ids('2027-08-01').length, 0); // everything old: the section hides, no crash
});

test('status: any build day leaves a featured set with a publisher image (the component never indexes a drawn panel)', () => {
  for (let d = Date.UTC(2026, 10, 1); d < Date.UTC(2027, 8, 1); d += 864e5) {
    const t = new Date(d).toISOString().slice(0, 10), rows = shownReleases(rel, t);
    const feat = rows.find((r) => r.id === 'mtg-star-trek') ?? rows.find((r) => r.image);
    if (rows.some((r) => r.image)) assert.ok(feat?.image, t);
  }
});

test('status: "today" is the New York day, not UTC', () => {
  // 2026-11-14 03:00 UTC is still Nov 13, 10pm in New York: a Nov 14 release is not out yet.
  const today = zoned(TZ, new Date('2026-11-14T03:00:00Z')).date;
  assert.equal(today, '2026-11-13');
  assert.equal(isOut('2026-11-14', today), false);
  assert.equal(releaseLabel('2026-11-14', today), 'Coming soon');
  assert.equal(releaseLabel('2026-11-14', zoned(TZ, new Date('2026-11-14T05:00:00Z')).date), 'Out now');
});

test('releases.json: only Confirmed rows (an ad states its date as fact, so a Likely date never ships); every picture is a real file of the stated size with a credit and source; no picture is fine', async () => {
  const { default: sharp } = await import('sharp');
  assert.ok(rel.length >= 4);
  for (const r of rel) {
    assert.match(r.certainty, /^Confirmed/, r.id);
    if (!r.image) assert.equal(r.credit, '', r.id);
    for (const [p, from] of [[r.image, r], [r.product, r.product]]) {
      if (!p) continue;
      assert.match(from.credit, /^Image: /, r.id); assert.match(from.sourceUrl, /^https:\/\//, r.id);
      assert.ok(p.webp.length, r.id);
      let big = { width: 0 };
      for (const [f, w] of p.webp) {
        const m = await sharp(path.join(root, 'public', f)).metadata(); // throws when the file is missing
        assert.equal(m.width, w, f);
        if (m.width > big.width) big = m;
      }
      assert.deepEqual([p.width, p.height], [big.width, big.height], r.id);
    }
  }
});

test('CSP: frame-src allows instagram.com and script-src does not change', () => {
  const csp = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8').match(/Content-Security-Policy:\s*(.+)/)[1];
  assert.match(csp, /frame-src [^;]*https:\/\/www\.instagram\.com/);
  assert.match(csp, /script-src 'self' https:\/\/challenges\.cloudflare\.com;/);
  assert.doesNotMatch(csp.match(/script-src[^;]*/)[0], /instagram/);
  assert.equal(csp.match(/frame-src ([^;]*)/)[1], 'https://challenges.cloudflare.com https://www.instagram.com'); // no wildcard, no extra host
  assert.doesNotMatch(csp.replace(/frame-src [^;]*/, ''), /instagram/); // not in connect-src, img-src or default-src either
});

test('releases.json: TCG sets only, each with a theme (star-trek, or the game id for a generic set)', () => {
  const games = ['magic', 'pokemon', 'one-piece', 'riftbound', 'hololive', 'lorcana'];
  for (const r of rel) {
    assert.ok(games.includes(r.gameId), r.id);
    assert.equal(r.theme, r.id === 'mtg-star-trek' ? 'star-trek' : r.gameId, r.id);
  }
});
