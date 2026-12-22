// The four forms. Field rules come from the store's rules.js; the words for each mistake are on the field (data-empty, data-bad).
import { check, RULES } from '/public/js/rules.js';
import { send, spam } from './fixtures.js';

const WHY = { 0: ['No connection', 'Everything you typed is still here. Check your internet, then send it again.'], 429: ['That was a lot of tries', 'Everything you typed is still here. Wait a minute, then send it again.'] };

// done({ waitlist, data }) gives the heading and the lines for the "sent" panel. more(data) checks what rules.js has no single rule for: { errors: [[element, words]] }.
export function startForm(form, { done, more = () => [], reset = () => {} }) {
  const q = (s) => form.querySelector(s), rule = form.id, btn = q('[type=submit]'), label = btn.textContent, said = q('.said'), sent = document.getElementById(rule + '-sent'), helps = new Map(), wrong = new Set();
  const box = (f) => f.closest('.field'), help = (f) => box(f).querySelector('small');
  for (const f of form.querySelectorAll('.field :is(input, select, textarea)')) if (help(f)) helps.set(box(f), help(f).textContent);
  function mark(f, words) {
    const b = box(f), s = help(f); b.classList.toggle('bad', !!words); s.textContent = words || helps.get(b); s.hidden = !s.textContent;
    for (const x of b.querySelectorAll('input, select, textarea')) if (words) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid');
    if (words) wrong.add(f); else wrong.delete(f);
  }
  const values = () => new FormData(form);
  function mistakes() {
    const { errors } = check(rule, Object.fromEntries(values()));
    const list = Object.keys(errors).map((k) => { const f = q('[name="' + k + '"]'), box = form.elements[k], v = box.value ?? ''; return [f, String(v).trim() ? f.dataset.bad : f.dataset.empty]; });
    return [...list, ...more()].sort(([a], [b]) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
  }
  const show = (ink, [title, text]) => { said.className = 'said msg ink-' + ink; said.querySelector('b').textContent = title; said.querySelector('span').textContent = text; said.hidden = false; };
  // A mistake is only taken back while you type, never added.
  form.addEventListener('input', (e) => { const f = [...wrong].find((w) => box(w) === box(e.target)); if (f && !mistakes().some(([m]) => m === f)) mark(f, ''); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (btn.ariaDisabled === 'true') return;
    const bad = mistakes(); for (const f of [...wrong]) mark(f, ''); said.hidden = true;
    if (bad.length) { for (const [f, words] of bad) mark(f, words); bad[0][0].focus(); return; }
    btn.ariaDisabled = 'true'; btn.textContent = 'Sending'; const data = values(), r = await send(rule, data); btn.ariaDisabled = null; btn.textContent = label;
    if (!r.ok) { show('red', WHY[r.status] ?? ['That did not go through', form.dataset.refused]); said.focus(); return; }
    const [title, ...lines] = done({ waitlist: r.waitlist, data }); sent.classList.toggle('ink-yellow', !!r.waitlist); sent.classList.toggle('ink-lime', !r.waitlist);
    sent.querySelector('b').textContent = title; sent.querySelector('.lines').replaceChildren(...lines.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
    form.hidden = true; sent.hidden = false; sent.focus();
  });
  sent.querySelector('button')?.addEventListener('click', () => { form.reset(); reset(); form.hidden = false; sent.hidden = true; form.querySelector('.field :is(input:not([type=radio]), select, textarea)').focus(); });
  if (spam === 'ask') q('.robot').hidden = false;
  if (spam === 'blocked') { q('.shut-out').hidden = false; btn.hidden = true; }
  return { mark };
}
export { RULES };
