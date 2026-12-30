import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'moon', name: 'Moon', cat: 'Space',
  desc: 'A moon with craters and a soft space glow',
  params: { size: 1, intensity: 1, opacity: 1, color: '#dfe9ff', speed: 1 },
  controls: ['size', 'intensity', 'speed', 'opacity', 'color'],
  draw(g, f, p) {
    const r = Math.min(f.w, f.h) * .16 * p.size;
    const cx = f.w * .78 + Math.sin(f.t / 9000 * p.speed) * f.w * .04;
    const cy = f.h * .2 + Math.cos(f.t / 12000 * p.speed) * f.h * .02;

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'screen';

    const halo = g.createRadialGradient(cx, cy, r * .8, cx, cy, r * 3.6);
    halo.addColorStop(0, rgba(p.color, .30 * p.intensity));
    halo.addColorStop(.4, rgba(p.color, .10 * p.intensity));
    halo.addColorStop(1, rgba(p.color, 0));
    g.fillStyle = halo;
    g.fillRect(0, 0, f.w, f.h);

    const body = g.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(.65, rgba(p.color, .95));
    body.addColorStop(1, rgba('#8fa4c8', .9));
    g.fillStyle = body;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();

    // craters - fixed pseudo-random pattern so it does not flicker
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(150,165,195,.35)';
    const craters = [[-.34, -.22, .17], [.12, -.4, .12], [.3, .18, .2], [-.18, .34, .13], [.42, -.12, .09], [-.45, .1, .1]];
    for (const [dx, dy, rr] of craters) {
      g.beginPath();
      g.arc(cx + dx * r, cy + dy * r, rr * r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
});
