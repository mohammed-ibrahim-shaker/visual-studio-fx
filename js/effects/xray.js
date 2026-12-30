import { register } from '../registry.js';
import { DrawingUtils, FaceLandmarker, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs';
import { rgba } from '../util.js';

export default register({
  id: 'xray', name: 'X-Ray', cat: 'Tracking',
  needs: ['face', 'hands'],
  desc: 'Skeleton overlay on face and hands',
  params: { intensity: 1, opacity: 1, color: '#4ee1ff', density: 1 },
  controls: ['intensity', 'opacity', 'color', 'density'],
  draw(g, f, p) {
    if (!f.face.length && !f.hands.length) return;
    const du = this.state.du && this.state.du.ctx === g ? this.state.du : (this.state.du = new DrawingUtils(g));
    g.save();
    g.globalAlpha = p.opacity;
    g.lineCap = 'round';

    for (const lm of f.face) {
      g.shadowColor = rgba(p.color, .75 * p.intensity);
      g.shadowBlur = 9 * p.intensity;
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
        color: rgba(p.color, .28 * p.density), lineWidth: Math.max(.8, f.w / 1000)
      });
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, {
        color: rgba(p.color, .85), lineWidth: Math.max(1.2, f.w / 640)
      });
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_LIPS, {
        color: rgba(p.color, .9), lineWidth: Math.max(1.1, f.w / 760)
      });
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, {
        color: rgba(p.color, .95), lineWidth: Math.max(1.1, f.w / 760)
      });
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, {
        color: rgba(p.color, .95), lineWidth: Math.max(1.1, f.w / 760)
      });
    }

    for (const lm of f.hands) {
      g.shadowColor = rgba(p.color, .9 * p.intensity);
      g.shadowBlur = 12 * p.intensity;
      du.drawConnectors(lm, HandLandmarker.HAND_CONNECTIONS, {
        color: rgba(p.color, .95), lineWidth: Math.max(1.5, f.w / 560)
      });
      du.drawLandmarks(lm, {
        color: '#ffffff', fillColor: rgba(p.color, .95),
        lineWidth: 1, radius: Math.max(1.6, f.w / 500)
      });
    }

    g.shadowBlur = 0;
    const scanY = ((f.t / 26) % (f.h + 220)) - 110;
    const grad = g.createLinearGradient(0, scanY - 70, 0, scanY + 70);
    grad.addColorStop(0, rgba(p.color, 0));
    grad.addColorStop(.5, rgba(p.color, .12 * p.intensity));
    grad.addColorStop(1, rgba(p.color, 0));
    g.fillStyle = grad;
    g.fillRect(0, scanY - 70, f.w, 140);
    g.restore();
  }
});
