// The pages that exist in dist/, for every test that asks something of all of them. A new page is tested as soon as it is built.
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');
export const dist = path.join(root, 'dist');
export const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
export const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)) : []);
const rel = (f) => path.relative(dist, f).replaceAll('\\', '/');
export const pages = walk(dist).map(rel).filter((f) => f.endsWith('.html') && !f.startsWith('admin/')).sort(); // 'index.html', 'shop/index.html', '404.html'; the managers' screens have admin-pages.test.mjs
export const html = (p) => fs.readFileSync(path.join(dist, p), 'utf8');
export const urlOf = (p) => '/' + p.replace(/index\.html$/, '');
// { skip } for a test over all pages, and the line that says which pages it ran on.
export const needsBuild = { skip: !pages.length && 'dist/ is not built: run npm run build' };
export const ranOn = (t, list = pages) => t.diagnostic('ran on: ' + list.map(urlOf).join(' '));
