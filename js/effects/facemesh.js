import { register } from '../registry.js';
import { DrawingUtils, FaceLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs';
import { rgba } from '../util.js';

export default register({
  id: 'facemesh', name: 'Face Mesh', cat: 'Face',
  needs: ['face'],
  desc: 'Full 468-point face mesh wireframe',
  params: { density: 1, opacity: 1, color: '#7dffc4', size: 1 },
  controls: ['density', 'size', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.face.length) return;
    const du = this.state.du && this.state.du.ctx === g ? this.state.du : (this.state.du = new DrawingUtils(g));
    g.save();
    g.globalAlpha = p.opacity;
    g.lineCap = 'round';
    for (const lm of f.face) {
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
        color: rgba(p.color, .55 * p.density),
        lineWidth: Math.max(.6, (f.w / 1200) * p.size)
      });
      const step = Math.max(1, Math.round(6 - p.density * 5));
      const dots = [];
      for (let i = 0; i < lm.length; i += step) dots.push(lm[i]);
      du.drawLandmarks(dots, {
        color: rgba(p.color, .9), fillColor: rgba(p.color, .9),
        lineWidth: 0, radius: Math.max(.9, (f.w / 1100) * p.size)
      });
    }
    g.restore();
  }
});
