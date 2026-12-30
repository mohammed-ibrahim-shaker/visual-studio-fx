export function rgba(hex, a = 1) {
  const h = (hex || '#4ee1ff').replace('#', '');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function roundRect(g, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

export function bbox(pts, w, h) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) {
    const x = p.x * w, y = p.y * h;
    if (x < x0) x0 = x; if (y < y0) y0 = y;
    if (x > x1) x1 = x; if (y > y1) y1 = y;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function fit(c, w, h) {
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}

export const FINGERS = [
  { name: 'thumb',  idx: [0, 1, 2, 3, 4] },
  { name: 'index',  idx: [0, 5, 6, 7, 8] },
  { name: 'middle', idx: [0, 9, 10, 11, 12] },
  { name: 'ring',   idx: [0, 13, 14, 15, 16] },
  { name: 'pinky',  idx: [0, 17, 18, 19, 20] }
];
