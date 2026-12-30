import { register } from '../registry.js';
import { rgba, FINGERS } from '../util.js';

export default register({
  id: 'fingerskeleton', name: 'Finger Skeleton', cat: 'Hands',
  needs: ['hands'],
  desc: 'Per-finger bones with joint nodes',
  params: { size: 1, opacity: 1, color: '#4ee1ff' },
  controls: ['size', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.hands.length) return;
    g.save();
    g.globalAlpha = p.opacity;
    g.lineCap = 'round';
    const base = Math.max(1.6, (f.w / 560) * p.size);

    for (const lm of f.hands) {
      FINGERS.forEach((finger, fi) => {
        const a = .55 + fi * .1;
        g.strokeStyle = rgba(p.color, a);
        g.shadowColor = rgba(p.color, .8);
        g.shadowBlur = 10;
        for (let s = 0; s < finger.idx.length - 1; s++) {
          const p1 = lm[finger.idx[s]], p2 = lm[finger.idx[s + 1]];
          if (!p1 || !p2) continue;
          g.lineWidth = base * (1 - s * .12);
          g.beginPath();
          g.moveTo(p1.x * f.w, p1.y * f.h);
          g.lineTo(p2.x * f.w, p2.y * f.h);
          g.stroke();
        }
      });

      g.shadowBlur = 0;
      lm.forEach((pt, i) => {
        const isTip = [4, 8, 12, 16, 20].includes(i);
        g.beginPath();
        g.arc(pt.x * f.w, pt.y * f.h, (isTip ? 4.2 : 2.6) * p.size, 0, Math.PI * 2);
        g.fillStyle = isTip ? '#ffffff' : rgba(p.color, .95);
        g.fill();
        if (isTip) {
          g.beginPath();
          g.arc(pt.x * f.w, pt.y * f.h, 8 * p.size, 0, Math.PI * 2);
          g.strokeStyle = rgba(p.color, .5);
          g.lineWidth = 1;
          g.stroke();
        }
      });
    }
    g.restore();
  }
});
