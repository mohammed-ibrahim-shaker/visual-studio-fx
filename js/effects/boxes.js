import { register } from '../registry.js';
import { rgba, bbox, roundRect } from '../util.js';

export default register({
  id: 'boxes', name: 'Boxes', cat: 'Tracking',
  needs: ['face', 'hands', 'pose'],
  desc: 'Tracking boxes around face, hands and body',
  params: { size: 1, opacity: 1, color: '#8ff3ff' },
  controls: ['size', 'opacity', 'color'],
  draw(g, f, p) {
    const targets = [];
    if (f.face.length) targets.push({ pts: f.face[0], label: 'FACE' });
    f.hands.forEach((lm, i) => {
      const hd = f.handedness[i];
      const side = hd === 'Left' ? 'L' : hd === 'Right' ? 'R' : '';
      targets.push({ pts: lm, label: side ? 'HAND ' + side : 'HAND' });
    });
    if (f.pose.length) targets.push({ pts: f.pose[0], label: 'BODY', soft: true });
    if (!targets.length) return;

    g.save();
    g.globalAlpha = p.opacity;
    const pad = Math.max(10, f.w / 48) * p.size;

    for (const t of targets) {
      const b = bbox(t.pts, f.w, f.h);
      const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
      const corner = Math.min(w, h) * 0.26;
      const r = Math.min(w, h) * 0.12;

      g.strokeStyle = rgba(p.color, t.soft ? .18 : .28);
      g.lineWidth = 1;
      roundRect(g, x, y, w, h, r);
      g.stroke();

      g.strokeStyle = rgba(p.color, t.soft ? .55 : 1);
      g.lineWidth = Math.max(2, f.w / 400);
      g.shadowColor = rgba(p.color, .8);
      g.shadowBlur = 10;
      g.beginPath();
      g.moveTo(x + r, y); g.lineTo(x + r + corner, y);
      g.moveTo(x, y + r); g.lineTo(x, y + r + corner);
      g.moveTo(x + w - r, y); g.lineTo(x + w - r - corner, y);
      g.moveTo(x + w, y + r); g.lineTo(x + w, y + r + corner);
      g.moveTo(x + r, y + h); g.lineTo(x + r + corner, y + h);
      g.moveTo(x, y + h - r); g.lineTo(x, y + h - r - corner);
      g.moveTo(x + w - r, y + h); g.lineTo(x + w - r - corner, y + h);
      g.moveTo(x + w, y + h - r); g.lineTo(x + w, y + h - r - corner);
      g.stroke();
      g.shadowBlur = 0;

      const fs = Math.max(9, f.w / 46);
      g.font = `600 ${fs}px "Space Grotesk", system-ui, sans-serif`;
      const tw = g.measureText(t.label).width;
      const cw = tw + fs * 1.5, ch = fs * 2;
      g.fillStyle = 'rgba(6,10,14,.8)';
      roundRect(g, x, y - ch - 5, cw, ch, ch / 2); g.fill();
      g.strokeStyle = rgba(p.color, .5); g.lineWidth = 1; g.stroke();
      g.fillStyle = rgba(p.color, .95);
      g.textBaseline = 'middle';
      g.fillText(t.label, x + fs * .75, y - ch / 2 - 5);
    }
    g.restore();
  }
});
