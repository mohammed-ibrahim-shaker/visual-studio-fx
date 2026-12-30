import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'fire', name: 'Fire', cat: 'Particles',
  needs: ['hands'],
  desc: 'Flames licking up from your palms',
  params: { intensity: 1, size: 1, opacity: 1, color: '#ff7a18', speed: 1 },
  controls: ['intensity', 'size', 'speed', 'opacity', 'color'],
  state: { ps: [] },
  draw(g, f, p) {
    const st = this.state;
    if (!f.hands.length) { st.ps.length = 0; return; }
    for (const lm of f.hands) {
      const palm = lm[9];
      if (!palm) continue;
      const n = Math.round(3 * p.intensity);
      for (let i = 0; i < n; i++) {
        if (st.ps.length > 320) break;
        st.ps.push({
          x: palm.x * f.w + (Math.random() - .5) * 30 * p.size,
          y: palm.y * f.h + (Math.random() - .5) * 16,
          vx: (Math.random() - .5) * .7, vy: -(1.4 + Math.random() * 1.6) * p.speed,
          r: (7 + Math.random() * 14) * p.size, life: 0, max: 26 + Math.random() * 22
        });
      }
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = st.ps.length - 1; i >= 0; i--) {
      const q = st.ps[i];
      q.life += f.dt / 16;
      q.x += q.vx; q.y += q.vy; q.vy -= 0.012; q.r *= 0.985;
      const t = q.life / q.max;
      if (t >= 1) { st.ps.splice(i, 1); continue; }
      const a = (1 - t) * .55 * p.opacity;
      const grd = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      grd.addColorStop(0, `rgba(255,240,180,${a})`);
      grd.addColorStop(.45, rgba(p.color, a * .8));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
});
