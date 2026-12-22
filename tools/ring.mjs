// How much of a focus ring can be seen (D42.4). a and b: the luminance of every pixel of the same place, focused and then blurred; w, h their size, box the control in it.
// Each row and column across the control is asked on both sides. drawn: something thin changed there. seen: in it is a line of 2 pixels or more that changed 3:1 and stands out 3:1 from
// what lies on both sides of it, so an orange line that touches an orange button does not count: it only makes the button look bigger. Runs over 14 pixels are a line met lengthwise.
// A part that another card covers is neither. Runs in the page (check-site.mjs), so it may use nothing from outside.
export function ring(a, b, w, h, box) {
  const far = (x, y) => (Math.max(x, y) + .05) / (Math.min(x, y) + .05) >= 3, out = { seen: 0, drawn: 0 };
  for (const [n, m, at, mid] of [[h, w, (i, j) => j * w + i, box.x + box.w / 2], [w, h, (i, j) => i * w + j, box.y + box.h / 2]]) for (let j = 0; j < n; j++) {
    const drawn = new Set(), seen = new Set();
    const runs = (hit, each) => { for (let i = 0; i < m; i++) { if (!hit(at(i, j))) continue; const s = i; while (i < m && hit(at(i, j))) i++; if (i - s <= 14) each(s, i, (s + i) / 2 < mid); } };
    runs((p) => Math.abs(a[p] - b[p]) > .01, (s, e, side) => drawn.add(side));
    runs((p) => far(a[p], b[p]), (s, e, side) => {
      const clear = (v, x, y) => x < 0 || x >= m || far(v, a[at(x, j)]) || (y >= 0 && y < m && far(v, a[at(y, j)])); // the second pixel, because the first can be half ring
      for (let k = s; k < e && e - s > 1; k++) if (clear(a[at(k, j)], s - 1, s - 2) && clear(a[at(k, j)], e, e + 1)) { seen.add(side); break; }
    });
    out.seen += seen.size; out.drawn += drawn.size;
  }
  return out;
}
