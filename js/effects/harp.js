import { register } from '../registry.js';
import { rgba } from '../util.js';

const TIPS = [4, 8, 12, 16, 20];

export default register({
  id: 'harp', name: 'Harp', cat: 'Hands',
  needs: ['hands'],
  desc: 'Light strings strung between your fingertips',
  params: { intensity: 1, size: 1, opacity: 1, color: '#ffd166', speed: 1 },
  controls: ['size', 'intensity', 'speed', 'opacity', 'color'],
  state: { prev: [] },
  draw(g, f, p) {
    if (f.hands.length < 2) { this.state.prev = []; return; }
    const [a, b] = f.hands;
    const pts = TIPS.map(i => ({ x1: a[i].x * f.w, y1: a[i].y * f.h, x2: b[i].x * f.w, y2: b[i].y * f.h }));
    const st = this.state;
    const move = pts.map((q, i) => {
      const pr = st.prev[i];
      const d = pr ? Math.hypot(q.x1 - pr.x1, q.y1 - pr.y1) + Math.hypot(q.x2 - pr.x2, q.y2 - pr.y2) : 0;
      return Math.min(1, d / 26);
    });
    st.prev = pts.map(q => ({ x1: q.x1, y1: q.y1, x2: q.x2, y2: q.y2 }));

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    pts.forEach((q, i) => {
      const vib = move[i] * 14 * p.speed;
      const wob = Math.sin(f.t / 90 + i) * vib;
      const mx = (q.x1 + q.x2) / 2 + wob;
      const my = (q.y1 + q.y2) / 2 + wob * .6;
      g.strokeStyle = rgba(p.color, .35 + move[i] * .6);
      g.lineWidth = Math.max(1, (1.4 + move[i] * 2) * p.size);
      g.shadowColor = rgba(p.color, .9);
      g.shadowBlur = 12 * p.intensity;
      g.beginPath();
      g.moveTo(q.x1, q.y1);
      g.quadraticCurveTo(mx, my, q.x2, q.y2);
      g.stroke();
      g.shadowBlur = 0;
      for (const [x, y] of [[q.x1, q.y1], [q.x2, q.y2]]) {
        g.fillStyle = rgba('#ffffff', .9);
        g.beginPath(); g.arc(x, y, 2.4 * p.size, 0, Math.PI * 2); g.fill();
      }
    });
    g.restore();
  }
});
