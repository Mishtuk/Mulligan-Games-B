// Concept clock from order 01: Saturday, December 26, 2026, 3:30 pm. Swap for new Date() in the real build.
const NOW = new Date(2026, 11, 26, 15, 30);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)');
const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hour = (h) => (h === 24 ? 'midnight' : h === 12 ? 'noon' : (h % 12) + (h < 12 ? 'AM' : 'PM'));

/* Hours and open now */
{
  const rows = $$('#hours tr');
  const row = (d) => rows.find((r) => +r.dataset.d === d % 7);
  const today = NOW.getDay(), h = NOW.getHours() + NOW.getMinutes() / 60, t = row(today).dataset;
  row(today).classList.add('today');
  $('th', row(today)).append(', today');
  let text;
  if (t.o && h >= +t.o && h < +t.c) text = ['Open now', 'till ' + hour(+t.c)];
  else {
    let d = today; if (!t.o || h >= +t.o) do d++; while (!row(d).dataset.o);
    text = ['Closed', 'opens ' + (d === today ? '' : DAYS[d % 7] + ' ') + hour(+row(d).dataset.o)];
  }
  $$('#now span').forEach((s, i) => { s.textContent = text[i]; });
  const a = $('#open a'), b = document.createElement('b');
  b.textContent = text[0]; a.replaceChildren(b, ' ' + text[1]);
}

/* Tear a tab, or mulligan for another night */
{
  const poster = $('#poster'), strip = $('#tabs'), tabs = $$('a', strip), say = $('#say');
  const id = (tab) => tab.hash.slice(1);
  let now = tabs[0], job = 0, bag = [];

  // Letterpress lock-up: every line is let out or squeezed (font width axis) until it fills the same measure.
  const fit = () => [$('#p-time'), $('.what', poster)].forEach((el) => {
    el.style.fontSize = ''; el.style.display = 'inline-block'; el.style.width = 'auto';
    const max = $('.under', poster).clientWidth;
    let lo = 50, hi = 150;
    for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; el.style.fontStretch = mid + '%'; el.offsetWidth > max ? hi = mid : lo = mid; }
    el.style.fontStretch = lo + '%';
    if (el.offsetWidth > max) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * max / el.offsetWidth + 'px';
    el.style.display = el.style.width = '';
  });

  strip.setAttribute('role', 'tablist'); strip.setAttribute('aria-label', 'Pick a day');
  poster.setAttribute('role', 'tabpanel');
  tabs.forEach((t, i) => { t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', 'poster'); t.id = 'tab-' + id(t); t.style.setProperty('--i', i); });

  const mark = (tab) => tabs.forEach((t) => {
    t.classList.toggle('gone', t === tab); t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1;
  });
  const night = (tab) => {
    const el = $('#' + id(tab)), date = new Date(el.dataset.date + 'T12:00'), days = Math.round((date - NOW) / 864e5);
    return { el, date, lead: $('[data-lead]', el), rest: $$('li:not([data-lead])', el), name: days < 1 ? 'Tonight' : days < 2 ? 'Tomorrow' : DAYS[date.getDay()] };
  };
  const fill = (tab) => {
    const { el, date, lead, rest, name } = night(tab);
    poster.dataset.ink = el.dataset.ink; poster.setAttribute('aria-labelledby', tab.id);
    $('#p-when').textContent = name;
    $('#p-date').textContent = date.toLocaleDateString('en-US', { weekday: name === DAYS[date.getDay()] ? undefined : 'long', month: 'long', day: 'numeric' });
    poster.classList.toggle('closed', !lead);
    $('#p-time').textContent = lead ? $('time', lead).textContent : 'Closed';
    $('#p-what').textContent = lead ? lead.dataset.short : 'Back Wednesday, 2PM';
    $('#p-fee').textContent = lead ? $('em', lead)?.textContent ?? '' : '';
    $('#p-also').replaceChildren(...rest.map((r) => {
      const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = $('time', r).textContent;
      li.append(b, ' ' + $('b', r).textContent, $('em', r) ? ', ' + $('em', r).textContent : '');
      if (name === 'Tonight' && parseInt(r.dataset.at) <= NOW.getHours()) li.append('. On now');
      return li;
    }));
    $('#btn-keep').hidden = !lead; $('#btn-keep').setAttribute('aria-label', 'Keep ' + DAYS[date.getDay()] + ', save it to your calendar'); $('#btn-keep').textContent = 'Keep ' + DAYS[date.getDay()].slice(0, 3);
    $('#hint').textContent = lead ? 'Keep it on your calendar, or draw another night.' : 'Mulligan draws a night we are open.';
    fit();
  };
  const show = async (tab, torn) => {
    const me = ++job; now = tab;
    if (torn) { tab.classList.add('fall'); }
    poster.style.setProperty('--next', getComputedStyle(tab).getPropertyValue('--ink'));
    poster.classList.remove('pull', 'stamp'); void poster.offsetWidth; poster.classList.add('pull');
    await wait(340);
    tab.classList.remove('fall');
    if (me !== job) return;
    mark(tab); fill(tab); poster.classList.remove('pull'); poster.classList.add('stamp');
  };

  strip.addEventListener('click', (e) => { const t = e.target.closest('a'); if (!t) return; e.preventDefault(); if (t !== now) show(t, true); });
  strip.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 6 }[e.key];
    if (e.key === ' ') { e.preventDefault(); document.activeElement.click(); }
    if (to === undefined || i < 0) return;
    e.preventDefault(); const t = tabs[(to + 7) % 7]; t.focus(); show(t, true);
  });

  $('#btn-mull').addEventListener('click', async () => {
    if (!bag.length) bag = tabs.filter((t) => $('[data-lead]', $('#' + id(t))));
    bag = bag.filter((t) => t !== now);
    const [next] = bag.splice(Math.floor(Math.random() * bag.length), 1);
    tabs.forEach((t) => t.classList.remove('gone'));
    strip.classList.remove('shuffle'); void strip.offsetWidth; strip.classList.add('shuffle');
    await wait(420); strip.classList.remove('shuffle');
    await show(next);
    const n = night(next); say.textContent = 'You drew ' + n.name + ': ' + $('time', n.lead).textContent + ' ' + $('b', n.lead).textContent;
  });

  $('#btn-keep').addEventListener('click', () => {
    const { el, lead } = night(now), day = el.dataset.date.replaceAll('-', '');
    const list = $$('li', el).map((r) => $('time', r).textContent + ' ' + $('b', r).textContent + ($('em', r) ? ' ' + $('em', r).textContent : '')).join('\\n');
    // Floating local time on purpose: the shop and its players share one timezone.
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mulligan Games//Week//EN', 'BEGIN:VEVENT', 'UID:' + day + '@mulligan-games', 'DTSTAMP:' + day + 'T000000Z',
      'DTSTART:' + day + 'T' + lead.dataset.at.replace(':', '') + '00', 'SUMMARY:' + $('b', lead).textContent + ' at Mulligan Games',
      'LOCATION:445 York Road\\, Warminster\\, PA 18974', 'DESCRIPTION:' + list, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'mulligan-' + el.id + '.ics' });
    a.click(); URL.revokeObjectURL(a.href);
    $('#btn-keep').textContent = 'Kept'; $('#hint').textContent = 'Saved as a calendar file. See you then.'; say.textContent = 'Calendar file saved. See you then.';
  });

  $('#keep').hidden = $('#hint').hidden = false;
  mark(now); fill(now);
  document.fonts.ready.then(fit);
  addEventListener('resize', fit);
}

/* New release beside the poster: turns every 7 s, has a pause, stops on hover and focus */
{
  const hot = $('#hot'), pick = $('#pick'), slides = $$('.slide', hot);
  let at = 0, paused = still.matches, held = false;
  const go = (i) => { at = i; slides.forEach((s, n) => s.classList.toggle('on', n === i)); names.forEach((b, n) => b.setAttribute('aria-current', n === i)); };
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); pick.append(b); return b; };
  const names = slides.map((s, i) => button(s.dataset.name, () => { go(i); stop(true); }));
  const toggle = button('', () => stop(!paused));
  const stop = (p) => { paused = p; toggle.textContent = p ? 'Play' : 'Pause'; };
  stop(paused); go(0); pick.hidden = false;
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout']]) { hot.addEventListener(on, () => held = true); hot.addEventListener(off, () => held = false); }
  setInterval(() => { if (!paused && !held && !document.hidden && scrollY < innerHeight / 2) go((at + 1) % slides.length); }, 7000);
}

/* Sun and moon */
{
  const root = document.documentElement, b = $('#theme');
  const label = () => b.setAttribute('aria-label', 'Switch to ' + (root.dataset.theme === 'light' ? 'dark' : 'light') + ' mode');
  b.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} label(); });
  label();
}
