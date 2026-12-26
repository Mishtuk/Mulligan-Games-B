// The four forms. Field rules come from rules.js; the words for each mistake are on the field (data-empty, data-bad).
import { send } from './api.js';
import { check } from './rules.js';
import { swap } from './theme.js';

const WHY = { 0: ['No connection', 'Everything you typed is still here. Check your internet, then send it again.'],
  403: ['That was not accepted', 'What you typed is still here. Copy it, reload the page and send it again, or ask at the counter.'],
  429: ['That was a lot of tries', 'Everything you typed is still here. Wait a minute, then send it again.'] };

// done({ waitlist, data }) gives the heading and the lines for the "sent" panel.
export function startForm(form, { done, reset = () => {} }) {
  const q = (s) => form.querySelector(s), rule = form.id, btn = q('[type=submit]'), said = q('.said'), sent = document.getElementById(rule + '-sent'), helps = new Map(), wrong = new Set();
  const box = (f) => f.closest('.field'), help = (f) => box(f).querySelector('small'), spam = spamCheck(form, btn);
  for (const f of form.querySelectorAll('.field :is(input, select, textarea)')) if (help(f)) helps.set(box(f), help(f).textContent);
  function mark(f, words) {
    const b = box(f), s = help(f), say = words || helps.get(b); b.classList.toggle('bad', !!words); s.style.minHeight = words ? s.offsetHeight + 'px' : ''; /* a short mistake in the place of a longer help line: nothing under it moves up */ if (say) s.textContent = say; else setTimeout(() => { if (s.hidden) s.textContent = ''; }, 200); s.hidden = !say; // the words stay while their line folds away
    for (const x of b.querySelectorAll('input, select, textarea')) if (words) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid');
    if (words) wrong.add(f); else wrong.delete(f);
  }
  const values = () => new FormData(form);
  function mistakes() {
    const { errors } = check(rule, Object.fromEntries(values()));
    const list = Object.keys(errors).map((k) => { const f = q('[name="' + k + '"]'), v = form.elements[k].value ?? ''; return [f, String(v).trim() ? f.dataset.bad : f.dataset.empty]; });
    return list.sort(([a], [b]) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
  }
  const show = ([title, text]) => { said.className = 'said msg ink-red'; said.querySelector('b').textContent = title; said.querySelector('span').textContent = text; said.hidden = false; };
  // A mistake is only taken back while you type, never added. An old refusal goes with the first change.
  form.addEventListener('input', (e) => { said.hidden = true; const f = [...wrong].find((w) => box(w) === box(e.target)); if (f && !mistakes().some(([m]) => m === f)) mark(f, ''); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (btn.ariaDisabled === 'true') return;
    const bad = mistakes(); for (const f of [...wrong]) mark(f, ''); said.hidden = true;
    if (bad.length) { for (const [f, words] of bad) mark(f, words); const [[first]] = bad; first.focus(); box(first).scrollIntoView({ block: 'nearest' }); return; } // a field that already has the focus is not scrolled to by focus()
    const label = btn.textContent; btn.ariaDisabled = 'true'; btn.textContent = 'Sending';
    await spam.token(); const data = values(), r = await send(rule, data), free = () => { btn.ariaDisabled = null; btn.textContent = label; }; spam.reset();
    if (!r.ok) { free(); show(WHY[r.status] ?? ['That did not go through', form.dataset.refused]); said.focus(); return; }
    swap(() => { free(); /* not before: until this runs the filled-in form is still there, and would send twice */ const { waitlist } = r.data, [title, ...lines] = done({ waitlist, data }); sent.classList.toggle('ink-yellow', waitlist); sent.classList.toggle('ink-lime', !waitlist);
    sent.querySelector('b').textContent = title; sent.querySelector('.lines').replaceChildren(...lines.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
    const way = document.querySelector('.foot-bar [href*=instagram]')?.cloneNode(true), last = sent.querySelector('.lines').lastChild, [before, after] = last.textContent.split('Instagram');
    if (way && after) { way.target = '_blank'; last.replaceChildren(before, way, after); } // the way there is in the sentence. In a tab of its own: this page forgets what was sent when you leave it
    form.hidden = true; sent.hidden = false; sent.focus(); });
  });
  // Start another. Also on leaving the page and on coming back to it: the next person at a shared phone finds an empty form, not what was sent.
  // On leaving, because a browser that loads the page again fills in the fields as they were left.
  const again = () => { form.reset(); reset(); sent.querySelector('.lines').replaceChildren(); form.hidden = false; sent.hidden = true; };
  sent.querySelector('button.all')?.addEventListener('click', () => swap(() => { again(); form.querySelector('.field [name]:not([type=radio])').focus(); })); // a field without a name is a question that is out of sight again (Shop, "Which one?")
  for (const when of ['pagehide', 'pageshow']) addEventListener(when, () => { if (!sent.hidden) again(); });
  btn.disabled = false; // off in the page itself: without this script it would lead nowhere
  return { mark };
}

// Cloudflare's spam check, only there on a build with a site key (src/components/FormEnd.astro). It puts its token in the form by itself, good for one send.
function spamCheck(form, btn) {
  if (!form.querySelector('.cf-turnstile')) return { token: async () => {}, reset: () => {} };
  const shut = (yes) => { form.querySelector('.shut-out').hidden = !yes; btn.hidden = yes; return true; }; // true: the error is dealt with here
  window.spamFailed = () => shut(true); window.spamPassed = () => shut(false);
  const look = () => { if (!window.turnstile) shut(true); }; // a blocker, or no way to Cloudflare
  if (document.readyState === 'complete') look(); else addEventListener('load', look);
  return { // Somebody faster than the check waits a moment for it. Without a token the store refuses, and the next try has a new one.
    token: async () => { for (let n = 0; n < 40 && !form.elements['cf-turnstile-response']?.value; n++) await new Promise((r) => setTimeout(r, 200)); },
    reset: () => window.turnstile?.reset() };
}
// Lines with something on them: one card or set each.
export const lineCount = (s) => s.split('\n').filter((l) => l.trim()).length;
