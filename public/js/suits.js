// The filter on Events: one button for each kind of night that is on, the most frequent first. The build writes the first ones (events.astro), so they stand from the first frame.
import { suitOf } from './art.js';

export const SUITS = { crown: 'Commander', pack: 'Draft', banner: 'Standard', coin: 'Pauper', glass: 'Premodern', book: 'Academy', head: 'Legacy', hat: 'Magic', beast: 'Pokemon', ship: 'One Piece', rift: 'Riftbound', mic: 'Hololive', die: 'Tabletop', d20: 'D&D', fan: 'Other' };
export function suitIds(rows) {
  const count = {}; for (const e of rows) if (!e.cancelled) count[suitOf(e)] = (count[suitOf(e)] ?? 0) + 1;
  return Object.keys(SUITS).filter((s) => count[s]).sort((a, b) => count[b] - count[a]);
}
