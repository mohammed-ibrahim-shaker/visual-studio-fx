/**
 * Effect registry.
 * Every effect module calls register() once. The engine and the UI only ever
 * talk to this registry, so adding an effect never touches engine or UI code.
 */
const items = new Map();

const DEFAULTS = { intensity: 1, speed: 1, size: 1, density: 1, opacity: 1, color: '#4ee1ff' };

export function register(def) {
  if (!def || !def.id) throw new Error('effect needs an id');
  const fx = Object.assign({
    cat: 'Tracking',
    needs: [],          // 'face' | 'hands' | 'pose' | 'segment'
    controls: [],       // subset of param names shown in the settings panel
    state: {},
    desc: '',
    draw() {}
  }, def);
  fx.params = Object.assign({}, DEFAULTS, def.params || {});
  fx.enabled = false;
  items.set(fx.id, fx);
  return fx;
}

export function allEffects() { return [...items.values()]; }
export function getEffect(id) { return items.get(id); }
export function categories() {
  const set = new Set(allEffects().map(f => f.cat));
  return ['All', ...set];
}
