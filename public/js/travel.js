// Plain script, second in head, so it listens before the first render. One card travels between two pages with the browser's own page transition; the look is in site.css.
// The one card a page is about is marked data-card="own"; every other card with a link to a set or the seat form is marked data-card, and the one that links to that page moves. None in sight: a plain change of page.
(() => {
  if (!('onpagereveal' in self)) return;
  // Switched on here and not in site.css: Chrome often misses the rule in a style sheet that loads while the page is read, and then nothing moves. The content policy allows a sheet made by script.
  const on = new CSSStyleSheet(); on.replaceSync('@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }'); document.adoptedStyleSheets = [on];
  if (location.hash) { const l = document.createElement('link'); l.rel = 'expect'; l.href = location.hash; l.setAttribute('blocking', 'render'); document.head.append(l); } // the first picture waits until the place that was asked for is read, or the page shows its top first and then runs down
  let card, now;
  const name = (e, a) => {
    if (card) card.style.viewTransitionName = ''; // here, not after the move: a page kept for Back sleeps before that would run
    const t = now = e.viewTransition, root = document.documentElement.style; card = null; root.viewTransitionName = ''; if (!t) return;
    t.ready.catch(() => {}); // a move that is called off, here or by the browser, is no error
    const come = e.type === 'pagereveal', back = a?.navigationType === 'traverse' && a.entry.index < a.from?.index, url = (back ? a.from : a?.entry)?.url;
    if (come) { root.viewTransitionName = 'none'; t.finished.finally(() => { if (now !== t) return; root.viewTransitionName = ''; if (card) card.style.viewTransitionName = ''; }); } // only the page before is a picture, the new one is live under it. The card's name goes too, or every change after this one would fly it again
    if (come && !back && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); // the browser goes there only after this render, and the card has to know its place now
    card = [...document.querySelectorAll('[data-card]')].find((n) => {
      const r = n.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight && (come !== back ? n.dataset.card === 'own' : [n.closest('a'), ...n.querySelectorAll('a')].some((x) => x?.href === url)); // as text: a night a manager added has no date in its address
    });
    if (!card) return; // the page before comes off, and that is all
    card.style.viewTransitionName = 'card'; if (!come) return;
    const i = card.querySelector('img'), own = card;
    if (i && !i.complete) { t.types?.add('late'); t.waitUntil?.(new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }).then(() => { t.types?.delete('late'); return new Promise((r) => setTimeout(r, 50)); })); } // its picture is on the way: the card from the page before stands in for it, and only then the new face is laid on
    t.ready.then(() => { const g = getComputedStyle(document.documentElement, '::view-transition-group(card)'); if (Math.abs(parseFloat(g.width) / parseFloat(g.height) * own.offsetHeight / own.offsetWidth - 1) > .05) t.types?.add('cut'); }, () => {}); // the other end has another shape
  };
  addEventListener('pageswap', (e) => name(e, e.activation));
  addEventListener('pagereveal', (e) => name(e, self.navigation?.activation));
})();
