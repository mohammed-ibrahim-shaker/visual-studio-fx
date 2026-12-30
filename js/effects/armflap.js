import { register } from '../registry.js';
import { rgba } from '../util.js';

const ARMS = [[11, 13, 15], [12, 14, 16]];

export default register({
  id: 'armflap', name: 'Arm Flap', cat: 'Motion',
  needs: ['pose'],
  desc: 'Light ribbons trailing from your arms',
  params: { intensity: 1, size: 1, speed: 1, opacity: 1, color: '#8b5cff' },
  controls: ['size', 'intensity', 'speed', 'opacity', 'color'],
  state: { hist: [[], []] },
  draw(g, f, p) {
    if (!f.pose.length) { this.state.hist = [[], []]; return; }
    const lm = f.pose[0];
    const st = this.state;
    const maxLen = Math.round(14 + 26 * p.speed);

    ARMS.forEach((chain, ai) => {
      const pts = chain.map(i => lm[i]).filter(Boolean).map(q => ({ x: q.x * f.w, y: q.y * f.h }));
      if (pts.length < 3) return;
      const mid = { x: (pts[1].x + pts[2].x) / 2, y: (pts[1].y + pts[2].y) / 2 };
      const arr = st.hist[ai];
      arr.push(mid);
      while (arr.length > maxLen) arr.shift();
    });

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    st.hist.forEach(arr => {
      if (arr.length < 2) return;
      for (let i = 1; i < arr.length; i++) {
        const t = i / arr.length;
        g.strokeStyle = rgba(p.color, t * .6);
        g.lineWidth = Math.max(1, t * 12 * p.size);
        g.beginPath();
        g.moveTo(arr[i - 1].x, arr[i - 1].y);
        g.lineTo(arr[i].x, arr[i].y);
        g.stroke();
      }
    });

    ARMS.forEach(chain => {
      const pts = chain.map(i => lm[i]).filter(Boolean).map(q => ({ x: q.x * f.w, y: q.y * f.h }));
      if (pts.length < 3) return;
      g.strokeStyle = rgba(p.color, .9);
      g.lineWidth = Math.max(2, 5 * p.size);
      g.shadowColor = rgba(p.color, .9);
      g.shadowBlur = 14 * p.intensity;
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.stroke();
      g.shadowBlur = 0;
    });
    g.restore();
  }
});
