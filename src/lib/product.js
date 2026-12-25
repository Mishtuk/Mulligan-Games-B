// The pages of the sets (/shop/<release-id>/) and what Shop knows about each: releases.json joined with product-contents.json and the writer's words
// (docs/copy/pages.md, "Set pages"). No price is ever read: D13 says prices read "Ask at the counter".
import releases from '../data/releases.json' with { type: 'json' };
import contents from '../data/product-contents.json' with { type: 'json' };
import { fmtDate } from './releases.js';
import { releaseArt } from '../../public/js/releases.js';

// One page per confirmed release. "singles" is reserved for the singles search (D13) and is never emitted.
export const productReleases = () => releases.filter((r) => /^Confirmed/.test(r.certainty) && r.id !== 'singles');

// What a set is called on a page: "Legacy (Set 6)" is Legacy, "Booster Pack OP-19: Come In, World" is Come In, World (OP-19).
export const shortSet = (r) => r.name.replace(/\s*\(.*?\)/g, '').replace(/^Booster Pack: /, '').replace(/^Booster Pack (.*?): (.*)$/, '$2 ($1)');

// h1 only where it is not the short name.
const COPY = {
  'mtg-star-trek': { title: 'Star Trek Magic set | Mulligan Games', description: 'Star Trek for Magic, released Nov 13, 2026. See what is in each box, then ask us to hold one at Mulligan Games in Warminster.', summary: 'Sixty years of crews, adversaries and starships come to Magic, with new cards and mechanics.' },
  'pokemon-delta-reign': { title: 'Mega Evolution: Delta Reign | Mulligan Games', description: 'Mega Evolution: Delta Reign for Pokemon, released Nov 6, 2026. See what is in each box, then ask us to hold one. Mulligan Games, Warminster.', summary: 'A Mega Evolution set of over 135 cards, with Pokemon ex and Trainer cards.' },
  'one-piece-st37-38': { title: 'One Piece starter decks ST-37, ST-38 | Mulligan Games', description: 'Two One Piece starter decks, released Dec 18, 2026. See what is in each, then ask us to hold one at Mulligan Games in Warminster.', h1: 'Starter decks ST‑37 and ST‑38', summary: 'ST-37 is a Red/Blue deck of fast, repeated attacks. ST-38 is a Blue/Black Baroque Works deck that cycles your hand.' },
  'riftbound-legacy': { title: 'Riftbound: Legacy | Mulligan Games', description: 'Riftbound: Legacy, release date Jan 29, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster.', h1: 'Riftbound: Legacy', summary: 'Riftbound’s first set of 2027 has 239 cards, 93 of them Showcase.' },
  'hololive-volume-vortex': { title: 'Hololive: Volume Vortex | Mulligan Games', description: 'Hololive: Volume Vortex, release date Mar 19, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster.', summary: 'BIG3 on the pack: Oozora Subaru, Shirogane Noel and Yukihana Lamy. New color variations, and cards for decks you already have.' },
  'mtg-nauctis': { title: 'Nauctis: The Sunken Realm | Mulligan Games', description: 'Nauctis: The Sunken Realm for Magic, release date Feb 5, 2027. See what is in each box, then ask us to hold one at Mulligan Games in Warminster.', summary: 'A Magic set with four Commander decks.' },
  'hololive-bouncer-bound': { title: 'Hololive: Bouncer Bound | Mulligan Games', description: 'Hololive: Bouncer Bound, release date Jan 29, 2027. See what we know so far, then ask us to hold one at Mulligan Games in Warminster.', summary: 'A Hololive booster set with 24 holomem in it.' },
  'hololive-diva-fever': { title: 'Hololive: Diva Fever | Mulligan Games', description: 'Hololive: Diva Fever, released Nov 20, 2026. Ask us to hold one at Mulligan Games in Warminster, and pay at the counter.', summary: 'A Hololive booster set with 125 card types.' },
  'one-piece-eb06': { title: 'One Piece EB-06: East Blue | Mulligan Games', description: 'One Piece Extra Booster EB-06: East Blue, release date Jan 29, 2027. Ask us to hold one at Mulligan Games in Warminster.', summary: 'An extra booster set with 67+1 card types.' },
  'one-piece-op19': { title: 'One Piece OP-19: Come In, World | Mulligan Games', description: 'One Piece booster set OP-19: Come In, World, release date Mar 5, 2027. Ask us to hold one at Mulligan Games in Warminster.', summary: 'A booster set with 126+1 card types.' },
};

// A set the writer has not covered yet gets plain facts, inside the search limits (title 60, description 155), so a new row never breaks the build.
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + '…');
export function copyFor(r) {
  const name = shortSet(r), date = `Release date: ${fmtDate(r.releaseDate, '')}.`; // '' = always with the year
  return { title: `${clip(name, 43)} | Mulligan Games`, description: clip(`${name}, ${r.game}. ${date} Mulligan Games, Warminster.`, 155), h1: name, summary: `${name}, ${r.game}. ${date}`, ...COPY[r.id] };
}

// D4 is only for a set that is not out yet. The two "not stated" lines and the publisher's counts of a whole set have the writer's words, so nobody reads those as one pack; a remark for ourselves is cut; the rest is printed as the publisher has it.
export const D4 = 'Contents not announced yet';
const LINE_REWRITE = {
  'packs per box and cards per pack not stated on the page': 'Packs per box and cards per pack: not announced yet',
  'Pack and display counts not stated': 'Pack and display counts: not announced yet',
  'Set of 125 standard types (OSR 7, RR 12, R 24, U 31, C 51) and 130 parallel types (SEC 4, OUR 7, HR 6, UR 12, SR 37, S 58, SY 6)': ['125 card types in the whole set', '130 parallel versions'],
};
export const boxLines = (s) => LINE_REWRITE[s] ?? s.replace(/ \(publisher: .*\)$/, '').replace(/^Set of (\S+ card types)$|^includes a total of (\d+ holomem)$/, '$1$2 in the whole set');
// "9 Play Boosters" is a number and a thing, "67+1" is one too. One bracket at the end, or "incl. ...", goes small under it; brackets anywhere else stay in the line. A line without a number is a note.
export function splitLine(s) {
  const m = s.match(/^(\d+(?:\+\d+)?) ([^()]*?) (?:\(([^()]*)\)|(?=incl\. )(.*))$/) ?? s.match(/^(\d+(?:\+\d+)?) (.*)$/);
  return m ? { n: m[1], text: m[2], small: m[3] ?? m[4] } : { text: s };
}
export const boxName = (p) => p.name.replace(/\s*\(.*?\)/g, '').replace(/^Starter Deck -(.*?)- \[(.*?)\]$/, 'Starter Deck $2: $1');

// The boxes of a set somebody can ask the store for: confirmed, and not handed out at an event, given away or sold only by the publisher.
export const productsFor = (id) => (contents[id]?.products ?? []).filter((p) => p.certainty === 'Confirmed' && !/prerelease kit|Pokemon Center/i.test(p.type) && !/welcome deck/i.test(p.name))
  .map((p) => ({ id: p.id, name: boxName(p), kinds: p.name.match(/\(([^()]*)\)$/)?.[1].replace(/^single pack$/, 'one pack'), alt: p.name, lines: p.contents.flatMap(boxLines),
    perPack: p.cardsPerPack && /box/.test(p.type) && !p.contents.join().includes('cards each') ? p.cardsPerPack : null }));

// The one box the picture of a set shows; with another one chosen the form on Shop leaves the picture out. The starter deck's words name it by its number.
export const photoOf = (r) => productsFor(r.id).find((b) => [b.alt, b.name.split(':')[0] + ' box'].some((s) => r.product?.alt.includes(s)))?.id;

// The two data blocks the scripts read: what a card or a picture of a set needs, and the names a hold is written with. art: the drawing that stands there without the photo.
export const releasesData = productReleases().map(({ id, name, gameId, headline, line, releaseDate, prereleaseDate, image, product }) => ({ id, name, gameId, headline, line, releaseDate, prereleaseDate, image,
  product: product && { webp: product.webp, width: product.width, height: product.height } }));
export const setsData = Object.fromEntries(productReleases().map((r) => [r.id, { name: shortSet(r), photo: photoOf(r), art: r.product ? releaseArt({ ...r, product: null }) : undefined, boxes: Object.fromEntries(productsFor(r.id).map((p) => [p.id, p.name.replace(/-(?=\d)/g, '‑')])) }]));
