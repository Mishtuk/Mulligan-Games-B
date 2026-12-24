// Single source lives in public/js/rules.js (the browser needs it as a static file); the Worker, tools and tests import it from here.
export * from '../../public/js/rules.js';
import { RULES } from '../../public/js/rules.js';

// Only the managers' back end asks for this, so no page has to carry it.
// Fields in b that RULES[name] does not have. Null prototype, so a field called __proto__ is reported too.
export function unknown(name, b) {
  const out = Object.create(null);
  for (const k of Object.keys(b)) if (!Object.hasOwn(RULES[name], k)) out[k] = 'Unknown field';
  return out;
}
