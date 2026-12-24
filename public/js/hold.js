// Plain script right above Shop's form, for somebody who comes to ask for a set: name, card and question stand there before the form does, so nothing pushes it down later. shop.js says it all again.
(() => {
  const q = new URLSearchParams(location.search), id = q.get('hold'), sets = JSON.parse(document.getElementById('sets-data').textContent), set = Object.hasOwn(sets, id ?? '') && sets[id]; if (!set) return;
  history.scrollRestoration = 'manual'; // read again, the page opens at the form as well, not where the shelves above it had pushed the old one
  const box = Object.hasOwn(set.boxes, q.get('box') ?? '') && set.boxes[q.get('box')], card = document.querySelector('[data-set="' + CSS.escape(id) + '"] .card')?.cloneNode(true), li = document.createElement('li'), h = document.getElementById('want-h'), what = document.createElement('span');
  if (card) { delete card.dataset.card; li.dataset.set = id; li.append(card); document.querySelector('.held').append(li); }
  if (box && q.get('box') !== set.photo && card?.querySelector('.cut-out')) { card.querySelector('.cut-out').remove(); card.className = card.className.replace(/boxcard.*/, 'nopic unboxed'); card.querySelector('.art').setAttribute('viewBox', '0 0 340 490'); card.querySelector('.art use').setAttribute('href', '/img/art.svg#' + set.art); }
  h.dataset.was = h.textContent; what.textContent = box || set.name; h.replaceChildren('Ask us to hold ', what);
  document.documentElement.classList.add('short'); document.documentElement.classList.toggle('which', !box && Object.keys(set.boxes).length > 1);
})();
