// Shared by the form routes, the public read routes and the admin API.
const SAFE = { 'Cache-Control': 'no-store' };
export const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { ...SAFE, ...headers } });
export const plain = (text, status, headers = {}) => new Response(text, { status, headers: { ...SAFE, ...headers } });

// Same as public/_headers (tested equal), which Cloudflare puts on static files only. worker.js puts these on whatever it answers.
export const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

// The one guard for every local bypass (sign-in, Turnstile): the LOCAL flag alone is not enough, the address must be this computer too.
export const isLocal = (req, env) => env.LOCAL === '1' && ['localhost', '127.0.0.1'].includes(new URL(req.url).hostname);

// Who a rate limit counts: the address, or for IPv6 its first four groups, which belong to one line.
// shortcut: counts lines, not people; the spam check stands behind it.
export function counted(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip; // IPv4, also written as ::ffff:203.0.113.7
  const [left, right] = ip.split('::').map((x) => x.split(':').filter(Boolean)), gap = right ? Array(Math.max(0, 8 - left.length - right.length)).fill('0') : [];
  return [...left, ...gap, ...(right ?? [])].slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':');
}

// Reads the body up to max bytes; null when it is bigger. A declared Content-Length over the cap is refused before
// reading. A body sent without one (HTTP/2, chunked, some proxies) is streamed and cut off as soon as it passes the cap.
export async function readCapped(req, max) {
  const declared = req.headers.get('content-length');
  if (/^\d+$/.test(declared ?? '') && Number(declared) > max) return null;
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader(), parts = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) { await reader.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.byteLength; }
  return out;
}
