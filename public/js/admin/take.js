// "Take one off" in Inbox: which item a line of a want list names, and one less or one more of it. No page code in here.
import { HOLD, WEAR, askLine } from '../items.js';
import { GAMES } from '../nights.js';
import { drop, put, settle } from './late.js';

const twin = (a, b) => ['kind', 'game', 'name', 'set_name', 'cond', 'foil'].every((k) => (a[k] || '') === (b[k] || ''));
const writes = (line, i) => line === askLine(i) || (i.kind !== 'single' && line === HOLD + i.name);
// The item Singles or Shop wrote this line for, letter for letter. Nothing is guessed from words typed by hand, and when two fit it is neither.
// A long line has lost a fact, so one that is sold out or hidden counts as well, unless it is the same card typed in twice.
export function itemOf(line, items) {
  const fits = items.filter((i) => writes(line, i)), [one, ...more] = fits.filter((i) => i.qty > 0 && !i.hidden);
  return one && !more.length && fits.every((i) => twin(i, one)) ? one : null;
}
const bare = (line) => (line.startsWith(HOLD) ? line.slice(HOLD.length) : line), COUNT = /^(\d+\s*[x×]?|[x×]\s*\d+)\s+/i;
// What to look for in Shop items when a line is not exactly one item: the words before the first comma or bracket, without a number in front or our own "Hold one: Magic,".
export function nameIn(line) {
  const [a, b] = bare(line).split(',').map((x) => x.trim()), name = b && Object.values(GAMES).includes(a) ? b : a;
  return name.replace(COUNT, '').replace(/\s[([].*/, '');
}

// What we have of a line in Shop items, for somebody who decides; nothing is counted down on it. { qty, name: what to look for there, left: only singles and none left, so the website lists them no more }, or null = nothing by that name.
// A line Singles or Shop wrote is its own item. Else an item fits when its name, set, condition and foil explain every word, with a comma or without: "Sheoldred foil" is our foil "Sheoldred, the Apocalypse", and "Jace, the Mind Sculptor" is not any Jace.
// When none does, qty is null, maybe, and a person has to look: the first word of the line that does not only tell versions apart is one of our name, whatever comes after it ("Sheoldred, cheapest", "OP05 Luffy"), or the whole name is there with other words.
// "Sample:" is on every row of the demo, and the, a and an are in front of any card, so they are no words of a name. Phones leave out the apostrophe, so "Teferi's" is there as Teferis too.
const words = (s) => (s.replace(/^sample:/i, '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !/^(the|an?)$/.test(w)), all = (some, of) => some.every((w) => of.includes(w)), named = (i) => [...words(i.name), ...words(i.name.replace(/['’]/g, ''))];
const FREE = /^(any|version|set|condition|printing|please|x\d+|\d+x)$/, VERSION = words('foils nonfoil non not no holo reverse etched borderless showcase extended full alt alternate art promo foil ' + Object.entries(WEAR).flat().join(' '));
export function stockOf(line, items) {
  const text = bare(line).replace(COUNT, '').replace(/, not sure which one$/, ''), said = words(text); // that end is Shop's own
  // In brackets, with a number in it (OP05, sv3), or as a set is shortened (DMU), it is a version too. A line all in capitals says nothing about the last.
  const codes = [...said.filter((w) => /\d/.test(w)), ...words((text.match(/[([][^)\]]*/g) ?? []).join(' ')), ...words((/\p{Ll}/u.test(text) && text.match(/\b[A-Z]{3,5}\b/g) || []).join(' '))];
  const sum = (found) => ({ ...(found.every((i) => i.kind === 'single' && !i.qty) && { left: true }), qty: found.reduce((n, i) => n + i.qty, 0), name: found.every((i) => i.name === found[0].name) ? found[0].name : nameIn(line).split(/\s+/).filter((x) => words(x).length && found.every((i) => all(words(x), named(i)))).join(' ') || nameIn(line) });
  const own = items.filter((i) => writes(line, i)); if (own.length) return sum(own);
  const near = items.map((i) => ({ i, has: named(i) })).filter(({ has }) => has.some((w) => said.includes(w))).map(({ i, has }) => {
    const facts = words([GAMES[i.game], i.kind === 'sealed' && 'sealed', i.set_name, i.cond, WEAR[i.cond], i.foil && 'foil'].filter(Boolean).join(' '));
    const left = said.filter((w) => !has.includes(w) && !facts.includes(w) && !FREE.test(w)), first = said.find((w) => !VERSION.includes(w) && (has.includes(w) || (left.includes(w) && !codes.includes(w))));
    return { i, left, maybe: has.includes(first) || all(words(i.name), said), hits: said.filter((w) => has.includes(w)).length }; });
  const sure = near.filter((x) => !x.left.length), [best] = near.filter((x) => x.maybe).sort((a, b) => b.hits - a.hits);
  return sure.length ? sum(sure.map((x) => x.i)) : best ? { qty: null, name: best.i.name } : null;
}

// by: -1 takes one off, 1 gives it back. seen: the item as the screen has it. It looks first, and gives { rows: the list as it is now } with row when it is saved.
// No row: nothing was sent, because the number or the card is no longer what the screen says. { bad, note }: not saved, or not known.
// shortcut: two managers in the same moment can both count down from the same number. When it matters, the Worker needs "only if it is still 3".
export async function step(seen, by, line, api) {
  const got = await api('GET', 'items'); if (!got.ok) return { bad: got };
  const { rows } = got.data, now = rows.find((r) => r.id === seen.id);
  if (!now || (by < 0 && (now.qty !== seen.qty || itemOf(line, rows) !== now))) return { rows };
  const note = { id: now.id, name: now.name, field: 'qty', old: now.qty, value: now.qty + by, at: Date.now() }; put(note);
  const res = await api('PATCH', 'items/' + now.id, { qty: note.value }); if (res.ok || res.status === 404 || res.status === 422) drop(note);
  return res.ok ? { rows, row: Object.assign(now, res.data.row) } : { bad: res, note };
}
// Try again, after an answer that did not come: it may have saved all the same. { unsure: note }: somebody else has set another number since.
export async function again(note, items, api) {
  const { done, ask, bad } = await settle(note, api); if (bad) return { bad, note };
  if (!done) drop(note); return { rows: items.map((i) => (i.id === note.id ? done ?? ask ?? i : i)), row: done, unsure: !done && note };
}
