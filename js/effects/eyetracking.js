import { register } from '../registry.js';
import { DrawingUtils, FaceLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs';
import { rgba } from '../util.js';

const IRIS = [[468, 469, 470, 471, 472], [473, 474, 475, 476, 477]];

export default register({
  id: 'eyetracking', name: 'Eye Tracking', cat: 'Face',
  needs: ['face'],
  desc: 'Eye contours, iris rings and gaze reticle',
  params: { size: 1, opacity: 1, color: '#ffd166', intensity: 1 },
  controls: ['size', 'intensity', 'opacity', 'color'],
  draw(g, f, p) {
    if (!f.face.length) return;
    const lm = f.face[0];
    const du = this.state.du && this.state.du.ctx === g ? this.state.du : (this.state.du = new DrawingUtils(g));
    const K = FaceLandmarker;
    const lw = Math.max(1.2, (f.w / 700) * p.size);
    g.save();
    g.globalAlpha = p.opacity;
    g.lineCap = 'round';
    g.shadowColor = rgba(p.color, .9 * p.intensity);
    g.shadowBlur = 12 * p.intensity;

    du.drawConnectors(lm, K.FACE_LANDMARKS_LEFT_EYE, { color: rgba(p.color, .95), lineWidth: lw });
    du.drawConnectors(lm, K.FACE_LANDMARKS_RIGHT_EYE, { color: rgba(p.color, .95), lineWidth: lw });

    const px = v => ({ x: v.x * f.w, y: v.y * f.h });
    for (const group of IRIS) {
      const pts = group.map(i => lm[i]).filter(Boolean);
      if (pts.length < 5) continue;
      const cx = pts.reduce((s, q) => s + q.x, 0) / pts.length;
      const cy = pts.reduce((s, q) => s + q.y, 0) / pts.length;
      const r = Math.hypot((pts[0].x - cx) * f.w, (pts[0].y - cy) * f.h) * 1.35;

      g.beginPath();
      g.arc(cx * f.w, cy * f.h, r, 0, Math.PI * 2);
      g.strokeStyle = rgba(p.color, .95);
      g.lineWidth = lw;
      g.stroke();

      g.beginPath();
      g.arc(cx * f.w, cy * f.h, Math.max(1.5, r * .18), 0, Math.PI * 2);
      g.fillStyle = rgba(p.color, .95);
      g.fill();

      // gaze line from the eye corner through the iris
      const corner = px(lm[group === IRIS[0] ? 362 : 133] || pts[0]);
      const dx = (cx * f.w) - corner.x, dy = (cy * f.h) - corner.y;
      const len = Math.hypot(dx, dy) || 1;
      g.beginPath();
      g.moveTo(cx * f.w, cy * f.h);
      g.lineTo(cx * f.w + (dx / len) * r * 4.5, cy * f.h + (dy / len) * r * 4.5);
      g.strokeStyle = rgba(p.color, .5);
      g.lineWidth = Math.max(1, lw * .6);
      g.stroke();
    }
    g.restore();
  }
});
