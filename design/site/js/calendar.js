// One night as a calendar file, made in the page. Times are the store's wall clock; no end time, because the shop has not given one.
const RULE = ['BEGIN:VTIMEZONE', 'TZID:America/New_York', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE'];
// A title typed by a manager stays one line of text: control characters go, commas and the like are escaped.
const text = (s) => String(s ?? '').replace(/\p{Cc}/gu, ' ').replace(/[\\;,]/g, '\\$&');
export function ics(e, stamp = new Date()) {
  const day = e.date.replaceAll('-', '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mulligan Games//Events//EN', ...RULE, 'BEGIN:VEVENT', 'UID:' + text(e.id) + '@mulligan-games', 'DTSTAMP:' + stamp.toISOString().replace(/[-:]|\.\d+/g, ''),
    e.time ? 'DTSTART;TZID=America/New_York:' + day + 'T' + e.time.replace(':', '') + '00' : 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:' + text(e.title + ', Mulligan Games'), 'LOCATION:' + text('Mulligan Games, 445 York Road, Warminster, PA 18974'),
    'DESCRIPTION:' + text(e.time ? 'Nights can change. Check the site before you travel.' : 'Start time to be announced. Check the site before you travel.'), 'END:VEVENT', 'END:VCALENDAR']
    .map((l) => l.match(/.{1,18}/gsu).join('\r\n ')).join('\r\n') + '\r\n'; // 18 letters of any script stay under the 75 byte line limit
}
export function save(e) {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([ics(e)], { type: 'text/calendar' }));
  a.href = url; a.download = 'mulligan-games-' + e.date + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
