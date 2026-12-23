// After every build (astro.config.mjs) Home's two style sheets become one: on a slow phone the first paint comes about .1 s sooner (D42.10). The other pages keep theirs and share site.css.
// Astro has no option for one page. Any change in what it puts out stops the build.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const LINK = /<link rel="stylesheet" href="\/(_astro\/[\w.-]+\.css)">/g;

export function joinHome(dir) {
  const page = path.join(dir, 'index.html'), html = fs.readFileSync(page, 'utf8'), links = [...html.matchAll(LINK)], both = links.map((m) => m[0]).join('');
  if (links.length !== 2 || html.match(/stylesheet|<style/g).length !== 2 || !html.includes(both) || !/\/site\./.test(links[0][1])
    || fs.readdirSync(dir, { recursive: true }).some((f) => f.endsWith('.html') && f !== 'index.html' && fs.readFileSync(path.join(dir, f), 'utf8').includes(links[1][1]))) throw new Error('Build stopped: Home no longer has two style sheets side by side, site.css first and then one of its own. See tools/join.mjs.');
  const css = links.map((m) => fs.readFileSync(path.join(dir, m[1]), 'utf8')).join('\n');
  if (/@(?:import|charset|namespace)|url\((?!["']?(?:\/|data:))/.test(css)) throw new Error('Build stopped: Home\'s style sheets hold a rule that has to come first, or an address that depends on their place. See tools/join.mjs.');
  const name = '_astro/home.' + createHash('sha256').update(css).digest('hex').slice(0, 8) + '.css';
  fs.writeFileSync(path.join(dir, name), css); fs.rmSync(path.join(dir, links[1][1]));
  fs.writeFileSync(page, html.replace(both, () => `<link rel="stylesheet" href="/${name}">`));
}
