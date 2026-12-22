// Is a set out, coming or too old (90 days)? Dates are YYYY-MM-DD, today is the store's.
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const n = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5;
export const fmtDate = (d, t) => `${M[+d.slice(5, 7) - 1]} ${+d.slice(8)}${d.slice(0, 4) === t.slice(0, 4) ? '' : ', ' + d.slice(0, 4)}`;
export const isOut = (d, t) => d <= t;
// The prerelease date to show: from the first news until the set is out, so also on the day itself.
export const preOf = (r, t) => (r.prereleaseDate && !isOut(r.releaseDate, t) ? r.prereleaseDate : null);
export const isStale = (d, t) => n(t) - n(d) > 90;
// Not too old; out now first (newest first), then coming (soonest first).
export const shownReleases = (rows, t) => rows.filter((r) => !isStale(r.releaseDate, t)).sort((a, b) => {
  const x = isOut(a.releaseDate, t), y = isOut(b.releaseDate, t);
  return x !== y ? (x ? -1 : 1) : x ? b.releaseDate.localeCompare(a.releaseDate) : a.releaseDate.localeCompare(b.releaseDate);
});
