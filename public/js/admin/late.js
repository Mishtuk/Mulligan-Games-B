// A price or a quantity on its way to the back end. A note of it stays in this tab until the answer is here, so leaving the page loses nothing.
// A note holds the item, never a person. No page code in here: ui.js says what became of a note, shop.js writes them.
import { dollars } from './words.js';

const KEY = 'late', FRESH = 6e5; // ten minutes: an older note is asked about, never sent
let notes = {}; // when storage is blocked they last as long as the page
const read = () => { try { notes = JSON.parse(sessionStorage.getItem(KEY)) ?? {}; } catch { /* storage blocked */ } return notes; };
const keep = () => { try { Object.keys(notes).length ? sessionStorage.setItem(KEY, JSON.stringify(notes)) : sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } };

export const all = () => Object.values(read());
// note: { id, name, field, old, value, at }
export const put = (note) => { read()[note.id + ' ' + note.field] = note; keep(); };
export const get = (id, field) => read()[id + ' ' + field];
export const drop = ({ id, field, at }) => { if (get(id, field)?.at === at) delete notes[id + ' ' + field]; keep(); }; // a newer note of the same field stays
export const clear = () => { notes = {}; keep(); };

// Half-typed forms (ui.js) may hold a person's name: signing out and the preview's Start over take them out of the tab.
export const DRAFT = 'draft ';
export function forget() { try { for (const k of Object.keys(sessionStorage)) if (k.startsWith(DRAFT)) sessionStorage.removeItem(k); } catch { /* storage blocked */ } }

// 'saved': it had arrived. 'send': nothing changed since, so it goes again. 'ask': somebody else may have changed it, or it is old.
export const decide = (note, item, now) => (item?.[note.field] === note.value ? 'saved' : item?.[note.field] === note.old && now - note.at < FRESH ? 'send' : 'ask');
export const say = ({ name, field, value }) => name + ', ' + (field === 'qty' ? 'quantity ' + value : value === null ? 'no price' : 'price ' + dollars(value));

// Finds out about one change by looking first: { done: item } saved, now or before; { ask: item } not sent; { bad: answer } not saved, or not known.
export async function settle(note, api) {
  const look = async () => { const res = await api('GET', 'items'), item = res.ok && res.data.rows.find((r) => r.id === note.id); return res.ok ? { item, next: decide(note, item, Date.now()) } : { bad: res }; };
  let found = await look();
  // The page just left has sent it too, a moment ago: give that one time to arrive, or the log gets two lines.
  if (found.next === 'send' && Date.now() - note.at < 3000) { await new Promise((r) => setTimeout(r, 1000)); found = await look(); }
  if (found.bad) return found;
  if (found.next === 'send') { const res = await api('PATCH', 'items/' + note.id, { [note.field]: note.value }); if (!res.ok) return { bad: res, sent: true }; found = { item: res.data.row, next: 'saved' }; }
  if (found.next === 'saved') drop(note);
  return found.next === 'saved' ? { done: found.item } : { ask: found.item };
}
