import { register } from '../registry.js';
import { rgba, bbox } from '../util.js';

const AR = {
  Thumb_Up: 'إبهام فوق', Thumb_Down: 'إبهام تحت', Victory: 'علامة النصر',
  Open_Palm: 'كف مفتوح', Closed_Fist: 'قبضة', Pointing_Up: 'إشارة لفوق', ILoveYou: 'أحبك'
};

export default register({
  id: 'asl', name: 'ASL Signs', cat: 'Hands',
  needs: ['hands', 'gesture'],
  desc: 'Reads the hand sign with the gesture model and labels it',
  params: { size: 1, opacity: 1, color: '#39ff88' },
  controls: ['size', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.hands.length) return;
    const list = f.gestures || [];
    g.save();
    g.globalAlpha = p.opacity;

    f.hands.forEach((lm, i) => {
      const gs = list[i];
      if (!gs || !gs.name || gs.name === 'None' || gs.score < .35) return;
      const b = bbox(lm, f.w, f.h);
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const r = Math.max(b.w, b.h) * .62;

      g.strokeStyle = rgba(p.color, .85);
      g.lineWidth = Math.max(2, f.w / 520) * p.size;
      g.shadowColor = rgba(p.color, .9);
      g.shadowBlur = 16;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.shadowBlur = 0;

      const label = AR[gs.name] || gs.name.replace(/_/g, ' ');
      const fs = Math.max(11, f.w / 40) * p.size;
      g.font = `600 ${fs}px "Space Grotesk", "Cairo", system-ui, sans-serif`;
      const tw = g.measureText(label).width;
      const cw = tw + fs * 1.6, ch = fs * 2.1;
      const x = cx - cw / 2, y = Math.max(6, b.y - ch - 10);
      g.fillStyle = 'rgba(6,12,10,.82)';
      g.beginPath();
      g.roundRect ? g.roundRect(x, y, cw, ch, ch / 2) : g.rect(x, y, cw, ch);
      g.fill();
      g.strokeStyle = rgba(p.color, .6);
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = rgba(p.color, .98);
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText(label, cx, y + ch / 2);
      g.textAlign = 'left';
    });
    g.restore();
  }
});
