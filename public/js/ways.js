// The foot of a card in Ways to play. On its own, because only Home has these cards and Events has no byte to spare. No page code in here.
import { DAY_SHORT, addDays, fmtTime } from './hours.js';
import { ahead, dayOf, listed } from './nights.js';

// rows = its nights of the next four weeks; a championship is a single day and says nothing about the week.
// "Every open day" when each usual open day has one, else "Wed 7pm, Fri 7pm and Sat 6pm", in the order of the week, Sunday last, or the day of a cancelled night would come at the end.
// "Check first this week" when one of these days has none in the next seven or is not confirmed; "Check first" when it is the very next date. No count: such a day would be in it (D33.3).
export function wayFoot(rows, now, hours, check) {
  const on = rows.filter((e) => !/championship/i.test(e.title)), runs = (rows) => DAY_SHORT.map((_, d) => rows.some((e) => dayOf(e) === d)); if (!on[0]) return 'No weekly night yet';
  const usual = runs(on), week = runs(on.filter((e) => e.date < addDays(now.date, 7).date && !check(e.date))), daily = usual.every((x, d) => x || !hours[d]), off = usual.some((x, d) => x && !week[d] && (hours[d] || !daily));
  const days = daily ? 'Every open day' : listed([...new Set(on.toSorted((a, b) => (dayOf(a) || 7) - (dayOf(b) || 7)).map((e) => DAY_SHORT[dayOf(e)] + (e.time ? '\xa0' + fmtTime(e.time) : '')))]);
  return days + (!daily && check(on.find((e) => ahead(e, now))?.date) ? '. Check first.' : off ? '. Check first this week.' : '');
}
