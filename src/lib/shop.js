// Links to a set, and the ink of each game.
export const holdHref = (id, box) => `/shop/?hold=${id}${box ? '&box=' + box : ''}#hold-${id}`;
export const productHref = (id) => `/shop/${id}/`;
export { INK } from '../../public/js/art.js';
