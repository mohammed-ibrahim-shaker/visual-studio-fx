import { register } from '../registry.js';
import { rgba } from '../util.js';

const GLYPHS = 'アカサタナハマヤラワ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$+-*/=';

export default register({
  id: 'matrix', name: 'Matrix', cat: 'Digital',
  desc: 'Falling glyph rain with a green cast',
  params: { density: 1, intensity: 1, speed: 1, opacity: 1, color: '#39ff88' },
  controls: ['density', 'speed', 'intensity', 'opacity', 'color'],
  state: { cols: null },
  draw(g, f, p) {
    const st = this.state;
    const fs = Math.max(11, f.w / 34);
    const n = Math.max(6, Math.round((f.w / (fs * .95)) * Math.min(1.4, p.density)));
    if (!st.cols || st.cols.length !== n) {
      st.cols = Array.from({ length: n }, () => ({
        y: Math.random() * f.h, sp: 40 + Math.random() * 160,
        len: 6 + Math.floor(Math.random() * 14), chars: []
      }));
    }
    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'screen';
    g.fillStyle = rgba(p.color, .05 * p.intensity);
    g.fillRect(0, 0, f.w, f.h);

    g.font = `600 ${fs}px "JetBrains Mono", monospace`;
    g.textBaseline = 'top';
    st.cols.forEach((c, i) => {
      c.y += c.sp * (f.dt / 1000) * p.speed;
      if (c.y - c.len * fs > f.h) { c.y = -Math.random() * 200; c.sp = 40 + Math.random() * 160; }
      for (let k = 0; k < c.len; k++) {
        const y = c.y - k * fs;
        if (y < -fs || y > f.h) continue;
        if (!c.chars[k] || Math.random() < .02) c.chars[k] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const a = (1 - k / c.len) * p.intensity;
        g.fillStyle = k === 0 ? rgba('#ffffff', a) : rgba(p.color, a * .8);
        g.fillText(c.chars[k], i * fs * .95 + 2, y);
      }
    });
    g.restore();
  }
});
