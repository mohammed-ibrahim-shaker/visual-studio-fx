import { register } from '../registry.js';
import { rgba } from '../util.js';

function eyeFrame(lm, idx) {
  const pts = idx.map(i => lm[i]).filter(Boolean);
  if (!pts.length) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

const LEFT = [362, 385, 387, 263, 373, 380, 374, 386];
const RIGHT = [33, 160, 158, 133, 153, 144, 145, 163];

export default register({
  id: 'neoneyes', name: 'Neon Eyes', cat: 'Face',
  needs: ['face'],
  desc: 'Cyberpunk glow on the eyes',
  params: { intensity: 1, opacity: 1, color: '#00e5ff', speed: 1 },
  controls: ['intensity', 'speed', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.face.length) return;
    const lm = f.face[0];
    const pulse = .75 + .25 * Math.sin((f.t / 420) * p.speed);
    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';

    for (const idx of [LEFT, RIGHT]) {
      const e = eyeFrame(lm, idx);
      if (!e) continue;
      const cx = e.cx * f.w, cy = e.cy * f.h;
      const rx = Math.max(6, e.w * f.w * .62), ry = Math.max(4, e.h * f.h * 1.1);

      const grd = g.createRadialGradient(cx, cy, 1, cx, cy, Math.max(rx, ry) * 2.4);
      grd.addColorStop(0, rgba(p.color, .85 * p.intensity * pulse));
      grd.addColorStop(.35, rgba(p.color, .30 * p.intensity * pulse));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath();
      g.ellipse(cx, cy, rx * 2.2, ry * 2.2, 0, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = rgba(p.color, .95 * pulse);
      g.lineWidth = Math.max(1.5, f.w / 620);
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
});
