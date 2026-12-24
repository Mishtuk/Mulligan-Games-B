// Sell, Visit, Privacy and the not-found page (order 11): what they may say, and that Privacy still says everything that is stored.
import test from 'node:test';
import assert from 'node:assert/strict';
import store from '../src/data/store.json' with { type: 'json' };
import { html, needsBuild, pages, read } from './built.mjs';

const text = (h) => h.replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const main = (p) => { const h = html(p); return h.slice(h.indexOf('<main'), h.indexOf('</main>')); };

test('D32: Sell and the not-found page do not say how the store pays; the choice is a wish, on a line that a mistake cannot take', needsBuild, () => {
  const sell = main('sell/index.html');
  for (const s of [text(sell), text(main('404.html')), read('public/js/404.js'), read('public/js/sell.js')]) assert.doesNotMatch(s, /for cash|cash or (?:store )?credit\b|credit buys|make an offer|best price|we pay you/i);
  assert.match(sell, /<p id="payout-wish">Your wish, not a promise\.<\/p><small id="f-payout-help" hidden><\/small>/);
  assert.match(sell, /<details class="guide">/, 'closed as built; public/js/sell.js opens it where there is room');
  assert.equal(sell.match(/<(?:input|select|textarea)\b[^>]*name="([^"]+)"/g).length, 7, 'cards, two answers, note, name, email and the trap: nothing asks for a condition');
});

const sellCss = read('src/styles/sell.css'), sellWide = sellCss.slice(sellCss.indexOf('(min-width: 60rem)'));
test('Sell: no tall letter stands under the g of the heading', needsBuild, () => {
  assert.match(main('sell/index.html'), /<h1 id="sell-h">Bring <span>the whole<\/span> closet\.<\/h1>/);
  assert.match(sellCss, /\.dump h1 span \{ display: inline-block; \}/);
});
test('Sell: the whole form has one outer width at every size, on a wide screen its short fields in pairs', () => {
  assert.match(sellWide, /\.sign \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\);/); // Anything else? | name over email
  for (const part of ['guide', 'payout']) assert.doesNotMatch(sellCss, new RegExp('\\.' + part + ' \\{[^}]*max-width:'), part); // on a tablet the line "How worn is it?" stopped short of the fields
});
test('Sell: that a rough count is enough stands under the list and nowhere else, and "Anything else?" points to no empty line', needsBuild, () => {
  const sell = main('sell/index.html');
  assert.match(sell, /<\/textarea><small id="f-cards-help">Like this: 4 Brainstorm, light play\. Or: 1 binder, about 300 cards, mostly Magic\.<\/small>/);
  assert.doesNotMatch(text(sell), /collection|roughly/i); assert.doesNotMatch(sell.match(/<textarea id="f-note"[^>]*>/)[0], /aria-describedby/);
});
test('the two lists and the message on Visit are one white field: the edge of every other field, the lines inside', () => {
  const shared = read('src/styles/shared.css');
  assert.match(shared, /\.ruled textarea, \.post textarea \{[^}]*background: [^}]*, #fff repeating-linear-gradient\([^}]* local content-box border-box; \}/);
  for (const css of [shared.replace('.ruled textarea, .post textarea', ''), sellCss, read('src/styles/shop.css'), read('src/styles/visit.css')]) assert.doesNotMatch(css, /\.(?:ruled|post)(?:\.bad)? textarea \{[^}]*(?:border|background)/, 'no edge or ground of its own');
});
test('Sell: the crown, the cat and the rift hang from the paper that cuts them', () => {
  // they have cream in them, like the paper: hung from it, so the height of the words cannot push cream onto the cut
  for (const n of [5, 6, 8]) assert.match(sellWide, new RegExp('\\.loose:nth-child\\(' + n + '\\) \\{[^}]*top: auto; bottom: -[\\d.]+cqi;'), 'card ' + n);
});
test('the piles on Home and Sell: no card back and no orange ground on the orange page, no drawing twice, the crown whole in its frame', needsBuild, () => {
  for (const [page, count] of [['index.html', 6], ['sell/index.html', 9]]) {
    const pile = [...main(page).matchAll(/<div class="loose(?: ink-(\w+))?"><svg[^>]*><use href="\/img\/art\.svg#([\w-]+)"(?: width="(\d+)" height="\d+" x="(-\d+)"(?: y="(\d+)")?)?/g)].map((m) => m.slice(1));
    assert.equal(pile.length, count, page); for (const [ink, id] of pile) { assert.ok(ink && ink !== 'orange', page + ' ' + id + ' on ' + ink); assert.notEqual(id, 'back', page); }
    assert.equal(new Set(pile.map((c) => c[1])).size, count, page + ': a drawing twice');
    const [, , size, x, y] = pile.find((c) => c[1] === 's-crown'), k = size / 340, at = (n) => +x + n * k; // the cushion with its ends runs from 71 to 335, the table from 64 to 344
    assert.ok(at(71) > 5 && at(335) < 335, page + ': the ends of the cushion'); assert.ok(at(64) <= 0 && at(344) >= 340, page + ': the table runs from edge to edge');
    if (page === 'index.html') assert.ok(+y + 264 * k > 480, 'under the table a blue square would stand'); // on Sell the paper covers it
  }
});
test('Singles: the card back has a dark line round its paper frame, because half of it lies on paper', () => assert.match(read('src/styles/singles.css'), /\.fan \.start \.back \{ --rim: rgb\(0 0 0 \/ \.\d+\);/));

test('Visit: true with scripts off, nothing the owner has not confirmed', needsBuild, () => {
  const h = main('visit/index.html');
  for (const { day, open } of store.hours) assert.match(h, new RegExp('<tr data-day="' + day + '"' + (open ? '>' : ' class="off">')));
  assert.doesNotMatch(text(h), /parking|kids|phone|children/i);
  assert.match(h, /<ol class="today-card needs-js">/); assert.match(h, /<ul class="other-days"[^>]* hidden>/);
});

test('not found: not indexed, no canonical, four main links and Home that need no script', needsBuild, () => {
  const h = html('404.html'); assert.equal(read('public/js/404.js').match(/card\(\{ cls: 'says',/g)?.length, 2); assert.match(read('src/styles/404.css'), /\.says \.idx \{ width: min-content; \} \.says \.big \{ font-size: 1em;/, 'words are smaller than a date: "cards" broke in two');
  assert.match(h, /<meta name="robots" content="noindex">/); assert.doesNotMatch(h, /rel="canonical"/);
  assert.deepEqual([...h.match(/<nav id="ways"[\s\S]*?<\/nav>/)[0].matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ['/events/', '/shop/', '/sell/', '/visit/', '/']);
});
test('not found: a dealt card grows with its words, so larger text never covers the date or folds the card up', () => {
  const css = read('src/styles/404.css');
  assert.match(css, /\.deal \.card \{ height: auto; min-height: 47\.5em; \} \.deal :is\(\.card, \.turn, \.face\) \{ display: grid; \} \.deal :is\(\.turn, \.face, \.txt\) \{ position: relative; \}/, 'all three in the flow: with .txt out of it the face was an empty bar 16px high');
  assert.match(css, /\.deal \.txt \{ align-self: end; margin-top: 15em; \} \.deal :is\(\.boxcard, \.nopic\) \.txt \{ margin-top: 21em; \}/, 'room for the date, and on a set for its mark and box');
});

// Every column of the four form tables, and the words on Privacy that own up to it. A new column fails here until the page says so.
const SAID = { event_id: 'the night', name: 'your name', email: 'your email', people: 'how many seats', players_note: 'anything you add', payout: 'what you would rather have for them', note: 'your note',
  game: 'the game', message: 'your message', created: 'the day and time you sent it', waitlist: 'on the waitlist', done: 'done', until: 'put aside until a day' };
test('Privacy: every column a form fills is named on the page, and no column holds an address', needsBuild, () => {
  const page = text(main('privacy/index.html')), sql = read('migrations/0001_init.sql');
  for (const table of ['registrations', 'buylists', 'requests', 'contacts']) {
    const cols = [...sql.match(new RegExp('CREATE TABLE ' + table + ' \\(([\\s\\S]*?)\\n\\);'))[1].matchAll(/^ {2}([a-z_]+) /gm)].map((m) => m[1]).filter((c) => c !== 'id');
    for (const c of cols) assert.ok(page.includes(c === 'cards' ? (table === 'buylists' ? 'the cards' : 'your list') : SAID[c]), table + '.' + c);
  }
  assert.doesNotMatch(sql, /^ +(?:ip|address|agent|browser)\w* /m);
  assert.doesNotMatch(page, /no cookies|visitor count|we delete|we answer|write back/i);
});
test('Privacy: every other site a page links to is named', needsBuild, () => {
  const page = text(main('privacy/index.html')), NAMES = { 'www.instagram.com': 'Instagram', 'discord.gg': 'Discord', 'topdeck.gg': 'TopDeck', 'www.patreon.com': 'Patreon', 'twitter.com': 'X', 'www.google.com': 'Google Maps', 'www.cloudflare.com': 'Cloudflare' };
  for (const p of pages) for (const [, host] of html(p).matchAll(/<a\b[^>]*href="https?:\/\/([^/"]+)/g)) assert.ok(NAMES[host] && page.includes(NAMES[host]), p + ' ' + host);
});
