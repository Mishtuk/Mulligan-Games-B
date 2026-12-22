// Links to a set, and the ink each game has on Shop and on its sets' pages. The order is the order of the shelves.
export const holdHref = (id, box) => `/shop/?hold=${id}${box ? '&box=' + box : ''}#hold-${id}`;
export const productHref = (id) => `/shop/${id}/`;
export const INK = { magic: 'blue', pokemon: 'yellow', 'one-piece': 'red', riftbound: 'lime', hololive: 'orange' };
