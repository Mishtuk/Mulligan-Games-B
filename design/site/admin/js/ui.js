// Parts every managers' screen uses: page building, the back end, messages, questions, panes and forms. All text goes in as text, never as HTML.
import '/design/site/js/theme.js';
import { zoned } from '/public/js/hours.js';
import { RULES, check } from '/public/js/rules.js';
import { admin, demo, now, reset } from './fixtures.js'; // the coder: admin from api.js, now = () => new Date(), demo and reset from the preview build only
import { cents, dollars, n } from './words.js';

export { now };
export const TZ = 'America/New_York';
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

// ---- the back end ----
export async function api(method, path, body) {
  const res = await admin(method, path, body);
  if (res.data?.note) $('.demo span').textContent = res.data.note;
  return res;
}
// Several lists at once: all of them, or the first that failed.
export async function all(...paths) { const got = await Promise.all(paths.map((p) => api('GET', p))); return got.find((r) => !r.ok) ?? { ok: true, data: got.map((r) => r.data) }; }
export async function counts() {
  const { ok, data } = await api('GET', 'me'); if (!ok) return null;
  const c = data.counts, sum = c.requests + c.buylists + c.contacts;
  for (const el of $$('[data-count]')) { el.textContent = sum || ''; el.hidden = !sum; }
  $('#me').textContent = 'Signed in as ' + data.email; return c;
}

// ---- messages: a slab with a word first ----
export const slab = (ink, head, ...more) => h('div', { class: 'msg ink-' + ink }, h('b', {}, head), ...more);
let leaving = false;
export function problem(res, again, head = 'Not saved', kept = '') {
  const out = res.status === 401 || res.status === 403, text = head === 'Not loaded' && res.status >= 500 ? 'Something went wrong on our side.' : res.data.error;
  const el = slab('red', out ? 'Signed out' : head, h('span', {}, text + kept + ' '), out ? h('button', { type: 'button', class: 'more', onclick: () => { leaving = true; location.reload(); } }, 'Reload') : quiet('Try again', again));
  el.setAttribute('role', 'alert'); return el;
}
export async function load(box, what, get, draw) {
  box.replaceChildren(h('p', { class: 'wait', role: 'status' }, 'Loading ' + what));
  const res = await get();
  if (res.ok) draw(res.data); else box.replaceChildren(problem(res, () => load(box, what, get, draw), 'Not loaded'));
}
export async function act(btn, word, job) {
  if (btn.getAttribute('aria-disabled')) return;
  const was = [...btn.childNodes]; btn.setAttribute('aria-disabled', 'true'); btn.textContent = word;
  try { return await job(); } finally { btn.removeAttribute('aria-disabled'); btn.replaceChildren(...was); }
}

// ---- a question first. Focus starts on the answer that changes nothing. other = a third answer; then this gives 'other' ----
export function ask({ title, body = [], yes, no = 'Keep it', other, ink = 'red' }) {
  return new Promise((done) => {
    const d = h('dialog', { class: 'ask paper' }, h('h2', { id: 'ask-h' }, title), ...body, h('div', { class: 'acts' },
      h('button', { type: 'button', class: 'btn on-ink ink-' + ink, onclick: () => d.close('yes') }, yes), other ? quiet(other, () => d.close('other')) : null, h('button', { type: 'button', class: 'more', autofocus: true, onclick: () => d.close() }, no)));
    d.setAttribute('aria-labelledby', 'ask-h'); d.onclose = () => { d.remove(); done(d.returnValue === 'other' ? 'other' : d.returnValue === 'yes'); };
    $('.page').append(d); d.showModal();
  });
}

// ---- panes: beside the list when there is room (--wide in admin.css), over it on a phone ----
const wide = () => getComputedStyle($('.desk')).getPropertyValue('--wide').trim() === '1';
const place = (p) => (wide() ? p.show() : p.showModal());
let opener = '';
export const isWide = wide;
export async function openPane(pane, from = '') {
  if (!(await closePane())) return false;
  opener = from; place(pane); pane.scrollTop = 0; $('h2', pane).focus({ preventScroll: true }); return true;
}
// Asks first when something is half typed. sure = already saved, or already asked.
export async function closePane(sure) {
  const p = $('.pane[open]'), f = p && $('form', p); if (!p) return true;
  if (f?.dirty && !sure && !(await ask({ title: 'Leave without saving?', body: [h('p', {}, 'What you typed is not saved yet.')], yes: 'Throw it away', no: 'Keep typing' }))) return false;
  if (f) clean(f);
  p.close(); document.getElementById(opener)?.focus({ preventScroll: true }); return true;
}
for (const p of $$('.pane')) { p.addEventListener('cancel', (e) => { e.preventDefault(); closePane(); }); $('.close', p).onclick = () => closePane(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('dialog:modal') && $('.pane[open]')) closePane(); });
new ResizeObserver(() => { const p = $('.pane[open]'); if (p && p.matches(':modal') === wide()) { const on = document.activeElement; p.close(); place(p); on?.focus({ preventScroll: true }); } }).observe($('.desk'));

// ---- forms: checked with the back end's own rules before anything is sent; half-typed text is kept in this tab ----
const MONEY = ['fee_cents', 'price_cents'], KEEP = 'draft ' + location.pathname;
const put = (k, text) => { try { text === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, text); } catch { /* storage blocked: the question on leaving still guards the text */ } };
export function draft() { try { return JSON.parse(sessionStorage.getItem(KEEP)); } catch { return null; } }
export const clean = (form) => { form.dirty = false; put(KEEP, null); };
addEventListener('beforeunload', (e) => { if (!leaving && [...document.forms].some((f) => f.dirty)) { e.preventDefault(); e.returnValue = true; } }); // returnValue: Safari 16

export function fill(form, row) {
  for (const [k, v] of Object.entries(row)) {
    const el = form.elements[k]; if (!el) continue;
    if (el.type === 'checkbox') { el.checked = !!v; continue; }
    const text = v === null || v === undefined ? '' : MONEY.includes(k) && typeof v === 'number' ? dollars(v) : String(v);
    if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === text)) el.append(new Option(text, text)); // never drop a value this list does not know
    el.value = text;
  }
}
const raw = (form, area) => Object.fromEntries(Object.keys(RULES[area]).filter((k) => form.elements[k]).map((k) => { const el = form.elements[k]; return [k, el.type === 'checkbox' ? Number(el.checked) : el.value]; }));
export function read(form, area, row = {}) {
  const body = raw(form, area), odd = {};
  for (const k of MONEY) if (k in body) { const c = cents(body[k]); if (c === undefined) odd[k] = 'Money as 3, 3.5 or $3.50'; else if (c > RULES[area][k].max) odd[k] = 'Up to ' + dollars(RULES[area][k].max); body[k] = odd[k] ? null : c; }
  const { errors, v } = check(area, { ...row, ...body }); return { errors: { ...errors, ...odd }, v, changed: Object.keys(body).filter((k) => v[k] !== (row[k] ?? (row.id ? null : undefined))) };
}
export function mark(form, k, text) { // text = what is wrong; '' = back to the help line
  const box = $('[data-f="' + k + '"]', form); if (!box) return false;
  const small = $('small', box); if (!small) return false; small.dataset.help ??= small.textContent; small.textContent = text || small.dataset.help; box.classList.toggle('bad', !!text);
  for (const el of $$('input, select, textarea', box)) text ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return true;
}
// o: { area (its rules), path (when it is not the area), row (null = new; live() may change it), live(), sure(v, changed), done(row, button) }
export function useForm(form, o) {
  const said = $('.said', form); said.replaceChildren(); $('.back-text', form).replaceChildren(); form.dirty = false; for (const b of $$('[data-f]', form)) mark(form, b.dataset.f, '');
  form.oninput = ({ target: el }) => {
    form.dirty = true; put(KEEP, JSON.stringify({ area: o.area, id: o.row?.id ?? null, values: raw(form, o.area) }));
    const k = el.name, max = RULES[o.area][k]?.max, long = RULES[o.area][k]?.type !== 'int' && el.value.length > max * .8;
    if (k) { mark(form, k, ''); if (long) { $('[data-f="' + k + '"] small', form).textContent = el.value.length + ' of ' + max + ' characters'; } }
    o.live?.();
  };
  const show = (errors) => {
    const lost = Object.entries(errors).filter(([k, text]) => !mark(form, k, text)); if (lost.length) said.replaceChildren(slab('red', 'Not saved', lost.map(([k, t]) => k + ': ' + t).join('. '))), said.scrollIntoView({ block: 'end' });
    const first = $('.bad :is(input, select, textarea)', form); first?.focus(); tell(n(Object.keys(errors).length, 'field needs', 'fields need') + ' another look.');
  };
  form.onsubmit = async (e) => {
    e.preventDefault(); const by = e.submitter ?? $('button[type="submit"]', form); if (form.busy) return;
    said.replaceChildren(); const { errors, v, changed } = read(form, o.area, o.row ?? {});
    if (Object.keys(errors).length) return show(errors);
    if (o.row && !changed.length) { clean(form); return o.done(o.row, by, false); }
    if (!(await (o.sure?.(v, changed) ?? true))) return;
    form.busy = true; const res = await act(by, 'Saving', () => api(o.row ? 'PATCH' : 'POST', (o.path ?? o.area) + (o.row ? '/' + o.row.id : ''), Object.fromEntries((o.row ? changed : Object.keys(v)).map((k) => [k, v[k]])))); form.busy = false;
    if (res.ok) { clean(form); return o.done(res.data.row, by, true); }
    if (Object.keys(res.data.fields ?? {}).length) return show(res.data.fields);
    said.replaceChildren(problem(res, () => form.requestSubmit(by), 'Not saved', ' What you typed is kept.')); said.scrollIntoView({ block: 'end' });
  };
  o.live?.();
}
// The page's saved half-typed form, if there is one: put it back and say so.
export function revive(form, kept) { fill(form, kept.values); form.oninput({ target: $('input', form) }); $('.back-text', form).replaceChildren(slab('yellow', 'Your text is back', 'It is not saved yet.')); }

async function copy(btn, text, done) {
  try { await navigator.clipboard.writeText(text); btn.textContent = done; tell(done); }
  catch { const box = h('textarea', { readOnly: true, rows: 3, 'aria-label': 'Text to copy' }); box.value = text; btn.after(box); box.focus(); box.select(); }
}
// Copy the emails, and with more than one the warning that goes with it. message = a ready text to send them. No emails, no button.
export function copyBtn(emails, message) {
  const list = [...new Set(emails.filter(Boolean))], one = list.length === 1; if (!list.length) return [];
  return [quiet(one ? 'Copy email' : 'Copy ' + n(list.length, 'email'), (e) => copy(e.currentTarget, list.join(', '), 'Copied ' + n(list.length, 'email'))),
    message ? quiet('Copy a message', (e) => copy(e.currentTarget, message, 'Copied: ' + message)) : null, one ? null : h('span', { class: 'sub bcc' }, 'Paste them into Bcc, so players do not see each other\'s addresses.')];
}
// Opened from a link such as /admin/shop/?add=single: read it once, then tidy the address so a reload does not open it again.
export function asked(...keys) { const q = new URLSearchParams(location.search), got = Object.fromEntries(keys.map((k) => [k, q.get(k)])); for (const k of keys) q.delete(k); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); return got; }
// The list that just changed: bring the row into view and leave a line in it saying what happened.
export const did = (text, undo) => h('p', { class: 'did' }, h('span', {}, text), undo ? quiet('Undo', undo) : null);
export function land(id) { const el = document.getElementById(id); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest' }); }

if (demo) { $('.demo').hidden = false; $('.demo button').onclick = async () => { if (await ask({ title: 'Start the demo over?', body: [h('p', {}, 'Every change you made in this browser goes back to the sample rows.')], yes: 'Start over', no: 'Keep my changes' })) { leaving = true; await reset(); location.reload(); } }; }
