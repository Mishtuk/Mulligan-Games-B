// The night that goes with a set, for the line on its page. No page code in here.
import { state } from './nights.js';

// The set's own night is one of its game with the set's short name in the title; otherwise the game's next, once the set is out. One that is cancelled or has started is not offered.
// { night, own }, or { none: true } when the game has no night in the next four weeks, counted as Events counts it. null: nothing to say.
export function nightFor(set, out, events, today, min) {
  const at = (x) => state(x, x.date === today, min), short = set.short.replace(/ \(.*/, '').split(':')[0].toLowerCase(), all = events.filter((x) => x.game === set.gameId), free = all.filter((x) => /free|full/.test(at(x)));
  if (!all.some((x) => !/off|past/.test(at(x)) && Date.parse(x.date) - Date.parse(today) < 28 * 864e5)) return { none: true };
  const own = free.find((x) => x.title.toLowerCase().includes(short)), night = own ?? (out ? free[0] : null); return night ? { night, own: !!own } : null;
}
