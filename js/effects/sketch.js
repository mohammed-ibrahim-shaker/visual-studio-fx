import { register } from '../registry.js';
import { rgba } from '../util.js';

export default register({
  id: 'sketch', name: 'Sketch', cat: 'Stylize',
  desc: 'Pencil-sketch / comic look',
  params: { intensity: 1, opacity: 1, color: '#ffffff' },
  controls: ['intensity', 'opacity', 'color'],
  draw(g, f, p) {
    const contrast = 1.4 + p.intensity * 1.6;
    g.save();
    g.globalAlpha = p.opacity;
    g.filter = `grayscale(1) contrast(${contrast}) invert(1) blur(${Math.max(0, 1.6 - p.intensity)}px)`;
    f.drawVideo(g, 1, f.w, f.h);
    g.filter = 'none';
    // paper tint + soft multiply so it reads as ink on paper
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = rgba(p.color, .55);
    g.fillRect(0, 0, f.w, f.h);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = p.opacity * .18;
    g.fillStyle = rgba(p.color, 1);
    g.fillRect(0, 0, f.w, f.h);
    g.restore();
  }
});
