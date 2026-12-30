import { register } from '../registry.js';
import { DrawingUtils, FaceLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs';
import { rgba } from '../util.js';

export default register({
  id: 'faceoutline', name: 'Face Outline', cat: 'Face',
  needs: ['face'],
  desc: 'Clean glowing contour of the face',
  params: { intensity: 1, opacity: 1, color: '#ff5cd1', size: 1 },
  controls: ['size', 'intensity', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.face.length) return;
    const du = this.state.du && this.state.du.ctx === g ? this.state.du : (this.state.du = new DrawingUtils(g));
    const K = FaceLandmarker;
    const lw = Math.max(1.4, (f.w / 620) * p.size);
    g.save();
    g.globalAlpha = p.opacity;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const lm of f.face) {
      g.shadowColor = rgba(p.color, .9 * p.intensity);
      g.shadowBlur = 16 * p.intensity;
      du.drawConnectors(lm, K.FACE_LANDMARKS_FACE_OVAL, { color: rgba(p.color, 1), lineWidth: lw });
      du.drawConnectors(lm, K.FACE_LANDMARKS_LIPS, { color: rgba(p.color, .85), lineWidth: lw * .8 });
      du.drawConnectors(lm, K.FACE_LANDMARKS_LEFT_EYEBROW, { color: rgba(p.color, .8), lineWidth: lw * .7 });
      du.drawConnectors(lm, K.FACE_LANDMARKS_RIGHT_EYEBROW, { color: rgba(p.color, .8), lineWidth: lw * .7 });
      if (K.FACE_LANDMARKS_NOSE) du.drawConnectors(lm, K.FACE_LANDMARKS_NOSE, { color: rgba(p.color, .55), lineWidth: lw * .6 });
    }
    g.restore();
  }
});
