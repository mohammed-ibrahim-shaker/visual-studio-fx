import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'neongrid', name: 'Neon Grid', cat: 'Digital',
  desc: 'Synthwave floor grid with a glowing horizon',
  params: { density: 1, intensity: 1, speed: 1, opacity: 1, color: '#ff3ea5' },
  controls: ['density', 'intensity', 'speed', 'opacity', 'color'],
  draw(g, f, p) {
    const horizon = f.h * .58;
    const scroll = (f.t / 1000 * p.speed) % 1;
    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'screen';

    const sky = g.createLinearGradient(0, horizon - f.h * .18, 0, horizon);
    sky.addColorStop(0, rgba(p.color, 0));
    sky.addColorStop(1, rgba(p.color, .22 * p.intensity));
    g.fillStyle = sky;
    g.fillRect(0, horizon - f.h * .18, f.w, f.h * .18);

    g.strokeStyle = rgba(p.color, .75 * p.intensity);
    g.lineWidth = Math.max(1, f.w / 900);
    const rows = Math.round(9 * p.density);
    for (let i = 0; i < rows; i++) {
      const t = (i + scroll) / rows;
      const y = horizon + Math.pow(t, 2.2) * (f.h - horizon);
      g.globalAlpha = p.opacity * (1 - t * .75);
      g.beginPath(); g.moveTo(0, y); g.lineTo(f.w, y); g.stroke();
    }
    const cols = Math.round(14 * p.density);
    for (let i = -cols; i <= cols; i++) {
      const xb = f.w / 2 + i * (f.w / cols) * 1.6;
      g.globalAlpha = p.opacity * .55;
      g.beginPath();
      g.moveTo(f.w / 2 + (xb - f.w / 2) * .12, horizon);
      g.lineTo(xb, f.h);
      g.stroke();
    }
    g.globalAlpha = p.opacity;
    g.shadowColor = rgba(p.color, .9);
    g.shadowBlur = 18 * p.intensity;
    g.beginPath();
    g.moveTo(0, horizon); g.lineTo(f.w, horizon);
    g.strokeStyle = rgba('#ffffff', .8);
    g.lineWidth = Math.max(1.5, f.w / 600);
    g.stroke();
    g.restore();
  }
});
