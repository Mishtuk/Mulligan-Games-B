// Shared by the form routes, the public read routes and the admin API.
const SAFE = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { ...SAFE, ...headers } });
export const plain = (text, status, headers = {}) => new Response(text, { status, headers: { ...SAFE, ...headers } });

// The one guard for every local bypass (sign-in, Turnstile): the LOCAL flag alone is not enough, the address must be this computer too.
export const isLocal = (req, env) => env.LOCAL === '1' && ['localhost', '127.0.0.1'].includes(new URL(req.url).hostname);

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
