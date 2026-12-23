// Plain script in the head of Shop and Events, before the first paint. Somebody who comes for a form finds it there: on Shop first on the page, the shelves come below it (shop.css), on Events with a word in place of the night (form.css). shop.js and events.js take the class off.
(() => {
  const d = document.documentElement;
  if (!('form' in document.currentScript.dataset)) {
    if (/[?&](?:hold|want|night)=/.test(location.search)) d.classList.add('asks');
    // Until the page is whole the browser goes to the #part of the address again and again, and the focus goes with it: letters typed after that are lost. So it leaves the address when somebody is in a field, and comes back once that is over, for the card on the way Back.
    const typing = (e) => {
      if (!e.target.closest('.field, #seat')) return; removeEventListener('focusin', typing);
      const { hash } = location, put = (h) => history.replaceState(history.state, '', location.pathname + location.search + h); if (!hash || document.readyState === 'complete') return;
      put(''); addEventListener('load', () => setTimeout(put, 0, hash));
    };
    addEventListener('focusin', typing);
    // Without motion the browser goes there in one step, in the very frame in which the list above gets its length, and the form counts as moved. So we go first, as soon as the form is read.
    if (location.hash === '#seat' && matchMedia('(prefers-reduced-motion: reduce)').matches && performance.getEntriesByType('navigation')[0]?.type === 'navigate') document.addEventListener('readystatechange', () => requestAnimationFrame(() => { // the frame waits for the styles
      const n = document.getElementById('seat'); if (!location.hash) return; typing({ target: n }); n.scrollIntoView(); n.focus({ preventScroll: true });
    }), { once: true });
    return;
  }
  // Once more on Shop, right above the form: name, card and question stand there before the form does, so nothing pushes it down later. shop.js says it all again.
  const q = new URLSearchParams(location.search), id = q.get('hold'), sets = JSON.parse(document.getElementById('sets-data').textContent), set = Object.hasOwn(sets, id ?? '') && sets[id]; if (!set) return;
  const box = Object.hasOwn(set.boxes, q.get('box') ?? '') && set.boxes[q.get('box')], card = document.querySelector('[data-set="' + CSS.escape(id) + '"] .card')?.cloneNode(true), li = document.createElement('li');
  if (card) { delete card.dataset.card; li.dataset.set = id; li.append(card); document.querySelector('.held').append(li); }
  document.getElementById('want-h').textContent = 'Ask us to hold ' + (box || set.name); d.classList.toggle('which', !box && Object.keys(set.boxes).length > 1);
})();
