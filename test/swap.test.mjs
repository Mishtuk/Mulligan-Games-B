// One way for a part of the page to become another (js/theme.js), run without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';

let calm = false, shown = [], end = [];
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms)), style = {}, btn = { setAttribute() {}, addEventListener() {}, classList: { remove() {}, toggle() {}, add() {} } }, on = {};
Object.assign(globalThis, { matchMedia: () => ({ get matches() { return calm; } }), CSS: { supports: () => true }, scrollY: 0, innerHeight: 600, addEventListener: (n, f) => { on[n] = f; }, reportError: (e) => shown.push('error ' + e.message),
  document: { documentElement: { style, dataset: {}, scrollHeight: 0 }, querySelector: () => btn, startViewTransition(f) { const finished = new Promise((r) => end.push(r)); shown.push('picture'); return { types: new Set(), ready: Promise.resolve(), finished, updateCallbackDone: wait().then(f) }; } } });
const { news, swap } = await import('../public/js/theme.js'), start = () => { shown = []; }, say = (x) => () => { shown.push(x + ' ' + style.viewTransitionName); };

test('two presses before the picture is taken are one change; one that fails does not stop the other; only the old look is a picture', async () => {
  start(); swap(() => { throw new Error('a'); }); await swap(say('b')); assert.deepEqual(shown, ['picture', 'error a', 'b none']); end.pop()(); await wait(); assert.equal(style.viewTransitionName, '');
});
test('what a change sets off by itself belongs to it: no second picture', async () => {
  start(); await swap(() => { Promise.resolve().then(() => swap(say('inside'))); }); await wait(5); assert.deepEqual(shown, ['picture', 'inside none']);
});
test('an answer from the store lets the sheet before finish, and is written at once while somebody scrolls', async () => {
  start(); const n = news(say('answer')); await wait(5); assert.deepEqual(shown, [], 'it waits'); end.pop()(); await n; assert.deepEqual(shown, ['picture', 'answer none']); end.pop()(); await wait();
  start(); on.scroll(); await news(say('rolling')); assert.deepEqual(shown, ['rolling ']);
});
test('under reduced motion everything changes at once', () => { calm = true; start(); swap(say('now')); assert.deepEqual(shown, ['now ']); calm = false; });
test('a form that was sent cannot be sent again before it is off the page', async () => {
  const node = () => ({ classList: { toggle() {} }, dataset: {}, focus() {}, addEventListener() {}, replaceChildren() {}, querySelector: () => node(), lastChild: { textContent: 'x' } }), press = {}, send = { textContent: 'Send' }, sent = Object.assign(node(), { hidden: true }); let posts = 0;
  const form = { id: 'contact', dataset: {}, elements: {}, hidden: false, querySelectorAll: () => [], addEventListener: (n, f) => { press[n] = f; }, querySelector: (s) => (s === '[type=submit]' ? send : s === '.said' ? node() : null) };
  Object.assign(document, { getElementById: (id) => (id === 'contact-sent' ? sent : null), createElement: () => ({}), querySelector: () => null }); globalThis.FormData = class extends Map { constructor() { super([['name', 'Sam'], ['email', 'sam@example.com'], ['message', 'Hi']]); } };
  globalThis.fetch = async () => { posts++; return { url: 'https://x/?sent=contact', status: 200, body: null }; }; const { startForm } = await import('../public/js/forms.js'); startForm(form, { done: () => ['Sent', 'x'] });
  for (let i = 0; i < 300; i++) { if (!form.hidden) press.submit({ preventDefault() {} }); await Promise.resolve(); } await wait(60); assert.ok(form.hidden); assert.equal(posts, 1); assert.equal(send.textContent, 'Send'); end.pop()();
});
