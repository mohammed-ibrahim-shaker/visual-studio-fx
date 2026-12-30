import { register } from '../registry.js';
import { canvas2d, fit } from '../util.js';

/**
 * Shared implementation for segmentation effects.
 * The mask comes straight from MediaPipe's selfie segmenter, nothing synthetic.
 */
export function makeSegEffect({ id, name, color, cat = 'Background', desc }) {
  return register({
    id, name, cat, needs: ['segment'], desc,
    params: { color, intensity: 1, opacity: 1 },
    controls: ['intensity', 'opacity', 'color'],
    draw(g, f, p) {
      const st = this.state;
      const seg = f.seg;
      if (!seg || !seg.data || !seg.width) return;
      const W = seg.width, H = seg.height;

      if (!st.tmp) { st.tmp = canvas2d(W, H); st.ctx = st.tmp.getContext('2d'); }
      fit(st.tmp, W, H);
      const tc = st.ctx;
      tc.setTransform(1, 0, 0, 1, 0, 0);
      tc.clearRect(0, 0, W, H);
      tc.save();
      if (f.mirror) { tc.translate(W, 0); tc.scale(-1, 1); }
      tc.drawImage(f.video, 0, 0, W, H);
      tc.restore();

      if (!st.mask) { st.mask = canvas2d(W, H); st.mctx = st.mask.getContext('2d'); }
      fit(st.mask, W, H);
      const mc = st.mctx;
      if (!st.img || st.img.width !== W || st.img.height !== H) st.img = mc.createImageData(W, H);
      const d = st.img.data;
      const th = 0.30 + (1 - Math.min(2, p.intensity)) * 0.35;
      const n = Math.min(W * H, seg.data.length);
      for (let i = 0; i < n; i++) {
        const a = seg.data[i] > th ? 255 : 0;
        const o = i * 4;
        d[o] = 255; d[o + 1] = 255; d[o + 2] = 255; d[o + 3] = a;
      }
      mc.putImageData(st.img, 0, 0);

      tc.globalCompositeOperation = 'destination-in';
      tc.drawImage(st.mask, 0, 0);
      tc.globalCompositeOperation = 'source-over';

      g.save();
      g.globalAlpha = p.opacity;
      g.fillStyle = p.color;
      g.fillRect(0, 0, f.w, f.h);
      g.drawImage(st.tmp, 0, 0, f.w, f.h);
      g.restore();
    }
  });
}
