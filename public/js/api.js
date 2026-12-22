// The one place pages talk to the back end. Every call resolves to { ok, status, data } and never throws; on a failure data.error is a
// sentence to show and data.fields the messages per field. No connection = status 0. The preview build puts a stand-in in this file's place.
import { outcome } from './outcome.js';

const failed = (status, error) => ({ ok: false, status, data: { error, fields: {} } });
const NO_NET = 'No connection. Check your internet and try again.';

async function call(url, init, notJson) {
  try {
    const r = await fetch(url, init);
    // A redirect here is Cloudflare's sign-in page.
    if (r.type === 'opaqueredirect' || !/^application\/json\b/i.test(r.headers.get('Content-Type') ?? '')) return notJson(r);
    return { ok: r.ok, status: r.status, data: await r.json() };
  } catch { return failed(0, NO_NET); }
}

const tryLater = (r) => failed(r.status, 'Try again later.');
export const live = () => call('/api/live', { signal: AbortSignal.timeout(4000) }, tryLater); // then the page keeps its built list
export const stock = () => call('/api/stock', { signal: AbortSignal.timeout(8000) }, tryLater); // then the page says the list did not load

// One of the four public forms, its fields as they are. Not one word of it goes in an address. ok = it is saved; data.waitlist = it waits for a seat.
export async function send(form, body) {
  try {
    const r = await fetch(`/api/${form}`, { method: 'POST', body, signal: AbortSignal.timeout(30000) });
    r.body?.cancel(); // the page it leads back to is this one
    return { ...outcome(form, r.url), status: r.status };
  } catch { return failed(0, NO_NET); }
}

// path without the prefix: admin('PATCH', 'items/<id>', { qty: 1 }). keepalive: a change made just before leaving the page still arrives.
export const admin = (method, path, body) => call(`/admin/api/${path}`, { method, keepalive: method !== 'GET', redirect: 'manual', headers: { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body) }, (r) => (r.status < 500 ? failed(401, 'You were signed out. Reload to sign in.') : failed(r.status, 'Something went wrong on our side.'))); // 5xx: an error page, and a change may have saved
