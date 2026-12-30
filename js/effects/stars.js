import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'stars', name: 'Stars', cat: 'Space',
  desc: 'Twinkling starfield and nebula haze',
  params: { density: 1, intensity: 1, opacity: 1, color: '#9fd8ff', speed: 1 },
  controls: ['density', 'intensity', 'speed', 'opacity', 'color'],
  state: { stars: null, w: 0, h: 0 },
  draw(g, f, p) {
    const st = this.state;
    const n = Math.round(140 * p.density);
    if (!st.stars || st.w !== f.w || st.h !== f.h || st.stars.length !== n) {
      st.w = f.w; st.h = f.h;
      st.stars = Array.from({ length: n }, () => ({
        x: Math.random(), y: Math.random(),
        r: .4 + Math.random() * 1.8,
        ph: Math.random() * Math.PI * 2,
        sp: .4 + Math.random() * 1.6
      }));
    }
    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'screen';

    const neb = g.createRadialGradient(f.w * .25, f.h * .2, 10, f.w * .25, f.h * .2, Math.max(f.w, f.h) * .7);
    neb.addColorStop(0, rgba(p.color, .10 * p.intensity));
    neb.addColorStop(1, rgba(p.color, 0));
    g.fillStyle = neb;
    g.fillRect(0, 0, f.w, f.h);

    for (const s of st.stars) {
      const tw = .35 + .65 * Math.abs(Math.sin(f.t / 900 * s.sp * p.speed + s.ph));
      g.fillStyle = rgba('#ffffff', tw * p.intensity);
      g.beginPath();
      g.arc(s.x * f.w, s.y * f.h, s.r, 0, Math.PI * 2);
      g.fill();
      if (s.r > 1.6) {
        g.fillStyle = rgba(p.color, tw * .25 * p.intensity);
        g.beginPath();
        g.arc(s.x * f.w, s.y * f.h, s.r * 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }
});
