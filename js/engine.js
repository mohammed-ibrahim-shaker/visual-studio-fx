/**
 * Render engine: camera -> canvas -> effect pipeline.
 * Knows nothing about specific effects; it only draws whatever is active.
 */
import { Tracker } from './tracker.js';

export class Engine {
  constructor(canvas, video) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.video = video;
    this.tracker = new Tracker();

    this.effects = [];
    this.mirror = true;
    this.perf = false;
    this.running = false;
    this.stream = null;
    this.w = 0;
    this.h = 0;
    this.frameCount = 0;
    this.lastTs = 0;
    this.fps = 0;
    this.onFps = null;

    this.proc = document.createElement('canvas');
    this.procCtx = this.proc.getContext('2d', { willReadFrequently: true });

    this.raw = { face: [], hands: [], pose: [] };
    this.forceSeg = false;
    this.needsGesture = false;
    this.raw.gestures = [];

    this.frame = {
      w: 0, h: 0, t: 0, dt: 16,
      face: [], hands: [], handedness: [], pose: [],
      video: video,
      seg: null,
      drawVideo: (g, alpha, w, h) => this.drawVideo(g, alpha, w, h)
    };

    this._loop = this._loop.bind(this);
  }

  drawVideo(g, alpha = 1, w = this.w, h = this.h) {
    if (!this.video.videoWidth) return;
    g.save();
    g.globalAlpha = alpha;
    if (this.mirror) { g.translate(w, 0); g.scale(-1, 1); }
    g.drawImage(this.video, 0, 0, w, h);
    g.restore();
  }

  /* ---------- camera ---------- */
  async start({ deviceId = '', width = 1280, height = 720 } = {}) {
    this.stop();
    const video = { width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: 30 } };
    if (deviceId) video.deviceId = { exact: deviceId };
    else video.facingMode = 'user';

    this.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    this.video.srcObject = this.stream;
    await this.video.play();

    await new Promise(res => {
      if (this.video.videoWidth) return res();
      this.video.onloadedmetadata = () => res();
    });

    this.w = this.canvas.width = this.video.videoWidth || width;
    this.h = this.canvas.height = this.video.videoHeight || height;

    const procMax = this.perf ? 320 : 640;
    const sc = Math.min(1, procMax / Math.max(this.w, this.h));
    this.proc.width = Math.round(this.w * sc);
    this.proc.height = Math.round(this.h * sc);

    await this.tracker.ensureFaceHand();

    this.running = true;
    this.lastTs = performance.now();
    requestAnimationFrame(this._loop);
    return { width: this.w, height: this.h };
  }

  stop() {
    this.running = false;
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.video.srcObject = null;
  }

  /* ---------- effects ---------- */
  setActive(list) {
    this.effects = list;
    this.needsPose = list.some(f => f.needs.includes('pose'));
    this.needsSeg = this.forceSeg || list.some(f => f.needs.includes('segment'));
    this.needsGesture = list.some(f => f.needs.includes('gesture'));
    if (this.needsGesture) this.tracker.ensureGesture().catch(() => {});
    if (this.needsPose) this.tracker.ensurePose().catch(() => {});
    if (this.needsSeg) this.tracker.ensureSegmenter().catch(() => {});
  }

  /* ---------- loop ---------- */
  _loop(now) {
    if (!this.running) return;
    requestAnimationFrame(this._loop);
    if (this.video.readyState < 2) return;

    const dt = Math.min(80, now - this.lastTs);
    this.lastTs = now;
    this.frameCount++;

    const skip = this.perf ? 2 : 1;
    if (this.frameCount % skip === 0) {
      // detection runs on a downscaled copy of the frame
      this.procCtx.drawImage(this.video, 0, 0, this.proc.width, this.proc.height);
      try {
        const r = this.tracker.detect(this.proc, now, { pose: this.needsPose });
        this.raw.face = r.face;
        this.raw.hands = r.hands;
        this.raw.handedness = r.handedness;
        this.raw.pose = r.pose;
      } catch (e) { /* a dropped frame must not kill the loop */ }

      if (this.needsGesture) {
        try { this.raw.gestures = this.tracker.recognizeGesture(this.proc, now); } catch (e) { this.raw.gestures = []; }
      }

      if (this.needsSeg && this.frameCount % (this.perf ? 4 : 2) === 0) {
        try { this.frame.seg = this.tracker.segment(this.proc, now); } catch (e) { this.frame.seg = null; }
      }
    }

    // mirrored copies for drawing (the canvas itself is not flipped)
    const m = this.mirror;
    const map = pts => {
      if (!m) return pts;
      const out = new Array(pts.length);
      for (let i = 0; i < pts.length; i++) { const p = pts[i]; out[i] = { x: 1 - p.x, y: p.y, z: p.z }; }
      return out;
    };

    const f = this.frame;
    f.w = this.w; f.h = this.h; f.t = now; f.dt = dt;
    f.face = this.raw.face.map(map);
    f.hands = this.raw.hands.map(map);
    f.pose = this.raw.pose.map(map);
    f.handedness = this.raw.handedness;
    f.gestures = this.raw.gestures;
    f.seg = this.frame.seg;
    f.mirror = m;

    const g = this.ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    this.drawVideo(g);

    for (const fx of this.effects) {
      g.save();
      try { fx.draw(g, f, fx.params); } catch (e) { if (!fx._warned) { console.warn('effect failed', fx.id, e); fx._warned = true; } }
      g.restore();
    }

    // fps (smoothed)
    this.fps = this.fps ? this.fps * 0.9 + (1000 / Math.max(1, dt)) * 0.1 : 1000 / Math.max(1, dt);
    if (this.onFps) this.onFps(this.fps);
  }

  /* ---------- helpers for thumbnails ---------- */
  frameFor(w, h, t) {
    return {
      w, h, t: t || performance.now(), dt: 16,
      face: this.frame.face, hands: this.frame.hands,
      handedness: this.frame.handedness, pose: this.frame.pose, gestures: this.frame.gestures,
      seg: this.frame.seg, mirror: this.mirror, video: this.video,
      drawVideo: (g, alpha) => this.drawVideo(g, alpha, w, h)
    };
  }

  captureStream(fps = 30) { return this.canvas.captureStream(fps); }
}
