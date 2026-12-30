# Visual Studio FX

Real-time camera effects studio that runs entirely in the browser.

- Tracking: MediaPipe Tasks Vision (Face / Hand / Pose landmarkers + Selfie Segmenter) from a public CDN. Every drawn point comes from the model output.
- Engine: `js/engine.js` renders camera -> canvas -> active effect stack. It never references a specific effect.
- Effects: each file in `js/effects/` registers itself in `js/registry.js`; adding a file to `js/effects/index.js` is the only wiring needed.
- Per-effect controls: intensity, speed, size, density, opacity, colour (only the ones an effect uses are shown).
- Capture: PNG snapshot and WebM recording (MediaRecorder) with optional microphone audio and three quality levels.
- No backend, no keys, no accounts. Camera frames never leave the device.

## Run locally
```
python3 -m http.server 8080
```
Open http://localhost:8080 - localhost counts as a secure origin, so the camera works.
