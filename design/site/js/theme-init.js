// Plain script, first in head: theme and the js class are set before anything is painted. The bar colours match --table in site.css.
(() => {
  let t = 'dark';
  try { if (localStorage.getItem('theme') === 'light') t = 'light'; } catch { /* storage blocked: stay dark */ }
  const d = document.documentElement;
  d.dataset.theme = t; d.classList.add('js');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#cde3ee' : '#0c0b0a');
})();
