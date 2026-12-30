import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'frame', name: 'Frame', cat: 'Camera',
  desc: 'Cinematic letterbox with border and corner marks',
  params: { size: 1, opacity: 1, color: '#ffffff' },
  controls: ['size', 'opacity', 'color'],
  draw(g, f, p) {
    const bar = Math.round(f.h * 0.085 * p.size);
    const ins = Math.round(Math.min(f.w, f.h) * 0.055);
    const a = p.opacity;
    g.save();
    g.globalAlpha = a;

    g.fillStyle = '#000';
    g.fillRect(0, 0, f.w, bar);
    g.fillRect(0, f.h - bar, f.w, bar);

    const vg = g.createRadialGradient(f.w / 2, f.h / 2, Math.min(f.w, f.h) * 0.3, f.w / 2, f.h / 2, Math.max(f.w, f.h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = vg;
    g.fillRect(0, bar, f.w, f.h - bar * 2);

    const x0 = ins, y0 = bar + ins, fw = f.w - ins * 2, fh = f.h - bar * 2 - ins * 2;
    if (fw > 10 && fh > 10) {
      g.strokeStyle = rgba(p.color, .32);
      g.lineWidth = Math.max(1, f.w / 900);
      g.strokeRect(x0, y0, fw, fh);

      const L = Math.min(fw, fh) * 0.09;
      g.strokeStyle = rgba(p.color, .85);
      g.lineWidth = Math.max(2, f.w / 460);
      g.beginPath();
      g.moveTo(x0, y0 + L); g.lineTo(x0, y0); g.lineTo(x0 + L, y0);
      g.moveTo(x0 + fw - L, y0); g.lineTo(x0 + fw, y0); g.lineTo(x0 + fw, y0 + L);
      g.moveTo(x0 + fw, y0 + fh - L); g.lineTo(x0 + fw, y0 + fh); g.lineTo(x0 + fw - L, y0 + fh);
      g.moveTo(x0 + L, y0 + fh); g.lineTo(x0, y0 + fh); g.lineTo(x0, y0 + fh - L);
      g.stroke();

      const fs = Math.max(9, f.w / 58);
      g.font = `500 ${fs}px "Space Grotesk", system-ui, sans-serif`;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = rgba(p.color, .8);
      if (bar > fs * 1.6) g.fillText('VISUAL STUDIO FX', x0, bar / 2);
      g.textAlign = 'right';
      g.fillStyle = rgba(p.color, .4);
      if (bar > fs * 1.6) g.fillText('2.39:1', x0 + fw, bar / 2);

      const cy = f.h - bar / 2;
      g.fillStyle = 'rgba(255,70,70,.95)';
      g.beginPath(); g.arc(x0 + fs * .45, cy, fs * .33, 0, Math.PI * 2); g.fill();
      g.textAlign = 'left';
      g.fillStyle = rgba(p.color, .7);
      g.fillText('LIVE', x0 + fs * 1.2, cy);
      g.textAlign = 'right';
      g.fillStyle = rgba(p.color, .4);
      g.fillText(f.w + '×' + f.h, x0 + fw, cy);
    }
    g.restore();
  }
});
