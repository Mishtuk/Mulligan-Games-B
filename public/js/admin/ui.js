// Parts every managers' screen uses: page building, the back end, messages, questions, panes and forms. All text goes in as text, never as HTML.
import { news, swap } from '../theme.js';
export { news, swap };
import * as back from '../api.js'; // whole: only the preview's stand-in has a reset, and asking the live one for it by name breaks the page
import { zoned } from '../hours.js';
import { isOld } from '../nights.js';
import { RULES, check } from '../rules.js';
import * as late from './late.js';
import { cents, dollars, itemCents, md, n } from './words.js';

export const now = () => new Date();
export const TZ = 'America/New_York'; // store.json's own (tested equal)
const DEMO = 'reset' in back;
export const today = () => zoned(TZ, now()).date;
export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
// h('p', { class: 'x', onclick: fn }, 'text', node): strings become text.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v === null || v === undefined || v === false) continue; if (typeof v === 'string') el.setAttribute(k, v); else el[k] = v; }
  el.append(...kids.flat(9).filter((k) => k !== null && k !== undefined && k !== false && k !== '')); return el;
}
export const chip = ([word, ink]) => h('span', { class: ink ? 'chip ink-' + ink : 'chip plain-chip' }, word);
export const quiet = (text, onclick, more) => h('button', { type: 'button', class: 'more', onclick, ...more }, text);
export const tell = (text) => { $('#tell').textContent = text; }; // for screen readers; the same words are always on the page too

// The preview only: what this is, and a way back to the sample rows.
if (DEMO) $('.desk').prepend(h('div', { class: 'demo' }, h('span', {}, 'Demo: changes stay in this browser. Nothing here reaches the store or its website.'), ' ', quiet('Start over', async () => {
  if (!(await ask({ title: 'Start the demo over?', body: [h('p', {}, 'Every change you made in this browser goes back to the sample rows.')], yes: 'Start over', no: 'Keep my changes' }))) return;
  const res = await back.reset(); if (!res.ok) { $('.demo span').textContent = res.data.error; return; }
  late.clear(); late.forget();
  reload();
})));

// ---- the back end ----
export async function api(method, path, body) {
  const res = await back.admin(method, path, body); if (!DEMO) return res;
  if (res.data.note) $('.demo span').textContent = res.data.note;
  for (const x of [res.data, ...(res.data.rows ?? [])]) for (const k of ['who', 'email']) if (x[k] === 'dev@localhost') x[k] = 'you (demo)';
  return res;
}
// A row that was saved stands in the list at once, also when the list itself cannot be loaded again.
export function keep(rows, row) { const old = rows.find((r) => r.id === row.id); if (old) Object.assign(old, row); else rows.push(row); }
// Several lists at once: all of them, or the first that failed.
export async function all(...paths) { const got = await Promise.all(paths.map((p) => api('GET', p))); return got.find((r) => !r.ok) ?? { ok: true, data: got.map((r) => r.data) }; }
export async function counts() {
  const { ok, data } = await api('GET', 'me'); if (!ok) return null;
  const c = data.counts, sum = c.requests + c.buylists + c.contacts;
  await news(() => { for (const el of $$('[data-count]')) { el.textContent = sum || ''; el.hidden = !sum; }
  $('#me').replaceChildren('Signed in as ' + data.email, ...(DEMO || data.email === 'dev@localhost' ? [] : [' ', h('a', { class: 'more', href: '/cdn-cgi/access/logout', onclick: () => late.forget() }, 'Sign out')])); }); return c;
}

// ---- messages: a slab with a word first ----
export const slab = (ink, head, ...more) => h('div', { class: 'msg ink-' + ink }, h('b', {}, head), ...more);
let leaving = false;
const reload = () => { leaving = true; location.reload(); };
export function problem(res, again, head = 'Not saved', kept = '') {
  const out = res.status === 401 || res.status === 403, text = head === 'Not loaded' && res.status >= 500 ? 'Something went wrong on our side.' : res.data.error;
  const el = slab('red', out ? 'Signed out' : head, h('span', {}, text + kept + ' '), out ? quiet('Reload', reload) : quiet('Try again', again));
  el.setAttribute('role', 'alert'); return el;
}
export async function load(box, what, get, draw) {
  const slow = setTimeout(() => swap(() => box.replaceChildren(h('p', { class: 'wait', role: 'status' }, 'Loading ' + what))), 300); // most answers are quicker than that, and what is there stays until then
  const res = await get(); clearTimeout(slow);
  await news(() => { if (res.ok) draw(res.data); else box.replaceChildren(problem(res, () => load(box, what, get, draw), 'Not loaded')); });
}
export async function act(btn, word, job) {
  if (btn.getAttribute('aria-disabled')) return;
  const was = [...btn.childNodes]; btn.setAttribute('aria-disabled', 'true'); btn.textContent = word;
  try { return await job(); } finally { btn.removeAttribute('aria-disabled'); btn.replaceChildren(...was); moved(); }
}
// The second tap of two in one place, when the button of the first is gone or covered since: it was not meant for what lies there now. t = the last tap, or the moment a save changed the page.
let tap = null; const moved = () => { if (tap) tap.t = performance.now(); };
addEventListener('click', (e) => {
  const { clientX: x, clientY: y } = e; if (!e.detail) return; // from the keyboard: it has no place
  if (tap && performance.now() - tap.t < 600 && Math.hypot(x - tap.x, y - tap.y) < 30 && !tap.on.contains(document.elementFromPoint(tap.x, tap.y))) { e.preventDefault(); e.stopPropagation(); return moved(); }
  const on = e.target.closest('label') ?? e.target.closest('button, a, summary'); tap = on && { on, x, y, t: performance.now() };
}, true);

// ---- a question first. Focus starts on the answer that changes nothing. other = a third answer; then this gives 'other' ----
export function ask({ title, body = [], yes, no = 'Keep it', other, ink = 'red' }) {
  return new Promise((done) => {
    const answer = (v) => { swap(() => { d.onclose = null; d.close(); d.remove(); }); done(v); }; // answered at once, so what it sets off, a pane that closes, is part of the same change
    const d = h('dialog', { class: 'ask paper' }, h('h2', { id: 'ask-h' }, title), ...body, h('div', { class: 'acts' },
      h('button', { type: 'button', class: 'btn on-ink ink-' + ink, onclick: () => answer(true) }, yes), other ? quiet(other, () => answer('other')) : null, h('button', { type: 'button', class: 'more', autofocus: true, onclick: () => answer(false) }, no)));
    d.setAttribute('aria-labelledby', 'ask-h'); d.oncancel = (e) => { e.preventDefault(); answer(false); }; d.onclose = () => { d.remove(); done(false); }; // from outside: Back on a phone
    $('.page').append(d); swap(() => d.showModal());
  });
}

// ---- panes: beside the list when there is room (--wide in admin.css), over it on a phone ----
const wide = () => getComputedStyle($('.desk')).getPropertyValue('--wide').trim() === '1';
// On a phone it covers the page like a page of its own, so it is a step in the history too, and Back closes it.
const step = () => !!history.state?.pane, place = (p) => { if (wide()) return p.show(); p.showModal(); if (!step()) history.pushState({ pane: 1 }, ''); };
let opener = '';
export const isWide = wide;
export async function openPane(pane, from = '') {
  if (!(await closePane(false, true))) return false;
  opener = from; await swap(() => { $('.pane[open]')?.close(); place(pane); pane.scrollTop = 0; $('h2', pane).focus({ preventScroll: true }); }); return true;
}
// Asks first when something is half typed. sure = already saved, or already asked. What is on its way can no longer be thrown away, so the pane waits for it. next = another pane follows, takes over the step and closes this one in the same change.
export async function closePane(sure, next) {
  const p = $('.pane[open]'), f = p && $('form', p); if (!p) return true; if (f?.busy && !sure) return false;
  if (f?.dirty && !sure && !(await ask({ title: 'Leave without saving?', body: [h('p', {}, 'What you typed is not saved yet.')], yes: 'Throw it away', no: 'Keep typing' }))) return false;
  if (f && !drop(f)) return false;
  if (next) return true; await swap(() => p.close()); if (step()) await new Promise((done) => { addEventListener('popstate', done, { once: true }); history.back(); }); // waited for: Back also puts the scroll place back
  (document.getElementById(opener) ?? $('#add'))?.focus({ preventScroll: true }); return true;
}
for (const p of $$('.pane')) { p.addEventListener('cancel', (e) => { e.preventDefault(); closePane(); }); $('.close', p).onclick = () => closePane(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('dialog:modal') && $('.pane[open]')) { e.preventDefault(); closePane(); } }); // or the same press also closes the question it asks
// Back on a phone. Where a question is due, or one is open, the step comes back first, so a second Back does not leave the page.
addEventListener('popstate', () => {
  const p = $('.pane[open]'), q = $('.ask[open]'), f = p && $('form', p); if (!p?.matches(':modal') || step()) return;
  if (q || f?.dirty || f?.busy) history.pushState({ pane: 1 }, ''); if (q) swap(() => q.close()); else closePane();
});
new ResizeObserver(() => { const p = $('.pane[open]'); if (p && p.matches(':modal') === wide()) { const on = document.activeElement; p.close(); place(p); on?.focus({ preventScroll: true }); } }).observe($('.desk'));

// ---- forms: checked with the back end's own rules before anything is sent; half-typed text is kept in this tab ----
const MONEY = ['fee_cents', 'price_cents'], KEEP = late.DRAFT + location.pathname;
const put = (k, text) => { try { text === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, text); } catch { /* storage blocked: the question on leaving still guards the text */ } };
export function draft() { try { return JSON.parse(sessionStorage.getItem(KEEP)); } catch { return null; } }
export const clean = (form) => { form.dirty = false; form.sent = null; put(KEEP, null); $('.back-text', form).replaceChildren(); };
// Thrown away. After a try without an answer it may be in the list all the same, so the page loads again: false.
export function drop(form) { const unsure = form.sent; clean(form); if (unsure) reload(); return !unsure; }
addEventListener('beforeunload', (e) => { if (!leaving && [...document.forms].some((f) => f.dirty)) { e.preventDefault(); e.returnValue = true; } }); // returnValue: Safari 16

export function fill(form, row) {
  for (const [k, v] of Object.entries(row)) {
    const el = form.elements[k]; if (!el) continue;
    if (el.type === 'checkbox') { el.checked = !!v; continue; }
    const text = v === null || v === undefined ? '' : MONEY.includes(k) && typeof v === 'number' ? dollars(v) : String(v);
    if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === text)) el.append(new Option(text, text)); // never drop a value this list does not know
    el.value = text; if (!text && el[0]?.type === 'radio') for (const r of el) r.checked = !r.value; // Chrome does nothing when a group is set to ''
  }
}
export const MONEY_HELP = 'Type it as 3, 3.5 or $3.50';
const raw = (form, area) => Object.fromEntries(Object.keys(RULES[area]).filter((k) => form.elements[k]).map((k) => { const el = form.elements[k]; return [k, el.type === 'checkbox' ? Number(el.checked) : el.value]; }));
export function read(form, area, row = {}) {
  const body = raw(form, area), odd = {};
  for (const k of MONEY) if (k in body) { const c = (k === 'price_cents' ? itemCents : cents)(body[k]); if (c === undefined) odd[k] = MONEY_HELP; else if (c > RULES[area][k].max) odd[k] = 'Up to ' + dollars(RULES[area][k].max); body[k] = odd[k] ? null : c; }
  const { errors, v } = check(area, { ...row, ...body }); return { errors: { ...errors, ...odd }, v, changed: Object.keys(body).filter((k) => v[k] !== (row[k] ?? (row.id ? null : undefined))) };
}
// A line that comes and goes: its words stay while it folds away (admin.css), and go then, or a screen reader still reads them with the field.
export const line = (el, text) => { if (text) el.textContent = text; else setTimeout(() => { if (el.hidden) el.textContent = ''; }, 200); el.hidden = !text; };
export function mark(form, k, text) { // text = what is wrong; '' = back to the help line
  const box = $('[data-f="' + k + '"]', form); if (!box) return false;
  const small = $('small', box); if (!small) return false; if (text) box.hidden = false; small.dataset.help ??= small.textContent; line(small, text || small.dataset.help); box.classList.toggle('bad', !!text);
  for (const el of $$('input, select, textarea', box)) text ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return true;
}
// An add without an answer may have saved. sent = what went out, and the rows just like it that were there before: one more of them is ours.
const alike = (sent, rows) => rows.filter((r) => Object.keys(sent.v).every((k) => (r[k] ?? null) === sent.v[k]));
const ours = (sent, rows) => alike(sent, rows).find((r) => !sent.ids.includes(r.id));
export const BEFORE = 'It had saved the first time, so it is there once.';
// o: { area (its rules), path and list (when they are not the area), row (null = new; live() may change it), rows() (the loaded list), plus (what a new row has besides), live(), more() (what to keep of a half-typed form besides its fields), wrong() (what is missing besides the rules, by field), sure(v, changed),
// done(row, button, sent: true, false = nothing changed, 'before' = an earlier try had saved), found() (load the list again) }
export function useForm(form, o) {
  const said = $('.said', form), area = o.area; said.replaceChildren(); $('.back-text', form).replaceChildren(); form.dirty = false; form.sent = null; for (const b of $$('[data-f]', form)) mark(form, b.dataset.f, '');
  const note = () => { form.dirty = true; put(KEEP, JSON.stringify({ area, id: o.row?.id ?? null, values: { ...raw(form, area), ...o.more?.() }, sent: form.sent })); };
  form.oninput = ({ target: el }) => {
    const k = el.name, max = RULES[area][k]?.max, long = RULES[area][k]?.type !== 'int' && el.value.length > max * .8;
    if (k) { mark(form, k, ''); if (long) line($('[data-f="' + k + '"] small', form), el.value.length + ' of ' + max + ' characters'); }
    const go = () => { o.live?.(); note(); }; el.type === 'radio' ? swap(go) : go(); // note() after live(), which can change other fields. A choice can bring whole fields
  };
  const say = (...slabs) => { said.replaceChildren(...slabs); said.scrollIntoView({ block: 'end' }); };
  const show = (errors) => {
    const lost = Object.entries(errors).filter(([k, text]) => !mark(form, k, text)); if (lost.length) say(slab('red', 'Not saved', lost.map(([k, t]) => k + ': ' + t).join('. ')));
    const first = $('.bad :is(input, select, textarea)', form); first?.focus(); tell(n(Object.keys(errors).length, 'field needs', 'fields need') + ' another look.');
  };
  const failed = (res, by) => say(problem(res, () => form.requestSubmit(by), form.sent ? 'May not have saved' : 'Not saved', ' What you typed is kept.'));
  // The try without an answer had saved. Text typed since then is something else: it stays, for a save of its own.
  const found = (row, by, v) => {
    if (JSON.stringify({ ...v, ...o.plus }) === JSON.stringify(form.sent.v)) { clean(form); return o.done(row, by, 'before'); }
    form.sent = null; note(); o.found(); say(slab('lime', 'Saved the first time', (row.title ?? row.name ?? md(row.date)) + ' is in the list. What you typed since then is not saved yet.'));
  };
  // Gives back what to do when the form is free again.
  async function save(by) {
    said.replaceChildren(); const { errors, v, changed } = read(form, area, o.row ?? {}); Object.assign(errors, o.wrong?.());
    if (Object.keys(errors).length) return () => show(errors);
    if (o.row && !changed.length) return () => { clean(form); return o.done(o.row, by, false); };
    if (form.sent) {
      const res = await act(by, 'Looking', () => api('GET', o.list ?? area)); if (!res.ok) return () => failed(res, by);
      const row = ours(form.sent, res.data.rows); if (row) return () => found(row, by, v);
    }
    form.sent = null; if (!(await (o.sure?.(v, changed) ?? true))) return note;
    if (!o.row) { form.sent = { v: { ...v, ...o.plus } }; form.sent.ids = alike(form.sent, o.rows()).map((r) => r.id); }
    note(); const res = await act(by, 'Saving', () => api(o.row ? 'PATCH' : 'POST', (o.path ?? area) + (o.row ? '/' + o.row.id : ''), Object.fromEntries((o.row ? changed : Object.keys(v)).map((k) => [k, v[k]]))));
    if (res.ok) return () => { clean(form); return o.done(res.data.row, by, true); };
    if (res.status >= 400 && res.status < 500 && res.status !== 401) { form.sent = null; note(); } // refused, so surely not saved; api.js also gives 401 for a page that is not ours
    return () => (Object.keys(res.data.fields ?? {}).length ? show(res.data.fields) : failed(res, by));
  }
  let ending = false; // saved, and the form is still there until the page changes: a second Enter would save it twice
  form.onsubmit = async (e) => {
    e.preventDefault(); if (form.busy || ending) return; let next;
    form.busy = true; try { next = await save(e.submitter ?? $('button[type="submit"]', form)); } finally { form.busy = false; }
    ending = true; try { await next?.(); } finally { ending = false; }
  };
  // A half-typed form from before a reload, with the list just loaded: put it back and say so.
  form.revive = (kept) => {
    fill(form, kept.values); form.sent = kept.sent ?? null; o.live?.(); const row = form.sent && ours(form.sent, o.rows());
    $('.back-text', form).replaceChildren(slab('yellow', 'Your text is back', 'It is not saved yet.'));
    if (row) return found(row, {}, read(form, area).v);
    form.oninput({ target: $('input', form) });
  };
  o.live?.();
}
export const revive = (form, kept) => form.revive(kept);

async function copy(btn, text, done) {
  try { await navigator.clipboard.writeText(text); btn.textContent = done; tell(done); }
  catch { const box = h('textarea', { readOnly: true, rows: 3, 'aria-label': 'Text to copy' }); box.value = text; swap(() => { btn.after(box); box.focus(); box.select(); }); }
}
// Copy the emails, and with more than one the warning that goes with it. message = a ready text to send them. No emails, no button.
export function copyBtn(emails, message) {
  const list = [...new Set(emails.filter(Boolean))], one = list.length === 1; if (!list.length) return [];
  return [quiet(one ? 'Copy email' : 'Copy ' + n(list.length, 'email'), (e) => copy(e.currentTarget, list.join(', '), 'Copied ' + n(list.length, 'email'))),
    message ? quiet('Copy a message', (e) => copy(e.currentTarget, message, 'Copied: ' + message)) : null, one ? null : h('span', { class: 'sub bcc' }, 'Paste them into Bcc, so players do not see each other’s addresses.')];
}
// Opened from a link such as /admin/shop/?add=single: read it once, then tidy the address so a reload does not open it again.
export function asked(...keys) { const q = new URLSearchParams(location.search), got = Object.fromEntries(keys.map((k) => [k, q.get(k)])); for (const k of keys) q.delete(k); history.replaceState(history.state, '', location.pathname + (q.size ? '?' + q : '')); return got; }
// The list that just changed: bring the row into view and leave a line in it saying what happened.
export const did = (text, undo) => h('p', { class: 'did' }, h('span', {}, text), undo ? quiet('Undo', undo) : null);
export function land(id) { const el = document.getElementById(id); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest' }); moved(); }

// ---- changes the page before this one left without an answer (late.js). settled = every one of them is looked at ----
const list = h('div', { class: 'late' });
async function chase(note, old) {
  const { done, ask: other, bad, sent } = await late.settle(note, api), it = late.say(note) + '. ', out = bad?.status === 401 || bad?.status === 403;
  if (done) dispatchEvent(new CustomEvent('item', { detail: done }));
  if (!bad && !done && new URLSearchParams(location.search).get('item') === note.id) return; // opened from "Check it.": shop.js says it in the row
  const again = (e) => act(e.currentTarget, 'Saving', () => chase(note, line)), line = bad ? slab('red', out ? 'Signed out' : 'Not saved', h('span', {}, 'One change ' + (sent ? 'did not save: ' : 'may not have saved: ') + it), out ? quiet('Reload', reload) : quiet('Try again', again))
    : done ? old && slab('lime', 'Saved', it) : slab('yellow', 'Not sure', h('span', {}, 'One change may not have saved: ' + it), h('a', { class: 'more', href: '/admin/shop/?item=' + encodeURIComponent(note.id) }, 'Check it.'));
  if (!line) return; line.setAttribute('role', bad ? 'alert' : 'status');
  await news(() => { if (old) old.replaceWith(line); else list.append(line); if (!list.isConnected) $('main').prepend(list); });
}
export const settled = (async () => { for (const note of late.all()) await chase(note); })();

// The clock is the real one: a page left open into the next hour or day loads again when somebody comes back to it.
const start = now();
addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine && isOld(start, now(), TZ) && ![...document.forms].some((f) => f.dirty || f.busy)) reload(); });
// Loaded again on the step of a pane that is not open any more: off it, or the next Back would seem to do nothing.
addEventListener('load', () => setTimeout(() => { if (step() && !draft() && !$('.pane[open]')) history.back(); })); // after load: a step back while the page still loads can stop it
