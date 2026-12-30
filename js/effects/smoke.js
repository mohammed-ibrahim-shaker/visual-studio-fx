import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'smoke', name: 'Smoke', cat: 'Particles',
  needs: ['hands', 'face'],
  desc: 'Soft smoke rising from your hands and face',
  params: { intensity: 1, size: 1, opacity: 1, color: '#d8dee9', speed: 1 },
  controls: ['intensity', 'size', 'speed', 'opacity', 'color'],
  state: { ps: [] },
  draw(g, f, p) {
    const st = this.state;
    const sources = [];
    for (const lm of f.hands) { const h = lm[9]; if (h) sources.push({ x: h.x * f.w, y: h.y * f.h }); }
    if (f.face.length) { const c = f.face[0][1]; if (c) sources.push({ x: c.x * f.w, y: c.y * f.h, face: true }); }
    if (!sources.length) { if (st.ps.length) st.ps.length = 0; return; }

    const spawn = Math.round(2 * p.intensity * (f.dt / 16));
    for (const s of sources) {
      for (let i = 0; i < spawn; i++) {
        if (st.ps.length > 260) break;
        st.ps.push({
          x: s.x + (Math.random() - .5) * 40 * p.size,
          y: s.y + (Math.random() - .5) * 30 * p.size,
          vx: (Math.random() - .5) * .5, vy: -(0.4 + Math.random() * 0.9) * p.speed,
          r: (10 + Math.random() * 22) * p.size, life: 0,
          max: 60 + Math.random() * 60
        });
      }
    }

    g.save();
    g.globalCompositeOperation = 'screen';
    for (let i = st.ps.length - 1; i >= 0; i--) {
      const q = st.ps[i];
      q.life += f.dt / 16;
      q.x += q.vx; q.y += q.vy; q.r += 0.35 * p.size;
      const t = q.life / q.max;
      if (t >= 1) { st.ps.splice(i, 1); continue; }
      const a = Math.sin(t * Math.PI) * .22 * p.opacity;
      const grd = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      grd.addColorStop(0, rgba(p.color, a));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
});
