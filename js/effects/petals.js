import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'petals', name: 'Petals', cat: 'Nature',
  desc: 'Autumn leaves drifting across the frame',
  params: { density: 1, size: 1, speed: 1, opacity: 1, color: '#ffb347' },
  controls: ['density', 'size', 'speed', 'opacity', 'color'],
  state: { ps: null },
  draw(g, f, p) {
    const st = this.state;
    const n = Math.round(26 * p.density);
    if (!st.ps || st.ps.length !== n) {
      st.ps = Array.from({ length: n }, () => ({
        x: Math.random(), y: Math.random(), s: .5 + Math.random(),
        rot: Math.random() * 6.28, spin: (Math.random() - .5) * .06,
        vy: .0009 + Math.random() * .0018, vx: (Math.random() - .5) * .0008,
        ph: Math.random() * 6.28
      }));
    }
    g.save();
    g.globalAlpha = p.opacity;
    for (const q of st.ps) {
      q.y += q.vy * p.speed * (f.dt / 16) * 9;
      q.x += q.vx * p.speed * (f.dt / 16) * 9 + Math.sin(q.ph + f.t / 900) * .0006;
      q.rot += q.spin * p.speed;
      if (q.y > 1.1) { q.y = -.1; q.x = Math.random(); }
      if (q.x > 1.1) q.x = -.1;
      if (q.x < -.1) q.x = 1.1;
      const x = q.x * f.w, y = q.y * f.h, s = q.s * p.size * (f.w / 700);
      g.save();
      g.translate(x, y); g.rotate(q.rot);
      g.beginPath();
      g.ellipse(0, 0, 13 * s, 6 * s, 0, 0, Math.PI * 2);
      g.fillStyle = rgba(p.color, .9);
      g.fill();
      g.strokeStyle = rgba('#000000', .25);
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(-13 * s, 0); g.lineTo(13 * s, 0); g.stroke();
      g.restore();
    }
    g.restore();
  }
});
