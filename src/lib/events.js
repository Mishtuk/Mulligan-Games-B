// Pure helpers for the lists in events.json. No DOM, no Astro. Calendar files are made in the page: public/js/calendar.js.
import { byTime } from './hours.js';

// events.json "game" labels -> games.json ids (the filter chips and the ?game= links use the ids).
const GAME_IDS = { Magic: 'magic', Pokemon: 'pokemon', 'One Piece': 'one-piece', Riftbound: 'riftbound', Hololive: 'hololive', Tabletop: 'tabletop', 'D&D': 'dnd' };
export const gameId = (name) => GAME_IDS[name] ?? 'other';

// Rows we may show: Unverified rows never appear.
export const isShown = (e) => !/^Unverified/i.test(e.certainty ?? '');

// Dated one-offs that are not before `today` (YYYY-MM-DD, store zone), soonest first (no announced time: last that day).
export const upcomingOneoffs = (oneoffs, today) =>
  oneoffs.filter((e) => e.date && isShown(e) && e.date >= today).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
