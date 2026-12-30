import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'handtrails', name: 'Hand Trails', cat: 'Motion',
  needs: ['hands'],
  desc: 'Fading ribbon behind each hand',
  params: { speed: 1, size: 1, opacity: 1, color: '#ff8a3d' },
  controls: ['speed', 'size', 'opacity', 'color'],
  state: { trails: [[], []] },
  draw(g, f, p) {
    const st = this.state;
    if (!f.hands.length) { st.trails = [[], []]; return; }
    const maxLen = Math.round(10 + 34 * p.speed);

    f.hands.forEach((lm, i) => {
      const palm = lm[9];
      if (!palm) return;
      const arr = st.trails[i] || (st.trails[i] = []);
      arr.push({ x: palm.x * f.w, y: palm.y * f.h, t: f.t });
      while (arr.length > maxLen) arr.shift();
    });
    for (let i = f.hands.length; i < st.trails.length; i++) st.trails[i] = [];

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    g.lineJoin = 'round';

    st.trails.forEach(arr => {
      if (arr.length < 2) return;
      for (let i = 1; i < arr.length; i++) {
        const a = i / arr.length;
        g.strokeStyle = rgba(p.color, a * .75);
        g.lineWidth = Math.max(1, a * 10 * p.size);
        g.beginPath();
        g.moveTo(arr[i - 1].x, arr[i - 1].y);
        g.lineTo(arr[i].x, arr[i].y);
        g.stroke();
      }
      const head = arr[arr.length - 1];
      const grd = g.createRadialGradient(head.x, head.y, 1, head.x, head.y, 26 * p.size);
      grd.addColorStop(0, rgba(p.color, .8));
      grd.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = grd;
      g.beginPath();
      g.arc(head.x, head.y, 26 * p.size, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  }
});
