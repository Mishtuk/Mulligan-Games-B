// Cloudflare Access sits in front of /admin, and this checks its signed token again here, so a wrong route or address still refuses.
// Pattern: kit event-admin. Changed: no email claim, or either setting missing, is refused; a Worker that has no keys yet always fetches them.
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
let keys = { at: 0, list: [] }, tried = 0; // tried = last fetch of the signing keys, ok or not

// env.ACCESS_TEAM = 'myteam' (for myteam.cloudflareaccess.com), env.ACCESS_AUD = the Access application's AUD tag. Returns the email or null.
export async function verifyAccess(req, env, now = Date.now()) {
  if (!env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  const [h, p, s, extra] = (req.headers.get('Cf-Access-Jwt-Assertion') ?? '').split('.');
  if (!h || !p || !s || extra !== undefined) return null;
  try {
    const head = part(h), claims = part(p), iss = `https://${env.ACCESS_TEAM}.cloudflareaccess.com`;
    if (head.alg !== 'RS256') return null; // never 'none' or HS256
    // Unknown key id (Access changed keys) or an hour old: fetch, but at most every 5 minutes, so made-up key ids cannot force a fetch each time.
    // With no keys at all, always fetch: a manager's first page sends several requests at once and all of them must pass.
    if (now - keys.at > 864e5) keys = { at: 0, list: [] }; // a day old: not trusted any more, also when the new list cannot be loaded
    const stale = !keys.list.some((k) => k.kid === head.kid) || now - keys.at > 3600e3;
    if (stale && (!keys.list.length || now - tried >= 300e3)) {
      tried = now;
      const r = await fetch(`${iss}/cdn-cgi/access/certs`).catch(() => null);
      if (r?.ok) keys = { at: now, list: (await r.json()).keys ?? [] }; // a failed fetch keeps the old keys
    }
    const jwk = keys.list.find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(s), new TextEncoder().encode(`${h}.${p}`)))) return null;
    const aud = [].concat(claims.aud ?? []), t = now / 1000;
    if (claims.iss !== iss || !aud.includes(env.ACCESS_AUD) || !(claims.exp > t) || (claims.nbf && claims.nbf > t + 60)) return null;
    return typeof claims.email === 'string' && claims.email ? claims.email : null;
  } catch { return null; }
}
