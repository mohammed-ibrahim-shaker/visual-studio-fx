import { register } from '../registry.js';
import { rgba, canvas2d, fit } from '../util.js';

export default register({
  id: 'motiontrails', name: 'Motion Trails', cat: 'Motion',
  desc: 'Ghost frames that lag behind movement',
  params: { intensity: 1, speed: 1, opacity: 1, color: '#4ee1ff' },
  controls: ['intensity', 'speed', 'opacity', 'color'],
  draw(g, f, p) {
    const st = this.state;
    if (!st.buf) { st.buf = canvas2d(f.w, f.h); st.ctx = st.buf.getContext('2d'); }
    fit(st.buf, f.w, f.h);
    const b = st.ctx;

    // fade what is already in the buffer
    const fade = Math.min(.9, Math.max(.04, (0.30 / p.speed)));
    b.globalCompositeOperation = 'destination-out';
    b.fillStyle = `rgba(0,0,0,${fade})`;
    b.fillRect(0, 0, f.w, f.h);
    b.globalCompositeOperation = 'source-over';

    // stamp the current frame into the buffer
    b.globalAlpha = Math.min(1, .55 * p.intensity);
    f.drawVideo(b, Math.min(1, .55 * p.intensity), f.w, f.h);
    b.globalAlpha = 1;

    g.save();
    g.globalAlpha = Math.min(1, .85 * p.opacity);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(st.buf, 0, 0);
    g.restore();

    // subtle tint line so the effect reads as intentional
    g.save();
    g.globalAlpha = .12 * p.opacity;
    g.fillStyle = rgba(p.color, 1);
    g.globalCompositeOperation = 'overlay';
    g.drawImage(st.buf, 0, 0);
    g.restore();
  }
});
