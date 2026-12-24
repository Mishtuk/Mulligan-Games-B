// Tiny CDP helper for tools/a11y-check.mjs: const b = await launch(); const t = await b.page({w,h,reduce}); await t.go(url); await t.ev(expr)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function launch() {
  const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
  if (!exe) throw new Error('Chrome not found: set CHROME to its path');
  // incognito keeps the profile in memory: on a busy disk Chrome sat on its first pages for a minute
  const profile = mkdtempSync(join(tmpdir(), 'a11y-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--incognito', '--disable-background-networking', '--disable-component-update', '--disable-sync', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => { let log = ''; proc.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) res(m[0]); }); setTimeout(() => rej(new Error('no ws')), 45000).unref(); });
  const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), hs = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } else hs.forEach((h) => h(m)); };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  return {
    async page({ w = 1280, h = 800, reduce = false, mobile = w < 600 } = {}) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const cdp = (m, p) => send(m, p, sessionId);
      let loaded = null; hs.push((m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired' && loaded) loaded(); });
      await cdp('Page.enable'); await cdp('Runtime.enable');
      await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
      if (reduce) await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      const ev = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      return {
        cdp, ev,
        // Now and then Chrome never finishes a page (27 of 768 loads with four tabs): again after 15 s, and the fourth time it is a failure. On a busy disk a fresh Chrome needs up to a minute.
        go: async (url) => {
          for (let n = 1; ; n++) {
            const p = new Promise((r) => (loaded = () => r(true))), { loaderId } = await cdp('Page.navigate', { url });
            if (!loaderId || await Promise.race([p, sleep(15000)])) break; // no loaderId: only the #part changed, so nothing loads
            if (n === 4) throw new Error('not loaded after 4 x 15 s: ' + url);
            console.log('not loaded after 15 s, once more: ' + url);
          }
          await sleep(400);
        },
        key: async (key, code = key, vk = 0) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk }); },
        tab: async (shift) => { for (const type of ['rawKeyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: shift ? 8 : 0 }); await sleep(60); },
        enter: async () => { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); await sleep(100); },
        esc: async () => { await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(100); },
        close: () => send('Target.closeTarget', { targetId }),
      };
    },
    // Wait for Chrome to exit before deleting its profile: on Windows a live profile cannot be removed and piles up.
    quit: async () => {
      const gone = new Promise((r) => proc.once('exit', r));
      await Promise.race([send('Browser.close').catch(() => proc.kill()), sleep(3000)]);
      await Promise.race([gone, sleep(5000)]);
      try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {}
    },
  };
}
