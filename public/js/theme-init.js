// Plain script, first in head: theme and js class before the first paint. A page marked data-wait whose own script has not cleared the mark by the
// load event (a file failed) loses the class and shows as with scripts off. The bar colours match --table in site.css.
(() => {
  let t = 'dark';
  try { if (localStorage.getItem('theme') === 'light') t = 'light'; } catch { /* storage blocked: stay dark */ }
  const d = document.documentElement;
  d.dataset.theme = t; d.classList.add('js');
  addEventListener('load', () => { if ('wait' in d.dataset) d.classList.remove('js'); });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#cde3ee' : '#0c0b0a');
})();
