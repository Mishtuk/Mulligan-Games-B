// Pure rules for turning the sets on Home (no DOM, no timers).
export const ROTATE_MS = 7000;
export const step = (i, n, dir = 1) => (n > 0 ? (((i + dir) % n) + n) % n : 0);
// null for any other key, so Tab keeps its job.
export const tabKey = (key, i, n) => ({ ArrowRight: step(i, n, 1), ArrowLeft: step(i, n, -1), Home: 0, End: n - 1 })[key] ?? null;
export const shouldRun = ({ paused, hover, focus, hidden, reduced, n }) => n > 1 && !paused && !hover && !focus && !hidden && !reduced;
