// The tests with sets by name and fixed days read sets-2026-12.json, the ten sets of December 2026. It is frozen: who adds a set to releases.json, or takes an old one out, changes no expected list here. Do not update it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ten from './sets-2026-12.json' with { type: 'json' };
import { zoned } from '../src/lib/hours.js';
import { isOut, isStale, preOf, shownReleases, fmtDate } from '../src/lib/releases.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = JSON.parse(fs.readFileSync(path.join(root, 'src/data/releases.json'), 'utf8'));
const TZ = 'America/New_York';

test('status: out now on and after the release day, coming before', () => {
  assert.ok(isOut('2026-11-13', '2026-11-13') && isOut('2026-11-13', '2026-11-20') && !isOut('2027-02-06', '2026-11-20'));
  assert.equal(fmtDate('2027-02-06', '2026-11-20'), 'Feb 6, 2027');
  assert.equal(fmtDate('2026-11-06', '2026-11-20'), 'Nov 6');
});

test('prerelease: said from the first news through the last day before release, also on the day itself; never once the set is out', () => {
  const r = ten.find((x) => x.id === 'mtg-nauctis'), on = (t) => preOf(r, t);
  assert.deepEqual(['2027-01-28', '2027-01-29', '2027-02-04', '2027-02-05'].map(on), ['2027-01-29', '2027-01-29', '2027-01-29', null]);
  assert.equal(preOf({ releaseDate: '2027-02-05', prereleaseDate: null }, '2027-01-29'), null);
  for (const f of ['stage', 'product']) assert.doesNotMatch(fs.readFileSync(path.join(root, `public/js/${f}.js`), 'utf8'), /prereleaseDate/, f + '.js asks preOf');
});

test('status: too old after 90 days, kept at exactly 90', () => {
  assert.equal(isStale('2026-08-22', '2026-11-20'), false);
  assert.equal(isStale('2026-08-21', '2026-11-20'), true);
  assert.deepEqual(shownReleases([{ releaseDate: '2026-01-01' }, { releaseDate: '2027-01-01' }, { releaseDate: '2026-11-13' }], '2026-11-20').map((r) => r.releaseDate), ['2026-11-13', '2027-01-01']);
});

test('status: real data, fixed build days: Star Trek is shown through Feb 11 2027 (day 90) and gone from Feb 12', () => {
  const ids = (t) => shownReleases(ten, t).map((r) => r.id);
  assert.ok(ids('2026-11-20').includes('mtg-star-trek'));
  assert.ok(ids('2027-02-11').includes('mtg-star-trek'));
  assert.ok(!ids('2027-02-12').includes('mtg-star-trek'));
  assert.ok(!ids('2027-02-20').includes('mtg-star-trek')); // a build on 2027-02-20 does not advertise Star Trek as new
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
  assert.equal(isOut('2026-11-14', zoned(TZ, new Date('2026-11-14T05:00:00Z')).date), true);
});

// How near a large picture is to a small one once it is as small: dB, higher is nearer.
const alike = async (sharp, large, small, grey) => {
  const at = (f) => sharp(path.join(root, 'public', f)), { width, height } = await at(small).metadata();
  const [a, b] = await Promise.all([large, small].map((f) => at(f).resize({ width, height, fit: 'fill', kernel: 'cubic', fastShrinkOnLoad: false }).flatten({ background: '#808080' }).greyscale(grey).raw().toBuffer()));
  return 10 * Math.log10(255 ** 2 / (a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length));
};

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
      // Wider than the file we were given: only when it shrinks back to that same picture (tools/enlarge.py, D53). The AI-redrawn boxes the owner turned down measured 20 to 26 without colour, ours 36 and more. It cannot see small things drawn in between: look at the faces and the print.
      const own = p.webp.find(([, w]) => w === p.fileWidth)?.[0]; assert.ok(own || p.width < p.fileWidth, r.id + ': the picture as wide as in the file we were given is missing');
      let big = { width: 0 };
      for (const [f, w] of p.webp) {
        const m = await sharp(path.join(root, 'public', f)).metadata(); // throws when the file is missing
        assert.equal(m.width, w, f);
        if (m.width > big.width) big = m;
        if (w > p.fileWidth) assert.ok(await alike(sharp, f, own, true) > 34 && await alike(sharp, f, own, false) > 30, f + ' is not the same picture as ' + own);
      }
      assert.deepEqual([p.width, p.height], [big.width, big.height], r.id);
    }
  }
});

test('Home: every button in New and next names the set, never the game, and each name stands there once', () => {
  assert.match(fs.readFileSync(path.join(root, 'public/js/stage.js'), 'utf8'), /r\.tab \?\? r\.headline\.split\(': '\)\.pop\(\)/);
  const tabs = rel.map((r) => r.tab ?? r.headline.split(': ').pop()); for (const [i, r] of rel.entries()) assert.ok(!r.game.includes(tabs[i]) && tabs[i] !== r.headline, r.id + ': ' + tabs[i]);
  assert.equal(new Set(tabs).size, rel.length);
  const SAYS = { 'one-piece-st37-38': 'Starter decks', 'hololive-diva-fever': 'Diva Fever', 'mtg-star-trek': 'Star Trek', 'pokemon-delta-reign': 'Delta Reign', 'riftbound-legacy': 'Legacy', 'hololive-volume-vortex': 'Volume Vortex' }; for (const [i, r] of rel.entries()) assert.equal(tabs[i], SAYS[r.id] ?? tabs[i]);
});

test('CSP: a frame can only be the spam check, and scripts come from here or from it', () => {
  const csp = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8').match(/Content-Security-Policy:\s*(.+)/)[1];
  assert.equal(csp.match(/frame-src ([^;]*)/)[1], 'https://challenges.cloudflare.com');
  assert.equal(csp.match(/script-src ([^;]*)/)[1], "'self' https://challenges.cloudflare.com");
});

test('releases.json: TCG sets only, each with a theme (star-trek, or the game id for a generic set)', () => {
  const games = ['magic', 'pokemon', 'one-piece', 'riftbound', 'hololive', 'lorcana'];
  for (const r of rel) {
    assert.ok(games.includes(r.gameId), r.id);
    assert.equal(r.theme, r.id === 'mtg-star-trek' ? 'star-trek' : r.gameId, r.id);
  }
});

test('15c: one card for a set wherever it stands: no key art on it, and our drawing in sight only behind a wide box, so no drawn box stands beside the real one', async () => {
  globalThis.document ??= { getElementById: () => null }; const { releaseArt, releaseKind } = await import('../public/js/releases.js'), of = (id) => ten.find((r) => r.id === id);
  assert.deepEqual(['mtg-star-trek', 'one-piece-st37-38', 'pokemon-delta-reign', 'riftbound-legacy', 'hololive-volume-vortex'].map((id) => [releaseKind(of(id)), releaseArt(of(id))].join(', ')),
    ['boxcard wide, s-planet', 'boxcard tall rays, g-rays', 'boxcard rays, g-rays', 'nopic, s-rift', 'nopic rays, o-mic']);
  const f = fs.readFileSync(path.join(root, 'src/components/SetCard.astro'), 'utf8'); assert.doesNotMatch(f, /\br\.image|photo/); assert.match(f, /releaseKind\(r\)/); assert.match(f, /releaseArt\(r\)/);
});

test('a set\'s card never has the ink it stands on, its words read at 4.5 to 1, and Shop, the set\'s page and the stage use those two inks', async () => {
  const { gameInk, releaseInk } = await import('../public/js/art.js'), css = fs.readFileSync(path.join(root, 'src/styles/site.css'), 'utf8'), hex = (sel, v) => css.match(new RegExp(sel + ' \\{[^}]*' + v + ': (#\\w{6})'))[1];
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };
  for (const r of [...rel, ...ten, { id: 'new', gameId: 'lorcana' }]) {
    const ink = releaseInk(r), g = hex('\\.ink-' + ink, '--g'); assert.notEqual(g, hex('\\.ink-' + gameInk(r.gameId), '--g'), r.id);
    assert.ok(ratio(g, ink === 'night' ? '#f4eee0' : '#16130f') >= 4.5, r.id + ' on ' + ink);
  }
  assert.match(css, /\.ink-night \.idx \{ color: var\(--bone\); --k: var\(--bone\); \}/, 'date and mark are paper on night');
  assert.match(fs.readFileSync(path.join(root, 'public/js/stage.js'), 'utf8'), /gameInk\(r\.gameId\)/); assert.match(fs.readFileSync(path.join(root, 'src/components/SetCard.astro'), 'utf8'), /releaseInk\(r\)/);
});
