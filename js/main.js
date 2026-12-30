import './effects/index.js';
import { allEffects, categories } from './registry.js';
import { Engine } from './engine.js';
import { t, applyLang, getLang } from './i18n.js';

/* ---------------- dom ---------------- */
const $ = s => document.querySelector(s);
const stage = $('#stage'), cam = $('#cam');
const grid = $('#grid'), catsEl = $('#cats'), search = $('#search');
const panel = $('#panel'), panelBody = $('#panelBody');
const gate = $('#gate'), errBox = $('#err'), startBtn = $('#startBtn');
const statusEl = $('#status'), statusText = $('#statusText');
const fpsEl = $('#fps'), activeCount = $('#activeCount');
const toastEl = $('#toast');
const camSelect = $('#camSelect'), resSelect = $('#resSelect'), qSelect = $('#qSelect');
const recDot = $('#recDot'), side = $('#side');

const engine = new Engine(stage, cam);
const effects = allEffects();
const active = new Set();
let filterCat = 'All';
let filterText = '';
let micOn = false;
let recorder = null, chunks = [], micStream = null;

/* ---------------- toast ---------------- */
let toastT = 0;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* ---------------- cards ---------------- */
const ICONS = {
  Camera: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>',
  Tracking: '<circle cx="12" cy="12" r="3"/><path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3"/>',
  Face: '<circle cx="12" cy="12" r="8"/><circle cx="9.4" cy="10.4" r=".8"/><circle cx="14.6" cy="10.4" r=".8"/><path d="M8.8 14.6c1.6 1.5 4.8 1.5 6.4 0"/>',
  Hands: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-.5V5.5a1.5 1.5 0 0 1 3 0V11m0-.5V6.5a1.5 1.5 0 0 1 3 0v6.2c0 3.4-2.3 5.8-5.4 5.8S8 16.3 8 13.2V12Z"/>',
  Motion: '<path d="M3 12h4l2.5-7 4 14 2.5-7h5"/>',
  Background: '<path d="M4 5h16v14H4z"/><path d="M4 15l5-5 4 4 3-3 4 4"/>'
};

const cards = [];
function buildCards() {
  grid.innerHTML = '';
  cards.length = 0;
  for (const fx of effects) {
    if (filterCat !== 'All' && fx.cat !== filterCat) continue;
    if (filterText && !(fx.name + ' ' + fx.cat + ' ' + fx.desc).toLowerCase().includes(filterText)) continue;

    const card = document.createElement('div');
    card.className = 'card' + (fx.enabled ? ' on' : '');
    card.dataset.id = fx.id;
    card.title = fx.name + ' — ' + fx.desc;
    card.innerHTML = `
      <div class="thumb">
        <canvas width="208" height="130"></canvas>
        <div class="ph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${ICONS[fx.cat] || ICONS.Tracking}</svg></div>
        <div class="on-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path d="m5 13 4 4L19 7"/></svg></div>
      </div>
      <div class="meta"><b>${fx.name}</b><span>${t(fx.cat)}</span></div>`;
    card.addEventListener('click', () => { toggle(fx.id); if (window.innerWidth <= 980) side.classList.remove('open'); });
    grid.appendChild(card);
    cards.push({ fx, el: card, canvas: card.querySelector('canvas'), ph: card.querySelector('.ph') });
  }
}

function buildCats() {
  catsEl.innerHTML = '';
  for (const c of categories()) {
    const b = document.createElement('button');
    b.className = 'cat' + (c === filterCat ? ' on' : '');
    b.textContent = t(c);
    b.addEventListener('click', () => { filterCat = c; buildCats(); buildCards(); });
    catsEl.appendChild(b);
  }
}

search.addEventListener('input', () => {
  filterText = search.value.trim().toLowerCase();
  buildCards();
});

/* ---------------- toggle + panel ---------------- */
function toggle(id) {
  const fx = effects.find(f => f.id === id);
  if (!fx) return;
  fx.enabled = !fx.enabled;
  if (fx.enabled) active.add(id); else active.delete(id);

  const c = cards.find(c => c.fx.id === id);
  if (c) c.el.classList.toggle('on', fx.enabled);

  engine.setActive(effects.filter(f => f.enabled));
  if (fx.enabled && fx.needs.includes('segment')) engine.tracker.ensureSegmenter().catch(() => toast('Segmenter failed to load'));

  activeCount.textContent = active.size + ' ' + t('active');
  renderPanel();
}

const CTRLS = {
  intensity: { min: 0, max: 2, step: .01 },
  speed:     { min: .1, max: 3, step: .01 },
  size:      { min: .2, max: 2.5, step: .01 },
  density:   { min: .1, max: 1, step: .01 },
  opacity:   { min: .05, max: 1, step: .01 }
};

function renderPanel() {
  const list = effects.filter(f => f.enabled);
  if (!list.length) {
    panelBody.innerHTML = `<div class="empty">${t('noEffects')}<br><span>${t('pick')}</span></div>`;
    return;
  }
  panelBody.innerHTML = '';
  for (const fx of list) {
    const block = document.createElement('div');
    block.className = 'fxblock';
    const head = document.createElement('header');
    head.innerHTML = `<b>${fx.name}</b>`;
    const rm = document.createElement('button');
    rm.textContent = t('remove');
    rm.addEventListener('click', () => toggle(fx.id));
    head.appendChild(rm);
    block.appendChild(head);

    const rows = document.createElement('div');
    rows.className = 'rows';
    for (const key of fx.controls) {
      const meta = CTRLS[key];
      const row = document.createElement('div');
      row.className = 'row';
      if (key === 'color') {
        row.innerHTML = `<label>${t('colour')}</label><input type="color" value="${fx.params.color}"><output></output>`;
        const inp = row.querySelector('input');
        inp.addEventListener('input', () => { fx.params.color = inp.value; });
      } else {
        row.innerHTML = `<label>${t(key)}</label>
          <input type="range" min="${meta.min}" max="${meta.max}" step="${meta.step}" value="${fx.params[key]}">
          <output>${(+fx.params[key]).toFixed(2)}</output>`;
        const inp = row.querySelector('input'), out = row.querySelector('output');
        inp.addEventListener('input', () => {
          fx.params[key] = +inp.value;
          out.textContent = (+inp.value).toFixed(2);
        });
      }
      rows.appendChild(row);
    }
    block.appendChild(rows);
    panelBody.appendChild(block);
  }
}

/* ---------------- thumbnails ---------------- */
let thumbCursor = 0;
function paintThumb(c) {
  const g = c.canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.canvas.width, c.canvas.height);
  g.drawImage(stage, 0, 0, c.canvas.width, c.canvas.height);
  const f = engine.frameFor(c.canvas.width, c.canvas.height);
  g.save();
  try { c.fx.draw(g, f, c.fx.params); } catch (e) {}
  g.restore();
}

setInterval(() => {
  if (!engine.running) return;
  const narrow = window.innerWidth <= 980;
  const visible = cards.filter(c => {
    if (!c.canvas.offsetParent) return false;
    const r = c.el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  });
  if (!visible.length) return;
  // phones repaint 8 at a time, rotating so nothing stays blank
  const budget = Math.min(narrow ? 8 : visible.length, visible.length);
  for (let k = 0; k < budget; k++) paintThumb(visible[(thumbCursor + k) % visible.length]);
  thumbCursor = (thumbCursor + budget) % visible.length;
}, 280);

/* ---------------- camera ---------------- */
async function fillDevices() {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const cams = devs.filter(d => d.kind === 'videoinput');
    camSelect.innerHTML = '';
    cams.forEach((d, i) => {
      const o = document.createElement('option');
      o.value = d.deviceId;
      o.textContent = d.label || `Camera ${i + 1}`;
      camSelect.appendChild(o);
    });
  } catch (e) {}
}

function parseRes() {
  const [w, h] = resSelect.value.split('x').map(Number);
  return { width: w, height: h };
}

async function startCamera() {
  errBox.textContent = '';
  startBtn.disabled = true;
  statusEl.className = 'status loading';
  statusText.textContent = t('loading');
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(t('noApi'));
    }
    const { width, height } = parseRes();
    await engine.start({ deviceId: camSelect.value || '', width, height });
    await fillDevices();
    engine.forceSeg = true;
    engine.tracker.ensureSegmenter().catch(() => {});
    engine.onFps = v => { fpsEl.textContent = Math.round(v) + ' FPS'; };
    gate.classList.add('hidden');
    statusEl.className = 'status on';
    statusText.textContent = t('cameraLive');
    startBtn.disabled = false;
    toast(t('cameraLive'));
  } catch (e) {
    startBtn.disabled = false;
    statusEl.className = 'status';
    statusText.textContent = t('cameraOff');
    const n = e && e.name || '';
    let msg = (e && e.message) || 'Camera error';
    if (n === 'NotAllowedError') msg = t('denied');
    else if (n === 'NotFoundError' || n === 'OverconstrainedError') msg = t('noCam');
    else if (n === 'NotReadableError') msg = t('cameraBusy');
    else if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname))
      msg = t('https');
    errBox.textContent = msg;
  }
}

startBtn.addEventListener('click', startCamera);
camSelect.addEventListener('change', () => { if (engine.running) startCamera(); });
resSelect.addEventListener('change', () => { if (engine.running) startCamera(); });

/* ---------------- tools ---------------- */
$('#mirrorBtn').addEventListener('click', e => {
  engine.mirror = !engine.mirror;
  e.currentTarget.classList.toggle('on', engine.mirror);
  toast(t(engine.mirror ? 'mirrorOn' : 'mirrorOff'));
});

$('#perfBtn').addEventListener('click', e => {
  engine.perf = !engine.perf;
  e.currentTarget.classList.toggle('on', engine.perf);
  toast(t(engine.perf ? 'perfOn' : 'perfOff'));
});

$('#fsBtn').addEventListener('click', () => {
  const vp = $('#viewport');
  if (!document.fullscreenElement) vp.requestFullscreen().catch(() => toast(t('fsBlocked')));
  else document.exitFullscreen();
});

$('#panelBtn').addEventListener('click', () => panel.classList.toggle('open'));
$('#panelClose').addEventListener('click', () => panel.classList.remove('open'));
$('#menuBtn').addEventListener('click', () => side.classList.toggle('open'));

function stamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

$('#shotBtn').addEventListener('click', () => {
  if (!engine.running) return toast(t('startFirst'));
  stage.toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vsfx-${stamp()}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(t('photoSaved'));
  }, 'image/png');
});

/* mic toggle */
const micBtn = document.createElement('button');
micBtn.className = 'tool';
micBtn.title = 'Record microphone audio';
micBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg><i>${t('mic')}</i>`;
micBtn.addEventListener('click', () => {
  micOn = !micOn;
  micBtn.classList.toggle('on', micOn);
  toast(t(micOn ? 'micOn' : 'micOff'));
});
$('#recBtn').parentElement.insertBefore(micBtn, $('#recBtn'));

$('#recBtn').addEventListener('click', async () => {
  if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
  if (!engine.running) return toast(t('startFirst'));

  const stream = engine.captureStream(30);
  if (micOn) {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream.getAudioTracks().forEach(t => stream.addTrack(t));
    } catch (e) { toast(t('micBlocked')); }
  }
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9'
             : MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
  try {
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: +qSelect.value });
  } catch (e) { return toast(t('recUnsupported')); }

  chunks = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vsfx-${stamp()}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    recDot.classList.remove('on');
    $('#recBtn').classList.remove('on');
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    toast(t('recSaved'));
  };
  recorder.start(250);
  recDot.classList.add('on');
  $('#recBtn').classList.add('on');
  toast(t('recording'));
});

/* ---------------- keyboard ---------------- */
window.addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'select' || tag === 'textarea') {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  const k = e.key.toLowerCase();
  if (k === '/') { e.preventDefault(); search.focus(); return; }
  if (k >= '1' && k <= '9') {
    const idx = +k - 1;
    if (effects[idx]) toggle(effects[idx].id);
    return;
  }
  if (k === 's') { $('#shotBtn').click(); }
  else if (k === 'r') { $('#recBtn').click(); }
  else if (k === 'm') { $('#mirrorBtn').click(); }
  else if (k === 'f') { $('#fsBtn').click(); }
  else if (k === 'p') { $('#perfBtn').click(); }
  else if (k === 'g') { panel.classList.toggle('open'); }
  else if (k === 'escape') { panel.classList.remove('open'); side.classList.remove('open'); }
});

/* ---------------- language ---------------- */
const langBtn = document.createElement('button');
langBtn.className = 'ghost lang';
langBtn.style.width = 'auto';
langBtn.style.padding = '0 10px';
langBtn.style.fontSize = '11.5px';
langBtn.style.fontWeight = '600';
langBtn.title = 'Language / اللغة';
langBtn.textContent = getLang() === 'ar' ? 'EN' : 'ع';
langBtn.addEventListener('click', () => {
  const next = getLang() === 'ar' ? 'en' : 'ar';
  applyLang(next);
  langBtn.textContent = next === 'ar' ? 'EN' : 'ع';
  buildCats(); buildCards(); renderPanel();
  activeCount.textContent = active.size + ' ' + t('active');
  statusText.textContent = engine.running ? t('cameraLive') : t('cameraOff');
});
document.querySelector('.topbar').insertBefore(langBtn, $('#panelBtn'));

/* ---------------- boot ---------------- */
applyLang();
buildCats();
buildCards();
renderPanel();
$('#mirrorBtn').classList.toggle('on', engine.mirror);
activeCount.textContent = '0 ' + t('active');
