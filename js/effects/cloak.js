import { register } from '../registry.js';
import { canvas2d, fit, rgba } from '../util.js';

export default register({
  id: 'cloak', name: 'Cloak', cat: 'Background',
  needs: ['segment'],
  desc: 'Makes you disappear and leaves the room behind',
  params: { intensity: 1, opacity: 1, color: '#8b5cff' },
  controls: ['intensity', 'opacity', 'color'],
  draw(g, f, p) {
    const seg = f.seg;
    if (!seg || !seg.data || !seg.width) return;
    const W = seg.width, H = seg.height;
    const st = this.state;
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
    if (!st.img || st.img.width !== W) st.img = mc.createImageData(W, H);
    const d = st.img.data;
    const th = .30 + (1 - Math.min(2, p.intensity)) * .35;
    const n = Math.min(W * H, seg.data.length);
    for (let i = 0; i < n; i++) {
      const person = seg.data[i] > th;
      const o = i * 4;
      d[o] = 255; d[o + 1] = 255; d[o + 2] = 255;
      d[o + 3] = person ? 0 : 255;     // keep only the background
    }
    mc.putImageData(st.img, 0, 0);
    tc.globalCompositeOperation = 'destination-in';
    tc.drawImage(st.mask, 0, 0);
    tc.globalCompositeOperation = 'source-over';

    g.save();
    g.globalAlpha = p.opacity;
    g.drawImage(st.tmp, 0, 0, f.w, f.h);

    // ghost silhouette: the person area at very low alpha, tinted
    if (!st.inv) { st.inv = canvas2d(W, H); st.ictx = st.inv.getContext('2d'); }
    fit(st.inv, W, H);
    const ic = st.ictx;
    for (let i = 0; i < n; i++) {
      const person = seg.data[i] > th;
      const o = i * 4;
      d[o] = 255; d[o + 1] = 255; d[o + 2] = 255;
      d[o + 3] = person ? 255 : 0;
    }
    mc.putImageData(st.img, 0, 0);
    ic.setTransform(1, 0, 0, 1, 0, 0);
    ic.clearRect(0, 0, W, H);
    ic.save();
    if (f.mirror) { ic.translate(W, 0); ic.scale(-1, 1); }
    ic.drawImage(f.video, 0, 0, W, H);
    ic.restore();
    ic.globalCompositeOperation = 'destination-in';
    ic.drawImage(st.mask, 0, 0);
    ic.globalCompositeOperation = 'source-over';

    g.globalAlpha = .12 * p.intensity * p.opacity;
    g.globalCompositeOperation = 'screen';
    g.drawImage(st.inv, 0, 0, f.w, f.h);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = .16 * p.intensity * p.opacity;
    g.strokeStyle = rgba(p.color, .9);
    g.restore();
  }
});
