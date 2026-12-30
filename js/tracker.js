/**
 * MediaPipe Tasks Vision wrapper.
 * Real landmark output only - nothing here invents points.
 */
import {
  FilesetResolver, FaceLandmarker, HandLandmarker, PoseLandmarker, ImageSegmenter, GestureRecognizer
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODELS = {
  face: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  hand: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
  pose: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  seg:  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
  gesture: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'
};

export class Tracker {
  constructor() {
    this.fileset = null;
    this.face = null;
    this.hand = null;
    this.pose = null;
    this.seg = null;
    this.gesture = null;
    this.ready = false;
  }

  async init() {
    if (this.fileset) return;
    this.fileset = await FilesetResolver.forVisionTasks(CDN);
  }

  async ensureFaceHand() {
    await this.init();
    if (!this.face) {
      this.face = await FaceLandmarker.createFromOptions(this.fileset, {
        baseOptions: { modelAssetPath: MODELS.face, delegate: 'CPU' },
        runningMode: 'VIDEO', numFaces: 1,
        minFaceDetectionConfidence: 0.4, minFacePresenceConfidence: 0.4, minTrackingConfidence: 0.4
      });
    }
    if (!this.hand) {
      this.hand = await HandLandmarker.createFromOptions(this.fileset, {
        baseOptions: { modelAssetPath: MODELS.hand, delegate: 'CPU' },
        runningMode: 'VIDEO', numHands: 2,
        minHandDetectionConfidence: 0.4, minHandPresenceConfidence: 0.4, minTrackingConfidence: 0.4
      });
    }
    this.ready = true;
  }

  async ensurePose() {
    await this.init();
    if (!this.pose) {
      this.pose = await PoseLandmarker.createFromOptions(this.fileset, {
        baseOptions: { modelAssetPath: MODELS.pose, delegate: 'CPU' },
        runningMode: 'VIDEO', numPoses: 1,
        minPoseDetectionConfidence: 0.4, minPosePresenceConfidence: 0.4, minTrackingConfidence: 0.4
      });
    }
  }

  async ensureSegmenter() {
    await this.init();
    if (!this.seg) {
      this.seg = await ImageSegmenter.createFromOptions(this.fileset, {
        baseOptions: { modelAssetPath: MODELS.seg, delegate: 'CPU' },
        runningMode: 'VIDEO', outputCategoryMask: false, outputConfidenceMasks: true
      });
    }
  }

  async ensureGesture() {
    await this.init();
    if (!this.gesture) {
      this.gesture = await GestureRecognizer.createFromOptions(this.fileset, {
        baseOptions: { modelAssetPath: MODELS.gesture, delegate: 'CPU' },
        runningMode: 'VIDEO', numHands: 2
      });
    }
  }

  recognizeGesture(source, ts) {
    if (!this.gesture) return [];
    try {
      const r = this.gesture.recognizeForVideo(source, ts);
      return (r.gestures || []).map(g => (g && g[0]) ? { name: g[0].categoryName, score: g[0].score } : null).filter(Boolean);
    } catch (e) { return []; }
  }

  detect(source, ts, { pose = false } = {}) {
    const out = { face: [], hands: [], handedness: [], pose: [] };
    if (this.face) {
      const r = this.face.detectForVideo(source, ts);
      out.face = r.faceLandmarks || [];
    }
    if (this.hand) {
      const r = this.hand.detectForVideo(source, ts);
      out.hands = r.landmarks || [];
      out.handedness = (r.handednesses || r.handedness || []).map(h => (h && h[0] ? h[0].categoryName : ''));
    }
    if (pose && this.pose) {
      const r = this.pose.detectForVideo(source, ts);
      out.pose = r.landmarks || [];
    }
    return out;
  }

  segment(source, ts) {
    if (!this.seg) return null;
    const r = this.seg.segmentForVideo(source, ts);
    const masks = r.confidenceMasks || [];
    if (!masks.length) return null;
    const m = masks[masks.length - 1];   // selfie segmenter: last mask = person
    return { data: m.getAsFloat32Array(), width: m.width, height: m.height };
  }
}

export { FaceLandmarker, HandLandmarker, PoseLandmarker };
