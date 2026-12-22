// Pure rules for turning the sets on Home (no DOM, no timers).
export const ROTATE_MS = 7000;
// The next set, wrapping both ways.
export const step = (i, n, dir = 1) => (n > 0 ? (((i + dir) % n) + n) % n : 0);
// Tabs, automatic activation: Left and Right wrap, Home and End jump. null for any other key, so Tab keeps its normal job.
export const tabKey = (key, i, n) => ({ ArrowRight: step(i, n, 1), ArrowLeft: step(i, n, -1), Home: 0, End: n - 1 })[key] ?? null;
// The timer may run only when nothing says stop: the visitor's Pause (sticky until Play), hover, focus inside, a hidden tab, reduced motion, or a single set.
export const shouldRun = ({ paused, hover, focus, hidden, reduced, n }) => n > 1 && !paused && !hover && !focus && !hidden && !reduced;
