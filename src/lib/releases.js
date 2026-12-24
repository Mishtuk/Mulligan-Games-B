// Single source lives in public/js/releases.js (the browser needs it as a static file); Astro and tests import it from here.
import { dayParts } from './nights.js';
export * from '../../public/js/releases.js';
export const fmtDate = (d, t) => `${Object.values(dayParts(d)).join(' ')}${d.slice(0, 4) === t.slice(0, 4) ? '' : ', ' + d.slice(0, 4)}`;
