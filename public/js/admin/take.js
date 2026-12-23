// "Take one off" in Inbox: which item a line of a want list names, and one less or one more of it. No page code in here.
import { HOLD, askLine } from '../items.js';
import { GAMES } from '../nights.js';
import { drop, put, settle } from './late.js';

const twin = (a, b) => ['kind', 'game', 'name', 'set_name', 'cond', 'foil'].every((k) => (a[k] || '') === (b[k] || ''));
// The item Singles or Shop wrote this line for, letter for letter. Nothing is guessed from words typed by hand, and when two fit it is neither.
// A long line has lost a fact, so one that is sold out or hidden counts as well, unless it is the same card typed in twice.
export function itemOf(line, items) {
  const fits = items.filter((i) => line === askLine(i) || (i.kind !== 'single' && line === HOLD + i.name)), [one, ...more] = fits.filter((i) => i.qty > 0 && !i.hidden);
  return one && !more.length && fits.every((i) => twin(i, one)) ? one : null;
}
// What to look for in Shop items when a line is not exactly one item: the words before the first comma, without a number in front or our own "Hold one: Magic,".
export function nameIn(line) {
  const [a, b] = (line.startsWith(HOLD) ? line.slice(HOLD.length) : line).split(',').map((x) => x.trim()), name = b && Object.values(GAMES).includes(a) ? b : a;
  return name.replace(/^\d+\s*[x×]?\s+/i, '');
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
