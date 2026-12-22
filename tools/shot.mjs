// Screenshots for review. Serves the repo root (or --root dir) and shoots a path at each width.
// node tools/shot.mjs /design/directions/a/ --out .work/a [--w 390,1440] [--h 900] [--theme light] [--full] [--reduce]
//   [--click "css selector"] [--wait 800] [--url http://localhost:4321/]
// Default: one picture per screenful, so detail stays readable. --full: one tall picture.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launch, sleep } from './cdp.mjs';

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf('--' + name); return i < 0 ? fallback : argv[i + 1]; };
const has = (name) => argv.includes('--' + name);
const root = path.resolve(opt('root', '.'));
const out = path.resolve(opt('out', '.work/shots'));
const target = argv[0]?.startsWith('/') ? argv[0].replace(/^\/[A-Z]:.*?(?=\/design|$)/i, '') || '/' : '/';
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2' };

const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0);
await new Promise((r) => server.once('listening', r));

const url = opt('url', `http://localhost:${server.address().port}${target}`);
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
try {
  for (const w of opt('w', '390,1440').split(',').map(Number)) {
    const h = Number(opt('h', w < 600 ? 844 : 900));
    const page = await browser.page({ w, h, reduce: has('reduce') });
    const problems = [];
    await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__errs=[];addEventListener('error',e=>__errs.push(e.message||('failed to load '+(e.target.src||e.target.href))),true);${opt('theme') ? `try{localStorage.setItem('theme','${opt('theme')}')}catch{}` : ''}` });
    await page.go(url);
    await page.ev('document.fonts.ready.then(()=>1)');
    if (opt('click')) await page.ev(`document.querySelector(${JSON.stringify(opt('click'))}).click()`);
    await sleep(Number(opt('wait', 700)));
    const total = await page.ev('document.documentElement.scrollHeight');
    const wide = await page.ev('document.documentElement.scrollWidth');
    problems.push(...await page.ev('window.__errs'));
    if (wide > w) problems.push(`sideways scroll: ${wide}px at ${w}`);
    const name = `${w}${opt('theme') ? '-' + opt('theme') : ''}`;
    const save = async (file, params = {}) => { const { data } = await page.cdp('Page.captureScreenshot', { format: 'png', ...params }); fs.writeFileSync(path.join(out, file), Buffer.from(data, 'base64')); };
    // Scroll through first so lazy images and reveal-on-scroll content are present.
    for (let y = 0; y < total; y += h) { await page.ev(`scrollTo(0,${y})`); await sleep(120); }
    if (has('full')) {
      await page.ev('scrollTo(0,0)'); await sleep(300);
      await save(`${name}-full.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: total, scale: 1 } });
    } else {
      const step = h - 80;
      for (let y = 0, i = 1; y === 0 || y + 80 < total; y += step, i++) { await page.ev(`scrollTo(0,${y})`); await sleep(350); await save(`${name}-${String(i).padStart(2, '0')}.png`); }
    }
    console.log(`${name}: ${total}px tall${problems.length ? ' PROBLEMS: ' + problems.join('; ') : ', no errors'}`);
    await page.close();
  }
} finally { await browser.quit(); server.close(); }
process.exit(0); // the page-load timeouts would otherwise hold the process open for seconds
