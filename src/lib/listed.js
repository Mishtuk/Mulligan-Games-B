// What the data files say is on, for the pages as built: the lists people see with scripts off, and the block public/js draws from until live data is in.
import store from '../data/store.json' with { type: 'json' };
import events from '../data/events.json' with { type: 'json' };
import { gameId, isShown, upcomingOneoffs } from './events.js';
import { toWeek, zoned } from './hours.js';
import { asRow, inOrder } from './nights.js';

export const week = toWeek(store.hours), today = zoned(store.timezone).date;
const weekly = events.weekly.filter(isShown).map((e) => ({ ...e, game: gameId(e.game) }));
const oneoffs = upcomingOneoffs(events.oneoffs, today).map((e) => ({ ...e, game: gameId(e.game) }));
export const nights = (day) => weekly.filter((e) => e.day === day).map((e) => asRow({ ...e, label: e.format }, '')).sort(inOrder);
export const champs = oneoffs.map((e) => asRow(e, e.date));
export const eventsData = { weekly: weekly.map(({ id, day, time, game, format, fee, cap }) => ({ id, day, time, game, format, fee: fee ?? undefined, cap: !!cap || undefined })), // that it takes seats, never how many: only the live list knows
  oneoffs: oneoffs.map(({ id, date, time, title, game, fee, cap, signup }) => ({ id, date, time, title, game, fee: fee ?? undefined, cap: !!cap || undefined, signup })) };
export const shortDay = (date) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(' ', '\xa0');
