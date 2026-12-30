import { register } from '../registry.js';
import { rgba } from '../util.js';

function petal(g, x, y, s, rot, color, a) {
  g.save();
  g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-9, -8, -11, -26, 0, -34);
  g.bezierCurveTo(11, -26, 9, -8, 0, 0);
  g.fillStyle = rgba(color, a);
  g.fill();
  g.restore();
}

export default register({
  id: 'lilies', name: 'Lilies', cat: 'Nature',
  desc: 'Floating lilies and drifting petals',
  params: { density: 1, size: 1, speed: 1, opacity: 1, color: '#ffd7ee' },
  controls: ['density', 'size', 'speed', 'opacity', 'color'],
  state: { ps: null },
  draw(g, f, p) {
    const st = this.state;
    const n = Math.round(18 * p.density);
    if (!st.ps || st.ps.length !== n) {
      st.ps = Array.from({ length: n }, () => ({
        x: Math.random(), y: Math.random(),
        s: .5 + Math.random() * .8,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - .5) * .02,
        vy: .0006 + Math.random() * .0014,
        sway: Math.random() * Math.PI * 2
      }));
    }
    g.save();
    g.globalAlpha = p.opacity;
    for (const q of st.ps) {
      q.y += q.vy * p.speed * (f.dt / 16) * 8;
      q.sway += .01 * p.speed;
      q.rot += q.spin;
      if (q.y > 1.15) { q.y = -.15; q.x = Math.random(); }
      const x = (q.x + Math.sin(q.sway) * .02) * f.w;
      const y = q.y * f.h;
      const s = q.s * p.size * (f.w / 600);
      g.shadowColor = rgba(p.color, .5);
      g.shadowBlur = 12;
      for (let i = 0; i < 5; i++) petal(g, x, y, s, q.rot + i * Math.PI * 2 / 5, p.color, .85);
      g.shadowBlur = 0;
      g.beginPath();
      g.arc(x, y, s * 3.2, 0, Math.PI * 2);
      g.fillStyle = rgba('#ffe9a8', .9);
      g.fill();
    }
    g.restore();
  }
});
