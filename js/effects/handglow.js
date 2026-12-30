import { register } from '../registry.js';
import { rgba, bbox } from '../util.js';

export default register({
  id: 'handglow', name: 'Hand Glow', cat: 'Hands',
  needs: ['hands'],
  desc: 'Soft light halo around the palm',
  params: { intensity: 1, size: 1, opacity: 1, color: '#8b5cff' },
  controls: ['intensity', 'size', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.hands.length) return;
    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    for (const lm of f.hands) {
      const palm = lm[9];
      if (!palm) continue;
      const b = bbox(lm, f.w, f.h);
      const r = Math.max(24, Math.max(b.w, b.h) * 0.95 * p.size);
      const cx = palm.x * f.w, cy = palm.y * f.h;
      const grd = g.createRadialGradient(cx, cy, 1, cx, cy, r);
      grd.addColorStop(0, rgba(p.color, .55 * p.intensity));
      grd.addColorStop(.45, rgba(p.color, .18 * p.intensity));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = rgba(p.color, .35 * p.intensity);
      g.lineWidth = Math.max(1, f.w / 900);
      g.beginPath();
      g.arc(cx, cy, r * .62, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
});
