// Plain script, first in head: theme and the js class are set before anything is painted. A page marked data-wait needs its own script: if
// that has not cleared the mark by the load event (a file failed), the js class goes and the scripts-off page shows. The bar colours match --table in site.css.
(() => {
  let t = 'dark';
  try { if (localStorage.getItem('theme') === 'light') t = 'light'; } catch { /* storage blocked: stay dark */ }
  const d = document.documentElement;
  d.dataset.theme = t; d.classList.add('js');
  addEventListener('load', () => { if ('wait' in d.dataset) d.classList.remove('js'); });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#cde3ee' : '#0c0b0a');
})();
