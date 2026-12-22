// After every build (astro.config.mjs) comments and spaces leave the scripts a visitor loads. Names stay, and public/js stays readable (D41.10).
// Astro copies public/ as it is and has no option for this. Rolldown comes with Astro, but its minifier is marked experimental: any change in what it does stops the build.
import fs from 'node:fs';
import path from 'node:path';

const KEEP = { compress: false, mangle: false }; // no rewriting, no short names
const SAMPLE = "/*! a */\n// b\nexport function keepName(longName) {\n  const text = 'c // d'; /* e */\n  return `f  ${longName}` + text;\n}\n";
const PLAIN = 'export function keepName(longName){const text=`c // d`;return`f  ${longName}`+text}';

export const loadTool = () => import('rolldown/utils').catch(() => ({}));

export function strip(tool, name, code) {
  const run = (n, s) => {
    let r; try { r = tool.minifySync(n, s, KEEP); } catch (e) { r = { errors: [e] }; }
    if (!r?.code || r.errors?.length) throw new Error(`Build stopped: comments and spaces could not be taken out of ${n} (${r?.errors?.[0]?.message ?? 'nothing came back'}). See tools/strip.mjs.`);
    return r.code;
  };
  if (typeof tool.minifySync !== 'function') throw new Error('Build stopped: Rolldown, which comes with Astro, no longer offers minifySync in rolldown/utils. See tools/strip.mjs.');
  if (run('the sample', SAMPLE) !== PLAIN) throw new Error('Build stopped: Rolldown, which comes with Astro, now writes scripts differently. Compare SAMPLE and PLAIN in tools/strip.mjs before trusting it.');
  return run(name, code);
}

export async function stripAll(dir) {
  const tool = await loadTool(), files = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.js'));
  for (const f of files) { const p = path.join(dir, f); fs.writeFileSync(p, strip(tool, f, fs.readFileSync(p, 'utf8'))); }
}
