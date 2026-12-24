// What every built page must have, asked of the pages that exist (built.mjs). Headings on the page as drawn: tools/a11y-check.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import store from '../src/data/store.json' with { type: 'json' };
import events from '../src/data/events.json' with { type: 'json' };
import { LOGO, SITE_URL, TURNSTILE_SITE_KEY } from '../src/lib/site.js';
import { dist, html, needsBuild, pages, ranOn, read, urlOf } from './built.mjs';

const each = (name, f) => test(name, needsBuild, (t) => { ranOn(t); for (const p of pages) f(html(p), p); });
const drawn = (h) => h.replace(/<template\b[\s\S]*?<\/template>/g, ''); // a template is filled in by a script, not shown
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
const tag = (h, re) => h.match(re)?.[1];
const isPublic = (h) => !/<meta name="robots" content="noindex"/.test(h);

each('one h1, it comes first, no heading level is skipped, and no heading starts with "The"', (h, p) => {
  const hs = [...drawn(h).matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)], lv = hs.map((m) => +m[1]);
  assert.equal(lv[0], 1, p); assert.equal(lv.filter((n) => n === 1).length, 1, p);
  lv.forEach((n, i) => assert.ok(!i || n <= lv[i - 1] + 1, `${p}: h${lv[i - 1]} to h${n}`));
  for (const m of hs) assert.doesNotMatch(text(m[2]).trim(), /^The\s/, p);
});

each('every nav has a name, every table a caption, ids are unique and every id that is pointed at exists', (h, p) => {
  const s = drawn(h), ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const m of s.matchAll(/<nav\b[^>]*>/g)) assert.match(m[0], /aria-label(ledby)?="[^"]/, p);
  for (const m of s.matchAll(/<table\b[\s\S]*?<\/table>/g)) assert.match(m[0], /<caption\b[^>]*>[^<]/, p);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], p);
  for (const m of s.matchAll(/\s(?:aria-(?:labelledby|describedby|controls)|for)="([^"]+)"|\shref="#([^"]+)"/g)) for (const id of (m[1] ?? m[2]).split(' ')) assert.ok(ids.includes(id), `${p}: #${id}`);
});

each('no inline code: scripts are files or JSON data, no style blocks, style attributes or handlers', (h, p) => {
  const s = h.replace(/<script\b[^>]*type="application\/(?:ld\+)?json"[^>]*>[\s\S]*?<\/script>/g, '');
  for (const m of s.matchAll(/<script\b[^>]*>/g)) assert.match(m[0], /\ssrc="/, p);
  assert.doesNotMatch(s, /<style\b|\sstyle=|<[a-z][^>]*\son[a-z]+=/i, p);
});

// With a site key the spam check's script is the one exception; turnstile.test.mjs says on which pages it may stand.
const SPAM = TURNSTILE_SITE_KEY && '<script defer src="https://challenges.cloudflare.com/turnstile/v0/api.js">';
each('nothing on a page loads from another host, Instagram included', (h, p) => {
  for (const m of h.matchAll(/<(?:script|img|source|iframe|video|audio|embed|object)\b[^>]*>|<link\b(?![^>]*rel="canonical")[^>]*>/g)) if (m[0] !== SPAM) assert.doesNotMatch(m[0], /=["']?(?:https?:)?\/\//, p);
});

test('title and description: there, unique, within what a search result shows', needsBuild, (t) => {
  ranOn(t);
  const all = pages.map((p) => ({ p, title: text(tag(html(p), /<title>([^<]*)<\/title>/) ?? ''), desc: text(tag(html(p), /<meta name="description" content="([^"]*)"/) ?? '') }));
  for (const m of all) { assert.ok(m.title.length > 10 && m.title.length <= 70, `${m.p}: title ${m.title.length}`); assert.ok(m.desc.length >= 60 && m.desc.length <= 160, `${m.p}: description ${m.desc.length}`); }
  for (const k of ['title', 'desc']) assert.equal(new Set(all.map((m) => m[k])).size, all.length, k + ' unique');
});

each('canonical, Open Graph and Twitter tags say the page, its title and description; a noindex page has no canonical', (h, p) => {
  if (!isPublic(h)) return assert.doesNotMatch(h, /rel="canonical"/, p);
  const url = SITE_URL + urlOf(p), title = tag(h, /<title>([^<]*)<\/title>/), desc = tag(h, /<meta name="description" content="([^"]*)"/), img = SITE_URL + LOGO.path;
  assert.deepEqual([...h.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]), [url], p);
  const og = { title, description: desc, url, type: 'website', image: img, 'image:width': String(LOGO.width), 'image:height': String(LOGO.height) }, tw = { title, description: desc, image: img, card: 'summary' };
  for (const [k, v] of Object.entries(og)) assert.equal(tag(h, new RegExp(`<meta property="og:${k}" content="([^"]*)"`)), v, `${p} og:${k}`);
  for (const [k, v] of Object.entries(tw)) assert.equal(tag(h, new RegExp(`<meta name="twitter:${k}" content="([^"]*)"`)), v, `${p} twitter:${k}`);
  assert.ok(tag(h, /<meta property="og:image:alt" content="([^"]+)"/), p); assert.ok(fs.existsSync(path.join(dist, LOGO.path)), 'the picture ships');
});

each('Store data: valid JSON-LD with address, opening hours, links and picture, nothing that could close the block', (h, p) => {
  const raw = tag(h, /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/); assert.ok(raw && !raw.includes('<'), p);
  const ld = JSON.parse(raw); assert.equal(ld['@type'], 'Store'); assert.equal(ld.image, SITE_URL + LOGO.path);
  for (const k of ['streetAddress', 'addressLocality', 'addressRegion', 'postalCode']) assert.ok(ld.address[k], k);
  assert.equal(ld.openingHoursSpecification.length, store.hours.filter((x) => x.open).length || ld.openingHoursSpecification.length);
  for (const o of ld.openingHoursSpecification) { assert.match(o.dayOfWeek, /^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/); assert.match(o.opens + ' ' + o.closes, /^\d\d:\d\d \d\d:\d\d$/); }
  assert.ok(ld.sameAs.length && ld.sameAs.every((u) => /^https:\/\//.test(u)));
});

test('sitemap.xml lists every public page once; robots.txt blocks /api/ and names the sitemap', needsBuild, (t) => {
  const list = pages.filter((p) => isPublic(html(p))); ranOn(t, list);
  const locs = [...html('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs.sort(), list.map((p) => SITE_URL + urlOf(p)).sort());
  assert.match(html('robots.txt'), /^Disallow: \/api\/$/m); assert.ok(html('robots.txt').split('\n').includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
});

each('skip link first, the independence line and Privacy in the footer; nothing invented: no phone or email while unset, no price but a listed fee', (h, p) => {
  assert.ok(h.indexOf('class="skip"') < h.indexOf('<header'), p); const foot = h.slice(h.indexOf('<footer'));
  assert.match(foot, /independent shop\. It is not affiliated with, or endorsed by, the publishers/, p); assert.match(foot, /href="\/privacy\/"/, p);
  if (!store.phone) assert.doesNotMatch(h, /href="tel:|"telephone"/, p);
  if (!store.email) assert.doesNotMatch(h, /href="mailto:/, p);
  const fees = [...events.weekly, ...events.oneoffs].map((e) => '$' + e.fee);
  for (const [m] of text(h).matchAll(/\$\d+(?:\.\d\d)?/g)) assert.ok(fees.includes(m), `${p}: ${m}`);
});

test('one foot ends every page and leads on: address, the open line of the header, our four pages, then the links with equal gaps; it is a cut sheet, and no other row of links stands above it', needsBuild, (t) => {
  ranOn(t); const feet = new Set(pages.map((p) => html(p).match(/<footer[\s\S]*?<\/footer>/)[0])), css = read('src/styles/site.css'); assert.equal(feet.size, 1, 'the same on every page'); const [foot] = feet, { street, city, state, zip } = store.address;
  assert.ok(text(foot).includes(`${street}, ${city}, ${state} ${zip} Get directions `)); assert.ok(foot.includes(store.mapsUrl.replaceAll('&', '&amp;')) || foot.includes(store.mapsUrl)); assert.match(foot, /<p class="open-now">Open Wednesday to Sunday<\/p>/, 'shell.js writes every .open-now');
  assert.deepEqual([...foot.matchAll(/<a href="(\/[^"]*)"/g)].map((m) => m[1]), ['/events/', '/shop/', '/sell/', '/visit/', '/privacy/']);
  assert.match(css, /\.foot-bar \{[^}]*background: var\(--lamp\); clip-path: polygon\(/); assert.match(css, /\.foot-bar nav a \{[^}]*min-height: 3rem; padding: 0 1\.6rem 0 \.6rem; \}/, 'no gap and no least width: beside the X the gap was wider; less at the left, so the frame stays on the screen');
  assert.match(css, /\.foot-bar nav:first-child a \{ flex: 1 1 max\(40%, 9rem\);/, 'two and two, or one under the other: never three and one'); assert.match(css, /\.foot-bar nav:first-child a\):hover \{ text-decoration-line: underline;/, 'the large words answer the mouse');
  assert.match(css, /\.foot-bar \.all \{ margin: \.4rem 0; \}/, 'the frame of "Get directions" lies clear of the address and the hours');
  for (const p of pages.filter((p) => /^(sell|shop)\//.test(p))) assert.doesNotMatch(html(p), /ways-on|after-slip|>Hours and directions<|>See the shop</i, p);
});
test('Shop: under the search field one word leads to each shelf and to the counter; a shelf without a set has none', needsBuild, () => {
  const h = html('shop/index.html'), row = h.match(/<\/form>\s*<nav class="picks" aria-label="Shelves">(.*?)<\/nav>/)[1], links = [...row.matchAll(/<a href="#([\w-]+)"( hidden)?>([^<]+)<\/a>/g)];
  assert.deepEqual(links.map((m) => m[3]), ['Magic', 'Pokemon', 'One Piece', 'Riftbound', 'Hololive', 'At the counter']);
  for (const [, id, hidden] of links) assert.equal(!!hidden, / hidden(?:[ =>]|$)/.test(h.match(new RegExp('<section [^>]*id="' + id + '"[^>]*>'))[0]), id);
  assert.match(read('public/js/shop.js'), /shelf\.hidden = \$\('\.picks \[href="#' \+ shelf\.id \+ '"\]'\)\.hidden = !list\.length;/, 'and so on the day it is read');
});

// The Worker reads these names; a page may lay its form out as it likes.
const FIELDS = { buylist: ['cards', 'payout', 'name', 'email', 'website'], contact: ['name', 'email', 'message', 'website'],
  request: ['cards', 'game', 'name', 'email', 'website'], signup: ['event_id', 'people', 'name', 'email', 'players_note', 'website'] };
test('forms: every field has a label, and the names the Worker reads are there', needsBuild, (t) => {
  const forms = pages.flatMap((p) => [...html(p).matchAll(/<form\b[^>]*action="\/api\/(\w+)"[\s\S]*?<\/form>/g)].map((m) => ({ p, name: m[1], s: m[0] })));
  if (!forms.length) return t.skip('no built page has a form yet (orders 09 to 11 add them)');
  ranOn(t, [...new Set(forms.map((f) => f.p))]);
  for (const { p, name, s } of forms) {
    for (const n of FIELDS[name]) assert.ok(s.includes(`name="${n}"`), `${p} ${name}: ${n}`);
    for (const m of s.matchAll(/<(?:input|select|textarea)\b([^>]*)>/g)) {
      if (/type="(hidden|submit)"/.test(m[1])) continue;
      const id = tag(m[1], /\sid="([^"]+)"/), before = s.slice(0, m.index);
      assert.ok(before.lastIndexOf('<label') > before.lastIndexOf('</label>') || (id && s.includes(`for="${id}"`)), `${p}: no label for ${m[0]}`);
    }
  }
});

test('data files: ids unique, store facts present, nothing invented', () => {
  const ids = [...events.weekly, ...events.oneoffs].map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(events.weekly.every((e) => e.id && e.day >= 0 && e.day <= 6 && /^\d\d:\d\d$/.test(e.time)));
  assert.equal(store.timezone, 'America/New_York'); assert.equal(store.address.street, '445 York Road');
  assert.equal(store.phone, null); assert.equal(store.email, null);
  assert.equal(store.links.discord, 'https://discord.gg/7vuwJVebTR'); assert.match(store.mapsUrl, /^https:\/\//);
});
