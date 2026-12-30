import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'particles', name: 'Particles', cat: 'Particles',
  needs: ['hands'],
  desc: 'Glowing sparks orbiting your fingertips',
  params: { density: 1, size: 1, speed: 1, opacity: 1, color: '#7cf3ff' },
  controls: ['density', 'size', 'speed', 'opacity', 'color'],
  state: { ps: [] },
  draw(g, f, p) {
    const st = this.state;
    const tips = [];
    for (const lm of f.hands) for (const i of [4, 8, 12, 16, 20]) if (lm[i]) tips.push({ x: lm[i].x * f.w, y: lm[i].y * f.h });
    if (!tips.length) { st.ps.length = 0; return; }

    const want = Math.round(6 * p.density * tips.length);
    while (st.ps.length < want) {
      const t = tips[(Math.random() * tips.length) | 0];
      st.ps.push({ a: Math.random() * 6.28, r: 4 + Math.random() * 26 * p.size, sp: (.4 + Math.random()) * .06,
        ox: t.x, oy: t.y, life: Math.random() * 100, hue: Math.random() });
    }
    while (st.ps.length > want) st.ps.pop();

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    for (const q of st.ps) {
      const t = tips[(q.life | 0) % tips.length] || tips[0];
      q.ox += (t.x - q.ox) * .08;
      q.oy += (t.y - q.oy) * .08;
      q.a += q.sp * p.speed;
      q.life += .6;
      const x = q.ox + Math.cos(q.a) * q.r;
      const y = q.oy + Math.sin(q.a) * q.r;
      const s = (1.6 + q.hue * 2.2) * p.size;
      const grd = g.createRadialGradient(x, y, 0, x, y, s * 5);
      grd.addColorStop(0, rgba('#ffffff', .95));
      grd.addColorStop(.35, rgba(p.color, .8));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, s * 5, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
});
