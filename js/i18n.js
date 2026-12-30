/** Tiny i18n layer: English / Arabic with full RTL. */
const DICT = {
  en: {
    camera: 'Camera', resolution: 'Resolution', quality: 'Quality',
    mirror: 'Mirror', performance: 'Performance', full: 'Full', photo: 'Photo', record: 'Record', mic: 'Mic',
    settings: 'Effect settings', effects: 'Effects', start: 'Start camera',
    intro: 'Real-time face, hand and pose tracking with stackable effects. Everything runs in your browser - no uploads, no account.',
    search: 'Search effects…', hints: 'toggle · shot · rec',
    cameraOff: 'Camera off', cameraLive: 'Camera live', loading: 'Loading models…',
    active: 'active', noEffects: 'No effects active.', pick: 'Pick one from the list.',
    remove: 'remove', colour: 'Colour', intensity: 'Intensity', speed: 'Speed', size: 'Size', density: 'Density', opacity: 'Opacity',
    startFirst: 'Start the camera first', photoSaved: 'Photo saved (PNG)', recSaved: 'Recording saved (WebM)',
    recording: 'Recording…', micOn: 'Microphone will be recorded', micOff: 'Microphone off',
    mirrorOn: 'Mirror on', mirrorOff: 'Mirror off', perfOn: 'Performance mode on - lighter tracking', perfOff: 'Performance mode off',
    fsBlocked: 'Fullscreen blocked', recUnsupported: 'Recording is not supported in this browser',
    micBlocked: 'Mic blocked - recording video only', cameraBusy: 'The camera is busy in another app. Close it and try again.',
    denied: 'Camera permission was denied. Allow camera access for this site, then press Start camera again.',
    noCam: 'No camera matches this resolution. Pick a different one in the Resolution menu.',
    noApi: 'This browser has no camera API. Use Chrome, Edge or Safari.',
    https: 'Browsers only allow the camera on HTTPS. Open this page over https://.',
    All: 'All', Camera: 'Camera', Tracking: 'Tracking', Face: 'Face', Hands: 'Hands', Motion: 'Motion',
    Particles: 'Particles', Space: 'Space', Nature: 'Nature', Background: 'Background', Digital: 'Digital', Stylize: 'Stylize'
  },
  ar: {
    camera: 'الكاميرا', resolution: 'الدقة', quality: 'الجودة',
    mirror: 'مرايا', performance: 'الأداء', full: 'ملء الشاشة', photo: 'صورة', record: 'تسجيل', mic: 'المايك',
    settings: 'إعدادات المؤثر', effects: 'المؤثرات', start: 'شغّل الكاميرا',
    intro: 'تتبع حي للوش والإيدين والجسم مع مؤثرات تتشتغل مع بعض. كل حاجة جوه المتصفح، مفيش رفع ولا حساب.',
    search: 'ابحث عن مؤثر…', hints: 'تشغيل · صورة · تسجيل',
    cameraOff: 'الكاميرا متوقفة', cameraLive: 'الكاميرا شغالة', loading: 'بيحمّل الموديل…',
    active: 'شغال', noEffects: 'مفيش مؤثر شغال.', pick: 'اختار مؤثر من القايمة.',
    remove: 'شيل', colour: 'اللون', intensity: 'الشدة', speed: 'السرعة', size: 'الحجم', density: 'الكثافة', opacity: 'الشفافية',
    startFirst: 'شغّل الكاميرا الأول', photoSaved: 'الصورة اتحفظت (PNG)', recSaved: 'التسجيل اتحفظ (WebM)',
    recording: 'بيسجل…', micOn: 'المايك هيتسجل مع الفيديو', micOff: 'المايك مقفول',
    mirrorOn: 'المرايا شغالة', mirrorOff: 'المرايا مقفولة', perfOn: 'وضع الأداء شغال - تتبع أخف', perfOff: 'وضع الأداء مقفول',
    fsBlocked: 'المتصفح رفض ملء الشاشة', recUnsupported: 'التسجيل مش مدعوم في المتصفح ده',
    micBlocked: 'المايك مرفوض - هيسجل فيديو بس', cameraBusy: 'الكاميرا مشغولة بتطبيق تاني. اقفله وجرب تاني.',
    denied: 'الصلاحية مرفوضة. اسمح بالكاميرا للموقع ده واضغط شغّل الكاميرا تاني.',
    noCam: 'مفيش كاميرا بالدقة دي. اختار دقة تانية من القايمة.',
    noApi: 'المتصفح ده مش بيدعم الكاميرا. جرّب Chrome أو Edge أو Safari.',
    https: 'الكاميرا بتشتغل على HTTPS بس. افتح الصفحة من لينك https.',
    All: 'الكل', Camera: 'كاميرا', Tracking: 'تتبع', Face: 'وش', Hands: 'إيد', Motion: 'حركة',
    Particles: 'جزيئات', Space: 'فضاء', Nature: 'طبيعة', Background: 'خلفية', Digital: 'رقمي', Stylize: 'ستايل'
  }
};

let lang = (typeof localStorage !== 'undefined' && localStorage.getItem('vsfx-lang')) || 'en';

export function getLang() { return lang; }
export function t(k) { return (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k; }
export function isRTL() { return lang === 'ar'; }

export function applyLang(next) {
  if (next) { lang = next; try { localStorage.setItem('vsfx-lang', lang); } catch (e) {} }
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    el.textContent = t(k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
  });
}
