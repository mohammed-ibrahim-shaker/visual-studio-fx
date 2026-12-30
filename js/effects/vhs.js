import { register } from '../registry.js';
import { rgba, canvas2d, fit } from '../util.js';

export default register({
  id: 'vhs', name: 'VHS Glitch', cat: 'Stylize',
  desc: 'Tape wobble, scanlines and RGB split',
  params: { intensity: 1, speed: 1, opacity: 1, color: '#4ee1ff' },
  controls: ['intensity', 'speed', 'opacity', 'color'],
  draw(g, f, p) {
    const jitter = Math.sin(f.t / 90 * p.speed) * 2.2 * p.intensity + (Math.random() - .5) * 1.6 * p.intensity;
    const shift = 3 * p.intensity;

    g.save();
    g.globalAlpha = p.opacity;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = p.opacity * .35;
    f.drawVideo(g, p.opacity * .35, f.w, f.h);
    g.translate(shift, 0);
    f.drawVideo(g, p.opacity * .28, f.w, f.h);
    g.translate(-shift * 2, 0);
    f.drawVideo(g, p.opacity * .28, f.w, f.h);
    g.restore();

    g.save();
    g.globalAlpha = p.opacity;
    // tape tear bands
    const bands = Math.round(3 * p.intensity);
    for (let i = 0; i < bands; i++) {
      const y = ((f.t / (14 / p.speed) + i * 220) % (f.h + 60)) - 30;
      g.fillStyle = rgba(p.color, .10);
      g.fillRect(jitter * 3, y, f.w, 3 + Math.random() * 5);
    }
    // scanlines
    const step = Math.max(2, Math.round(f.h / 240));
    g.fillStyle = 'rgba(0,0,0,.22)';
    for (let y = 0; y < f.h; y += step) g.fillRect(0, y, f.w, 1);
    // noise
    g.globalAlpha = p.opacity * .05 * p.intensity;
    for (let i = 0; i < 90; i++) {
      g.fillStyle = Math.random() > .5 ? '#ffffff' : '#000000';
      g.fillRect(Math.random() * f.w, Math.random() * f.h, 2, 1);
    }
    g.restore();
  }
});
