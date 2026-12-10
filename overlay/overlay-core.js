/**
 * AutoDarts+ Streamer Overlay – shared core
 *
 * This ONE file is used by
 *   - the Overlay-Editor window (streamer.html)  -> live preview
 *   - the OBS page (overlay/index.html)          -> the real overlay
 * so what you see in the editor is exactly what OBS shows.
 *
 * No innerHTML anywhere: everything is built with createElement /
 * createElementNS + textContent, and every config value coming from
 * storage or from the network is validated by normalizeConfig().
 */


export const OVERLAY_BUILD = '1.7.1';
const BRAND_LOGO = 'data:image/png;base64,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';

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;
export const CONFIG_VERSION = 2;

const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const SVG_NS = 'http://www.w3.org/2000/svg';

export const FONTS = {
  inter:       "system-ui,'Segoe UI',Roboto,Arial,sans-serif",
  arial:       "Arial,Helvetica,sans-serif",
  arialBlack:  "'Arial Black','Arial Bold',Gadget,sans-serif",
  impact:      "Impact,'Arial Narrow Bold',Haettenschweiler,sans-serif",
  verdana:     "Verdana,Geneva,sans-serif",
  tahoma:      "Tahoma,Geneva,sans-serif",
  trebuchet:   "'Trebuchet MS','Segoe UI',sans-serif",
  segoe:       "'Segoe UI',Frutiger,'Helvetica Neue',sans-serif",
  bahnschrift: "Bahnschrift,'DIN Alternate','Franklin Gothic Medium',sans-serif",
  franklin:    "'Franklin Gothic Medium','Arial Narrow',sans-serif",
  lucida:      "'Lucida Sans Unicode','Lucida Grande',sans-serif",
  georgia:     "Georgia,'Times New Roman',serif",
  times:       "'Times New Roman',Times,serif",
  palatino:    "'Palatino Linotype','Book Antiqua',Palatino,serif",
  garamond:    "Garamond,'Palatino Linotype',serif",
  courier:     "'Courier New',Courier,monospace",
  consolas:    "Consolas,'Lucida Console',monospace",
  mono:        "ui-monospace,Consolas,'Courier New',monospace",
  comic:       "'Comic Sans MS','Comic Neue',cursive",
  brush:       "'Brush Script MT','Segoe Script',cursive",
};
export const FONT_LABELS = {
  inter: 'System (Standard)', arial: 'Arial', arialBlack: 'Arial Black', impact: 'Impact', verdana: 'Verdana', tahoma: 'Tahoma',
  trebuchet: 'Trebuchet MS', segoe: 'Segoe UI', bahnschrift: 'Bahnschrift (DIN)', franklin: 'Franklin Gothic', lucida: 'Lucida Sans',
  georgia: 'Georgia', times: 'Times New Roman', palatino: 'Palatino', garamond: 'Garamond', courier: 'Courier New', consolas: 'Consolas',
  mono: 'Monospace', comic: 'Comic Sans', brush: 'Brush Script',
};
const FONT_NAME_RE = /^[A-Za-z0-9 _-]{1,40}$/;
const FONT_DATA_RE = /^data:(?:font\/(?:woff2?|ttf|otf|sfnt)|application\/(?:font-woff2?|x-font-ttf|x-font-otf|font-sfnt|octet-stream));base64,[A-Za-z0-9+/=]+$/;
export const MAX_FONTS = 3;
export const MAX_FONT_BYTES = 900000;
export function isSafeFontData(v) { return typeof v === 'string' && v.length <= MAX_FONT_BYTES * 1.4 && FONT_DATA_RE.test(v); }
export function fontCss(v) {
  if (typeof v === 'string' && v.startsWith('f:') && FONT_NAME_RE.test(v.slice(2))) return "'" + v.slice(2) + "'," + FONTS.inter;
  return FONTS[v] || FONTS.inter;
}
const loadedFonts = new Map();
function registerFonts(list, onLoad) {
  if (typeof FontFace === 'undefined' || !document.fonts) return;
  (list || []).forEach((f) => {
    const key = f.name + ':' + f.data.length;
    if (loadedFonts.has(key)) return;
    loadedFonts.set(key, true);
    try {
      const ff = new FontFace(f.name, 'url(' + f.data + ')');
      ff.load().then(() => { document.fonts.add(ff); if (onLoad) onLoad(); }).catch(() => {});
    } catch (e) { /* ignore bad font */ }
  });
}


// ---------------------------------------------------------------------------
// Object types + property schema (drives the editor's property panel)
//   t: bool | number | range | select | color | text | textarea | url | font
//   when: { prop: value } -> field only shown in the editor while that holds
// ---------------------------------------------------------------------------
const COMMON = [
  { k: 'showWhen', t: 'select', def: 'always', opts: ['always', 'inMatch'] },
  { k: 'animEnter', t: 'select', def: 'fade', opts: ['none', 'fade', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'zoom'] },
];
export const ANIM_SCORE = ['none', 'slide', 'slideDown', 'fade', 'zoom', 'flip', 'blur', 'count', 'drop'];
export const ANIM_DART = ['none', 'pop', 'slide', 'drop', 'flip', 'fade', 'zoom', 'bounce'];
const ANIMS = [
  { k: 'animScore', t: 'select', def: 'slide', opts: ANIM_SCORE },
  { k: 'animDarts', t: 'select', def: 'pop', opts: ANIM_DART },
  { k: 'animSpeed', t: 'range', def: 100, min: 30, max: 300, step: 5 },
];

const CARD_PROPS = [
  { k: 'layout', t: 'select', def: 'card', opts: ['card', 'row'] },
  { k: 'autoScale', t: 'bool', def: true },
  { k: 'showAvatar', t: 'bool', def: true },
  { k: 'showName', t: 'bool', def: true },
  { k: 'showScore', t: 'bool', def: true },
  { k: 'showLegs', t: 'bool', def: true },
  { k: 'showSets', t: 'bool', def: false },
  { k: 'showDarts', t: 'bool', def: true },
  { k: 'showLastScore', t: 'bool', def: true },
  { k: 'showAverage', t: 'bool', def: true },
  { k: 'showFirst9', t: 'bool', def: true },
  { k: 'showCheckout', t: 'bool', def: true },
  { k: 'showCheckoutHint', t: 'bool', def: true },
  { k: 'hintWho', t: 'select', def: 'all', opts: ['all', 'throwing'], when: { showCheckoutHint: true } },
  { k: 'hintColor', t: 'color', def: '#fbbf24', when: { showCheckoutHint: true } },
  { k: 'showThrowing', t: 'bool', def: true },
  { k: 'frameStyle', t: 'select', def: 'glow', opts: ['solid', 'glow', 'pulse', 'rotate'], when: { showThrowing: true } },
  { k: 'frameWidth', t: 'range', def: 4, min: 1, max: 14, step: 1, when: { showThrowing: true } },
  { k: 'activeColor', t: 'color', def: '#22d3ee', when: { showThrowing: true } },
  { k: 'dimInactive', t: 'range', def: 0, min: 0, max: 75, step: 5 },
  { k: 'bgColor', t: 'color', def: '#0f172a' },
  { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
  { k: 'textColor', t: 'color', def: '#ffffff' },
  { k: 'accentColor', t: 'color', def: '#38bdf8' },
  { k: 'radius', t: 'range', def: 20, min: 0, max: 60, step: 1 },
  { k: 'fontSize', t: 'range', def: 22, min: 8, max: 80, step: 1 },
  { k: 'font', t: 'font', def: 'inter' },
  ...ANIMS,
];

const BOARD_PROPS = [
  { k: 'theme', t: 'select', def: 'classic', opts: ['classic', 'tournament', 'dark', 'neon', 'wood', 'ice', 'mono', 'sunset', 'custom'] },
  { k: 'colSingleDark', t: 'color', def: '#141414', when: { theme: 'custom' } },
  { k: 'colSingleLight', t: 'color', def: '#eadfc4', when: { theme: 'custom' } },
  { k: 'colRed', t: 'color', def: '#c8102e', when: { theme: 'custom' } },
  { k: 'colGreen', t: 'color', def: '#0a8a56', when: { theme: 'custom' } },
  { k: 'colBullOuter', t: 'color', def: '#0a8a56', when: { theme: 'custom' } },
  { k: 'colBullInner', t: 'color', def: '#c8102e', when: { theme: 'custom' } },
  { k: 'colWire', t: 'color', def: '#b8b8b8', when: { theme: 'custom' } },
  { k: 'colBg', t: 'color', def: '#0a0a0a', when: { theme: 'custom' } },
  { k: 'colNumber', t: 'color', def: '#ffffff', when: { theme: 'custom' } },
  { k: 'showBackground', t: 'bool', def: true },
  { k: 'bgOpacity', t: 'range', def: 100, min: 0, max: 100, step: 1, when: { showBackground: true } },
  { k: 'boardOpacity', t: 'range', def: 100, min: 10, max: 100, step: 1 },
  { k: 'rotation', t: 'range', def: 0, min: -180, max: 180, step: 1 },
  { k: 'wireWidth', t: 'range', def: 2, min: 0, max: 8, step: 0.5 },
  { k: 'ringBorder', t: 'range', def: 0, min: 0, max: 40, step: 1 },
  { k: 'ringBorderColor', t: 'color', def: '#ffffff', when: { ringBorder: true } },
  { k: 'glow', t: 'bool', def: false },
  { k: 'glowColor', t: 'color', def: '#38bdf8', when: { glow: true } },
  { k: 'shadow', t: 'bool', def: false },
  { k: 'showNumbers', t: 'bool', def: true },
  { k: 'numberStyle', t: 'select', def: 'plain', opts: ['plain', 'ring', 'pill'], when: { showNumbers: true } },
  { k: 'numberSize', t: 'range', def: 50, min: 20, max: 90, step: 1, when: { showNumbers: true } },
  { k: 'numberBg', t: 'color', def: '#000000', when: { showNumbers: true } },
  { k: 'numberFont', t: 'font', def: 'inter', when: { showNumbers: true } },
  { k: 'showDarts', t: 'bool', def: true },
  { k: 'markerShape', t: 'select', def: 'circle', opts: ['circle', 'ring', 'cross', 'dot'], when: { showDarts: true } },
  { k: 'markerLabel', t: 'select', def: 'index', opts: ['index', 'score', 'none'], when: { showDarts: true } },
  { k: 'markerColor', t: 'color', def: '#facc15', when: { showDarts: true } },
  { k: 'markerBorder', t: 'color', def: '#ffffff', when: { showDarts: true } },
  { k: 'markerSize', t: 'range', def: 15, min: 6, max: 40, step: 1, when: { showDarts: true } },
  { k: 'animMarker', t: 'select', def: 'pop', opts: ['none', 'pop', 'drop', 'pulse'], when: { showDarts: true } },
  { k: 'highlightHit', t: 'bool', def: false },
  { k: 'hitColor', t: 'color', def: '#facc15', when: { highlightHit: true } },
  { k: 'hitMode', t: 'select', def: 'flash', opts: ['flash', 'stay'], when: { highlightHit: true } },
  { k: 'animSpeed', t: 'range', def: 100, min: 30, max: 300, step: 5 },
];

export const TYPES = {
  playerCard: {
    size: [270, 470],
    props: [
      { k: 'seat', t: 'select', def: '1', opts: ['1', '2', '3', '4', '5', '6', '7', '8'] },
      { k: 'hideEmpty', t: 'bool', def: true },
      ...CARD_PROPS,
      ...COMMON,
    ],
  },
  playerList: {
    size: [420, 640],
    props: [
      { k: 'direction', t: 'select', def: 'column', opts: ['column', 'row'] },
      { k: 'gap', t: 'range', def: 14, min: 0, max: 80, step: 1 },
      ...CARD_PROPS,
      ...COMMON,
    ],
  },
  gameBar: {
    size: [820, 72],
    props: [
      { k: 'lines', t: 'select', def: 'one', opts: ['one', 'two'] },
      { k: 'autoScale', t: 'bool', def: true },
      { k: 'showGame', t: 'bool', def: true },
      { k: 'showMode', t: 'bool', def: true },
      { k: 'showFirstTo', t: 'bool', def: true },
      { k: 'showLeg', t: 'bool', def: true },
      { k: 'showSet', t: 'bool', def: false },
      { k: 'bgColor', t: 'color', def: '#0f172a' },
      { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
      { k: 'textColor', t: 'color', def: '#ffffff' },
      { k: 'accentColor', t: 'color', def: '#38bdf8' },
      { k: 'radius', t: 'range', def: 16, min: 0, max: 60, step: 1 },
      { k: 'fontSize', t: 'range', def: 26, min: 8, max: 120, step: 1 },
      { k: 'font', t: 'font', def: 'inter' },
      ...COMMON,
    ],
  },
  dartboard: {
    size: [330, 330],
    props: [...BOARD_PROPS, ...COMMON],
  },
  visit: {
    size: [520, 110],
    props: [
      { k: 'autoScale', t: 'bool', def: true },
      { k: 'showName', t: 'bool', def: true },
      { k: 'showTotal', t: 'bool', def: true },
      { k: 'bgColor', t: 'color', def: '#0f172a' },
      { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
      { k: 'textColor', t: 'color', def: '#ffffff' },
      { k: 'accentColor', t: 'color', def: '#38bdf8' },
      { k: 'radius', t: 'range', def: 16, min: 0, max: 60, step: 1 },
      { k: 'fontSize', t: 'range', def: 28, min: 8, max: 120, step: 1 },
      { k: 'font', t: 'font', def: 'inter' },
      ...ANIMS,
      ...COMMON,
    ],
  },
  text: {
    size: [520, 70],
    props: [
      { k: 'text', t: 'textarea', def: '{gameName}' },
      { k: 'fontSize', t: 'range', def: 40, min: 8, max: 240, step: 1 },
      { k: 'lineHeight', t: 'range', def: 115, min: 70, max: 220, step: 5 },
      { k: 'color', t: 'color', def: '#ffffff' },
      { k: 'weight', t: 'select', def: '700', opts: ['400', '600', '700', '800', '900'] },
      { k: 'align', t: 'select', def: 'center', opts: ['left', 'center', 'right'] },
      { k: 'uppercase', t: 'bool', def: false },
      { k: 'shadow', t: 'bool', def: true },
      { k: 'font', t: 'font', def: 'inter' },
      { k: 'bgColor', t: 'color', def: '#000000' },
      { k: 'bgOpacity', t: 'range', def: 0, min: 0, max: 100, step: 1 },
      { k: 'radius', t: 'range', def: 0, min: 0, max: 60, step: 1 },
      ...COMMON,
    ],
  },
  image: {
    size: [300, 150],
    props: [
      { k: 'src', t: 'url', def: '' },
      { k: 'fit', t: 'select', def: 'contain', opts: ['contain', 'cover', 'fill'] },
      { k: 'radius', t: 'range', def: 0, min: 0, max: 100, step: 1 },
      { k: 'opacity', t: 'range', def: 100, min: 0, max: 100, step: 1 },
      ...COMMON,
    ],
  },
  box: {
    size: [400, 200],
    props: [
      { k: 'color', t: 'color', def: '#0f172a' },
      { k: 'radius', t: 'range', def: 18, min: 0, max: 100, step: 1 },
      { k: 'borderWidth', t: 'range', def: 0, min: 0, max: 20, step: 1 },
      { k: 'borderColor', t: 'color', def: '#38bdf8' },
      { k: 'opacity', t: 'range', def: 100, min: 0, max: 100, step: 1 },
      ...COMMON,
    ],
  },
  winFx: {
    size: [900, 420],
    props: [
      { k: 'fxStyle', t: 'select', def: 'burst', opts: ['burst', 'letters', 'banner', 'rings', 'confetti', 'flash'] },
      { k: 'trigger', t: 'select', def: 'both', opts: ['both', 'leg', 'match'] },
      { k: 'textLeg', t: 'text', def: 'GAME SHOT' },
      { k: 'textMatch', t: 'text', def: 'GAME SHOT AND THE MATCH' },
      { k: 'showName', t: 'bool', def: true },
      { k: 'duration', t: 'range', def: 2.8, min: 1.5, max: 8, step: 0.1 },
      { k: 'animSpeed', t: 'range', def: 100, min: 50, max: 200, step: 5 },
      { k: 'fxColor1', t: 'color', def: '#facc15' },
      { k: 'fxColor2', t: 'color', def: '#22d3ee' },
      { k: 'color', t: 'color', def: '#ffffff' },
      { k: 'fontSize', t: 'range', def: 96, min: 20, max: 260, step: 1 },
      { k: 'font', t: 'font', def: 'impact' },
      { k: 'showWhen', t: 'select', def: 'always', opts: ['always', 'inMatch'] },
    ],
  },
};

export const TYPE_ORDER = ['playerCard', 'playerList', 'gameBar', 'dartboard', 'visit', 'text', 'winFx', 'image', 'box'];

// Tokens that can be used in "text" objects
export const TOKENS = ['gameName', 'mode', 'firstTo', 'game', 'leg', 'set', 'legsToWin', 'setsToWin',
  'p1', 'p2', 's1', 's2', 'l1', 'l2', 'a1', 'a2', 'thrower'];

// ---------------------------------------------------------------------------
// Validation / defaults
// ---------------------------------------------------------------------------
const clamp = (v, lo, hi, d) => {
  v = Number(v);
  if (!Number.isFinite(v)) return d;
  return Math.min(hi, Math.max(lo, v));
};

export function isSafeImageSrc(v) {
  if (typeof v !== 'string') return false;
  if (v.length > 900000) return false;
  if (/^https:\/\/[^\s"'<>]+$/i.test(v)) return true;
  return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v);
}

function normProps(type, raw) {
  const out = {};
  const src = raw && typeof raw === 'object' ? raw : {};
  // old layouts: theme names that no longer exist fall back to the default
  for (const p of TYPES[type].props) {
    const v = src[p.k];
    switch (p.t) {
      case 'bool': out[p.k] = typeof v === 'boolean' ? v : p.def; break;
      case 'number':
      case 'range': out[p.k] = clamp(v, p.min, p.max, p.def); break;
      case 'select': out[p.k] = p.opts.includes(String(v)) ? String(v) : p.def; break;
      case 'font': out[p.k] = typeof v === 'string' && (FONTS[v] || (v.startsWith('f:') && FONT_NAME_RE.test(v.slice(2)))) ? v : p.def; break;
      case 'color': out[p.k] = typeof v === 'string' && COLOR_RE.test(v) ? v : p.def; break;
      case 'textarea': out[p.k] = typeof v === 'string' ? v.slice(0, 600) : p.def; break;
      case 'url': out[p.k] = isSafeImageSrc(v) ? v : ''; break;
      default: out[p.k] = typeof v === 'string' ? v.slice(0, 200) : p.def;
    }
  }
  return out;
}

export function newId() {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return 'o' + a[0].toString(36) + a[1].toString(36);
}

export function defaultProps(type) {
  return normProps(type, {});
}

export function createObject(type, overrides = {}) {
  const [w, h] = TYPES[type].size;
  return {
    id: newId(), type, name: '', x: 100, y: 100, w, h, visible: true,
    props: defaultProps(type), ...overrides,
  };
}

export const BRAND_POS = ['bl', 'br', 'tl', 'tr'];

/* The word for "advertisement" shown above the logo, in many languages
   (legally/visually it must read as "ad" in the viewers' own language). */
export const AD_LABELS = {
  en: 'ADVERTISEMENT', de: 'WERBUNG', nl: 'ADVERTENTIE', fr: 'PUBLICITÉ', es: 'PUBLICIDAD', it: 'PUBBLICITÀ',
  pt: 'PUBLICIDADE', pl: 'REKLAMA', cs: 'REKLAMA', sk: 'REKLAMA', sl: 'OGLAS', hr: 'REKLAMA', sr: 'REKLAMA',
  bs: 'REKLAMA', hu: 'HIRDETÉS', ro: 'PUBLICITATE', bg: 'РЕКЛАМА', ru: 'РЕКЛАМА', uk: 'РЕКЛАМА',
  el: 'ΔΙΑΦΗΜΙΣΗ', tr: 'REKLAM', sv: 'ANNONS', da: 'ANNONCE', no: 'REKLAME', nb: 'REKLAME', fi: 'MAINOS',
  is: 'AUGLÝSING', et: 'REKLAAM', lv: 'REKLĀMA', lt: 'REKLAMA', ca: 'PUBLICITAT', sq: 'REKLAMË',
  ga: 'FOGHRAÍOCHT', mt: 'PUBBLIĊITÀ', lb: 'ReKLAMM', af: 'ADVERTENSIE',
  ja: '広告', zh: '广告', ko: '광고', ar: 'إعلان', he: 'פרסומת', fa: 'تبلیغات', hi: 'विज्ञापन',
  th: 'โฆษณา', vi: 'QUẢNG CÁO', id: 'IKLAN', ms: 'IKLAN',
};
export const AD_LANG_CODES = Object.keys(AD_LABELS);
/** language code (e.g. "de", "de-AT", "pt_BR") -> supported ad-label code or null */
export function adLangFor(code) {
  const c = String(code || '').toLowerCase().replace('_', '-').split('-')[0];
  return AD_LABELS[c] ? c : null;
}

export function normalizeConfig(cfg) {
  const out = {
    version: CONFIG_VERSION, branding: !(cfg && cfg.branding === false),
    brandingPos: cfg && BRAND_POS.includes(cfg.brandingPos) ? cfg.brandingPos : 'bl',
    brandingLang: cfg && AD_LABELS[cfg.brandingLang] ? cfg.brandingLang : 'auto',
    fonts: [], objects: [],
  };
  if (cfg && Array.isArray(cfg.fonts)) {
    for (const f of cfg.fonts.slice(0, MAX_FONTS)) {
      if (f && typeof f.name === 'string' && FONT_NAME_RE.test(f.name) && isSafeFontData(f.data)) out.fonts.push({ name: f.name, data: f.data });
    }
  }
  const list = cfg && Array.isArray(cfg.objects) ? cfg.objects.slice(0, 60) : [];
  const seen = new Set();
  for (const o of list) {
    if (!o || typeof o !== 'object' || !TYPES[o.type]) continue;
    let id = typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : newId();
    if (seen.has(id)) id = newId();
    seen.add(id);
    out.objects.push({
      id, type: o.type,
      name: typeof o.name === 'string' ? o.name.slice(0, 60) : '',
      x: Math.round(clamp(o.x, -4000, 6000, 0)),
      y: Math.round(clamp(o.y, -4000, 6000, 0)),
      w: Math.round(clamp(o.w, 10, 6000, TYPES[o.type].size[0])),
      h: Math.round(clamp(o.h, 10, 6000, TYPES[o.type].size[1])),
      visible: o.visible !== false,
      props: normProps(o.type, o.props),
    });
  }
  return out;
}

export function defaultConfig() {
  const o = (type, x, y, w, h, props = {}, name = '') => {
    const base = createObject(type, { x, y, w, h, name });
    base.props = normProps(type, { ...base.props, ...props });
    return base;
  };
  return normalizeConfig({
    objects: [
      o('gameBar', 550, 24, 820, 72),
      o('playerCard', 1010, 590, 270, 470, { seat: '1' }),
      o('playerCard', 1290, 590, 270, 470, { seat: '2' }),
      o('dartboard', 1580, 640, 320, 320),
      o('winFx', 510, 330, 900, 420),
    ],
  });
}

// ---------------------------------------------------------------------------
// Live-state helpers
// ---------------------------------------------------------------------------
export function emptyState() {
  return {
    v: 1, active: false, matchId: '', variant: '', game: '', base: 0, inMode: '', outMode: '',
    leg: 0, set: 0, legsToWin: 0, setsToWin: 0, finished: false, players: [], visit: null,
  };
}

export function demoState() {
  return {
    v: 1, active: true, matchId: 'demo', variant: 'X01', game: 'X01 501 · SI-DO · First to 3 Legs',
    base: 501, inMode: 'S', outMode: 'D', leg: 2, set: 1, legsToWin: 3, setsToWin: 0, finished: false,
    players: [
      { name: 'Timexo', avatar: '', remaining: 141, legs: 1, sets: 0, avg: 68.42, first9: 74.1, checkout: 33.3,
        last: 117, lastDarts: ['T20', 'T19'], lastBusted: false, throwing: true, winner: false },
      { name: 'Mia', avatar: '', remaining: 34, legs: 1, sets: 0, avg: 54.17, first9: 61.8, checkout: 12.5,
        last: 45, lastDarts: ['15', '15', '15'], throwing: false, winner: false },
    ],
    visit: { seat: 0, name: 'Timexo', darts: [
      { l: 'T20', p: 60, x: 0.03, y: 0.7 }, { l: 'T19', p: 57, x: 0.17, y: -0.68 },
    ], total: 117, busted: false },
  };
}

function seatPlayer(state, seat) {
  return (state && state.players && state.players[seat - 1]) || null;
}

const MODE_LABEL = { S: 'SI', D: 'DI', M: 'MI', O: 'OI' };
const OUT_LABEL = { S: 'SO', D: 'DO', M: 'MO', O: 'OO' };
function gameName(st) {
  if (st.variant === 'X01' && st.base) return 'X01 ' + st.base;
  if (st.variant) return st.variant;
  return String(st.game || '').split(' · ')[0] || '';
}
function modeText(st) {
  if (st.variant && st.variant !== 'X01') return '';
  const a = MODE_LABEL[st.inMode], b = OUT_LABEL[st.outMode];
  return [a, b].filter(Boolean).join('-');
}
function firstToParts(st, tr) {
  const out = [];
  if (st.legsToWin) out.push(tr('firstTo') + ' ' + st.legsToWin + ' ' + (st.legsToWin === 1 ? tr('legW') : tr('legsW')));
  if (st.setsToWin) out.push(tr('firstTo') + ' ' + st.setsToWin + ' ' + (st.setsToWin === 1 ? tr('setW') : tr('setsW')));
  return out;
}

function fillTokens(str, st, tr) {
  const p1 = seatPlayer(st, 1), p2 = seatPlayer(st, 2);
  const thrower = (st.players || []).find(p => p.throwing);
  const f = (v) => (v == null ? '' : String(v));
  const map = {
    game: st.game, gameName: gameName(st), variant: st.variant, base: st.base || '', mode: modeText(st),
    firstTo: firstToParts(st, tr).join(' · '),
    leg: st.leg || '', set: st.set || '', legsToWin: st.legsToWin || '', setsToWin: st.setsToWin || '',
    p1: p1 && p1.name, p2: p2 && p2.name, s1: p1 && p1.remaining, s2: p2 && p2.remaining,
    l1: p1 && p1.legs, l2: p2 && p2.legs,
    a1: p1 && Number.isFinite(p1.avg) ? p1.avg.toFixed(2) : '', a2: p2 && Number.isFinite(p2.avg) ? p2.avg.toFixed(2) : '',
    thrower: thrower && thrower.name,
  };
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (k in map ? f(map[k]) : m));
}

// ---------------------------------------------------------------------------
// Checkout suggestions ("34 left -> D17")
// ---------------------------------------------------------------------------
const CO_OPTS = (() => {
  const a = [];
  for (let n = 1; n <= 20; n++) { a.push({ l: String(n), p: n, m: 1, n }); a.push({ l: 'D' + n, p: 2 * n, m: 2, n }); a.push({ l: 'T' + n, p: 3 * n, m: 3, n }); }
  a.push({ l: '25', p: 25, m: 1, n: 25 }); a.push({ l: 'BULL', p: 50, m: 2, n: 25 });
  return a;
})();
const RANK_MID = ['T20', 'T19', 'T18', 'T17', 'T16', 'T15', 'T14', 'T13', 'T12', 'T11', 'T10', '20', '19', '18', '17', '16', '15', '14', '13', '12', '11', '10', 'BULL', '25'];
const RANK_FIN = ['D20', 'D16', 'D8', 'D10', 'D18', 'D12', 'D4', 'D6', 'D14', 'D2', 'D1', 'D3', 'D5', 'D7', 'D9', 'D11', 'D13', 'D15', 'D17', 'D19', 'BULL'];
const rankOf = (list, l) => { const i = list.indexOf(l); return i < 0 ? 40 : i; };
const coCache = new Map();

/** Best finish for `rem` with at most `darts` darts. outMode: D (double), M (master), S/O (any). Returns array of labels or null. */
export function checkoutRoute(rem, darts, outMode) {
  rem = Math.round(Number(rem)); darts = Math.min(3, Math.max(0, Math.round(Number(darts))));
  if (!Number.isFinite(rem) || rem < 1 || rem > 180 || darts < 1) return null;
  const mode = outMode === 'D' || outMode === 'M' ? outMode : 'S';
  const key = rem + '|' + darts + '|' + mode;
  if (coCache.has(key)) return coCache.get(key);
  const finOk = (o) => (mode === 'D' ? o.m === 2 : mode === 'M' ? o.m >= 2 : true);
  const fins = CO_OPTS.filter(finOk);
  let best = null;
  const consider = (seq, cost) => { if (!best || seq.length < best.seq.length || (seq.length === best.seq.length && cost < best.cost)) best = { seq, cost }; };
  for (const f of fins) if (f.p === rem) consider([f.l], rankOf(RANK_FIN, f.l) * 1.5);
  if (!best && darts >= 2) {
    for (const a of CO_OPTS) {
      const r1 = rem - a.p; if (r1 < 1) continue;
      for (const f of fins) if (f.p === r1) consider([a.l, f.l], rankOf(RANK_MID, a.l) + rankOf(RANK_FIN, f.l) * 1.5);
    }
  }
  if (!best && darts >= 3) {
    for (const a of CO_OPTS) {
      const r1 = rem - a.p; if (r1 < 2) continue;
      for (const b of CO_OPTS) {
        const r2 = r1 - b.p; if (r2 < 1) continue;
        for (const f of fins) if (f.p === r2) consider([a.l, b.l, f.l], rankOf(RANK_MID, a.l) + rankOf(RANK_MID, b.l) + rankOf(RANK_FIN, f.l) * 1.5);
      }
    }
  }
  const res = best ? best.seq.map(l => (l === 'BULL' ? 'Bull' : l)) : null;
  coCache.set(key, res);
  return res;
}

// ---------------------------------------------------------------------------
// DOM helpers (no innerHTML)
// ---------------------------------------------------------------------------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = String(text);
  return e;
}
function sv(tag, attrs) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  return e;
}
function rgba(hex, pct) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${(pct / 100).toFixed(3)})`;
}
const fmtNum = (v, d = 2) => (Number.isFinite(v) ? Number(v).toFixed(d) : '–');
const durOf = (p) => Math.round(480 / (clamp(p && p.animSpeed, 30, 300, 100) / 100));

/** A text slot whose value animates when it changes (old value leaves, new one enters). */
function makeRoll(cls) {
  const wrap = el('span', 'ado-roll' + (cls ? ' ' + cls : ''));
  const mk = (t) => el('span', 'ado-roll-i', t);
  const r = { el: wrap, text: null, timer: 0, raf: 0 };
  r.set = function (text, anim, dur) {
    text = String(text);
    if (text === r.text) return;
    const prev = r.text; r.text = text;
    clearTimeout(r.timer); cancelAnimationFrame(r.raf);
    wrap.style.overflow = 'visible';
    while (wrap.children.length > 1) wrap.firstChild.remove();
    if (prev === null || !anim || anim === 'none') { wrap.replaceChildren(mk(text)); return; }
    const a = Number(prev), b = Number(text);
    if (anim === 'count' && Number.isFinite(a) && Number.isFinite(b) && prev !== '' && text !== '') {
      const node = wrap.firstChild || mk(text); if (!wrap.firstChild) wrap.appendChild(node);
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / (dur * 1.6));
        const e = 1 - Math.pow(1 - k, 3);
        node.textContent = String(Math.round(a + (b - a) * e));
        if (k < 1) r.raf = requestAnimationFrame(step); else node.textContent = text;
      };
      r.raf = requestAnimationFrame(step);
      return;
    }
    const name = anim === 'count' ? 'fade' : anim;
    const old = wrap.lastChild;
    const nw = mk(text);
    wrap.style.setProperty('--d', dur + 'ms');
    if (old) old.className = 'ado-roll-i ado-out-' + name;
    nw.className = 'ado-roll-i ado-in-' + name;
    wrap.appendChild(nw);
    if (name === 'slide' || name === 'slideDown' || name === 'drop') wrap.style.overflow = 'hidden';
    r.timer = setTimeout(() => { if (old && old.parentNode) old.remove(); nw.className = 'ado-roll-i'; wrap.style.overflow = 'visible'; }, dur + 80);
  };
  return r;
}

// ---------------------------------------------------------------------------
// Dartboard
// ---------------------------------------------------------------------------
const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const BOARD_THEMES = {
  classic:    { bg: '#0a0a0a', dark: '#141414', light: '#eadfc4', red: '#c8102e', green: '#0a8a56', bullO: '#0a8a56', bullI: '#c8102e', wire: '#b8b8b8', num: '#ffffff' },
  tournament: { bg: '#0d1117', dark: '#10161d', light: '#f2e9d0', red: '#e63946', green: '#2a9d8f', bullO: '#2a9d8f', bullI: '#e63946', wire: '#d6d6d6', num: '#f8fafc' },
  dark:       { bg: '#05070d', dark: '#1e293b', light: '#334155', red: '#7f1d1d', green: '#14532d', bullO: '#14532d', bullI: '#7f1d1d', wire: '#64748b', num: '#e2e8f0' },
  neon:       { bg: '#050816', dark: '#0b1020', light: '#1b2547', red: '#ff2d6f', green: '#19f2a6', bullO: '#19f2a6', bullI: '#ff2d6f', wire: '#7c8cff', num: '#a5b4fc' },
  wood:       { bg: '#3b2412', dark: '#4a2f19', light: '#d8b27a', red: '#8c2f1b', green: '#2f5d34', bullO: '#2f5d34', bullI: '#8c2f1b', wire: '#c9a36b', num: '#f5e6c8' },
  ice:        { bg: '#0b1f33', dark: '#12324f', light: '#cfe8ff', red: '#2563eb', green: '#06b6d4', bullO: '#06b6d4', bullI: '#2563eb', wire: '#e0f2fe', num: '#e0f2fe' },
  mono:       { bg: '#0b0b0b', dark: '#1f1f1f', light: '#d9d9d9', red: '#5a5a5a', green: '#9b9b9b', bullO: '#9b9b9b', bullI: '#5a5a5a', wire: '#ffffff', num: '#ffffff' },
  sunset:     { bg: '#1a0b2e', dark: '#2d1b4e', light: '#ffd9a8', red: '#ff4d6d', green: '#ff9e00', bullO: '#ff9e00', bullI: '#ff4d6d', wire: '#ffc8dd', num: '#ffd9a8' },
};
const R = { bullIn: 14.9, bullOut: 37.4, triIn: 233, triOut: 251.8, dblIn: 381, dblOut: 400 };

function boardTheme(p) {
  if (p.theme === 'custom') {
    return { bg: p.colBg, dark: p.colSingleDark, light: p.colSingleLight, red: p.colRed, green: p.colGreen,
      bullO: p.colBullOuter, bullI: p.colBullInner, wire: p.colWire, num: p.colNumber };
  }
  return BOARD_THEMES[p.theme] || BOARD_THEMES.classic;
}

function polar(r, deg) {
  const t = deg * Math.PI / 180;
  return [500 + r * Math.sin(t), 500 - r * Math.cos(t)];
}
function ringPath(r1, r2, a1, a2) {
  const [x1, y1] = polar(r2, a1), [x2, y2] = polar(r2, a2), [x3, y3] = polar(r1, a2), [x4, y4] = polar(r1, a1);
  const f = (n) => n.toFixed(2);
  return `M${f(x1)} ${f(y1)}A${r2} ${r2} 0 0 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r1} ${r1} 0 0 0 ${f(x4)} ${f(y4)}Z`;
}
function discPath(r1, r2) {
  const c = (r) => `M${500 - r} 500a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return c(r2) + (r1 > 0 ? c(r1) : '');
}
/** SVG path of the segment a dart hit (null for a miss / unknown label). */
function hitPath(d) {
  if (!d || !d.l || d.l === 'MISS') return null;
  if (d.l === 'BULL') return discPath(0, R.bullIn);
  if (d.l === '25') return discPath(R.bullIn, R.bullOut);
  const m = /^([DT]?)(\d{1,2})$/.exec(d.l);
  if (!m) return null;
  const idx = BOARD_ORDER.indexOf(Number(m[2]));
  if (idx < 0) return null;
  const a1 = idx * 18 - 9, a2 = idx * 18 + 9;
  if (m[1] === 'D') return ringPath(R.dblIn, R.dblOut, a1, a2);
  if (m[1] === 'T') return ringPath(R.triIn, R.triOut, a1, a2);
  const rr = Number.isFinite(d.x) && Number.isFinite(d.y) ? Math.hypot(d.x, d.y) * R.dblOut : 0;
  return rr > (R.triIn + R.triOut) / 2 ? ringPath(R.triOut, R.dblIn, a1, a2) : ringPath(R.bullOut, R.triIn, a1, a2);
}

/** Board coordinates ({x,y}, 1 = outer edge of the double ring) for a dart label – used by the editor's demo throws. */
export function dartCoords(label) {
  if (label === 'BULL') return { x: 0, y: 0 };
  if (label === '25') return { x: 0.07, y: 0.05 };
  const m = /^([DT]?)(\d{1,2})$/.exec(String(label));
  if (!m) return { x: 1.3, y: 0 };
  const i = BOARD_ORDER.indexOf(Number(m[2]));
  const r = (m[1] === 'D' ? 0.975 : m[1] === 'T' ? 0.606 : 0.79) + (Math.random() - 0.5) * 0.03;
  const a = (i * 18 + (Math.random() - 0.5) * 10) * Math.PI / 180;
  return { x: +(r * Math.sin(a)).toFixed(3), y: +(r * Math.cos(a)).toFixed(3) };
}

/** Builds the board once; setDarts() updates the dart markers / hit highlight (with animation). */
export function makeBoard(props) {
  const th = boardTheme(props);
  const svg = sv('svg', { viewBox: '0 0 1000 1000', width: '100%', height: '100%' });
  svg.style.display = 'block';
  svg.style.overflow = 'visible';
  svg.style.opacity = String(props.boardOpacity / 100);
  const fx = [];
  if (props.glow) fx.push('drop-shadow(0 0 18px ' + props.glowColor + ')');
  if (props.shadow) fx.push('drop-shadow(0 10px 14px rgba(0,0,0,.65))');
  if (fx.length) svg.style.filter = fx.join(' ');
  const rot = sv('g', props.rotation ? { transform: 'rotate(' + props.rotation + ' 500 500)' } : {});
  svg.appendChild(rot);
  if (props.showBackground) rot.appendChild(sv('circle', { cx: 500, cy: 500, r: 490, fill: th.bg, 'fill-opacity': props.bgOpacity / 100 }));
  if (props.showNumbers && props.numberStyle === 'ring') {
    rot.appendChild(sv('circle', { cx: 500, cy: 500, r: 445, fill: 'none', stroke: props.numberBg, 'stroke-width': 90, 'stroke-opacity': 0.9 }));
  }
  const wire = props.wireWidth;
  BOARD_ORDER.forEach((num, i) => {
    const a1 = i * 18 - 9, a2 = i * 18 + 9;
    const even = i % 2 === 0;
    const single = even ? th.dark : th.light;
    const ring = even ? th.red : th.green;
    const rings = [[R.bullOut, R.triIn, single], [R.triIn, R.triOut, ring], [R.triOut, R.dblIn, single], [R.dblIn, R.dblOut, ring]];
    for (const [r1, r2, fill] of rings) {
      const attrs = { d: ringPath(r1, r2, a1, a2), fill };
      if (wire > 0) { attrs.stroke = th.wire; attrs['stroke-width'] = wire; }
      rot.appendChild(sv('path', attrs));
    }
  });
  const bw = wire > 0 ? { stroke: th.wire, 'stroke-width': wire } : {};
  rot.appendChild(sv('circle', { cx: 500, cy: 500, r: R.bullOut, fill: th.bullO, ...bw }));
  rot.appendChild(sv('circle', { cx: 500, cy: 500, r: R.bullIn, fill: th.bullI, ...bw }));
  if (props.ringBorder > 0) {
    const w = props.ringBorder * 2;
    rot.appendChild(sv('circle', { cx: 500, cy: 500, r: R.dblOut + w / 2 - 0.5, fill: 'none', stroke: props.ringBorderColor, 'stroke-width': w }));
  }
  if (props.showNumbers) {
    BOARD_ORDER.forEach((num, i) => {
      const [tx, ty] = polar(446, i * 18);
      if (props.numberStyle === 'pill') rot.appendChild(sv('circle', { cx: tx.toFixed(1), cy: ty.toFixed(1), r: (props.numberSize * 0.72).toFixed(1), fill: props.numberBg, 'fill-opacity': 0.9 }));
      const t = sv('text', { x: tx.toFixed(1), y: ty.toFixed(1), fill: th.num, 'font-size': props.numberSize, 'font-weight': 800,
        'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': fontCss(props.numberFont) });
      if (props.rotation) t.setAttribute('transform', 'rotate(' + (-props.rotation) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')');
      t.textContent = String(num);
      rot.appendChild(t);
    });
  }
  const hitG = sv('g', {});
  const pinG = sv('g', {});
  rot.appendChild(hitG); rot.appendChild(pinG);
  const dur = Math.round(520 / (props.animSpeed / 100));
  svg.style.setProperty('--d', dur + 'ms');

  let sig = '', prev = [];
  const api = {
    svg,
    setDarts(darts) {
      const list = props.showDarts || props.highlightHit ? (Array.isArray(darts) ? darts.slice(0, 3) : []) : [];
      const s = JSON.stringify(list.map(d => [d.l, d.x, d.y]));
      if (s === sig) return;
      const old = prev; sig = s; prev = list;
      const isNew = (i) => !old[i] || old[i].l !== list[i].l || old[i].x !== list[i].x || old[i].y !== list[i].y;
      hitG.replaceChildren(); pinG.replaceChildren();
      if (props.highlightHit && list.length) {
        const last = list[list.length - 1];
        const d = hitPath(last);
        if (d) {
          const p = sv('path', { d, fill: props.hitColor, stroke: '#ffffff', 'stroke-width': 3 });
          p.setAttribute('class', 'ado-hit ado-hit-' + props.hitMode + (isNew(list.length - 1) ? ' ado-hit-new' : ''));
          hitG.appendChild(p);
        }
      }
      if (!props.showDarts) return;
      list.forEach((d, i) => {
        if (!Number.isFinite(d.x) || !Number.isFinite(d.y)) return;
        const cx = 500 + Math.max(-1.3, Math.min(1.3, d.x)) * R.dblOut;
        const cy = 500 - Math.max(-1.3, Math.min(1.3, d.y)) * R.dblOut;
        const g = sv('g', {});
        g.setAttribute('class', 'ado-pin' + (isNew(i) && props.animMarker !== 'none' ? ' ado-pin-' + props.animMarker : ''));
        const rad = props.markerSize;
        const cxs = cx.toFixed(1), cys = cy.toFixed(1);
        if (props.markerShape === 'ring') g.appendChild(sv('circle', { cx: cxs, cy: cys, r: rad, fill: 'rgba(0,0,0,.25)', stroke: props.markerColor, 'stroke-width': 6 }));
        else if (props.markerShape === 'cross') {
          [[-1, -1, 1, 1], [-1, 1, 1, -1]].forEach(([a, b, c, e]) => g.appendChild(sv('line', { x1: (cx + a * rad).toFixed(1), y1: (cy + b * rad).toFixed(1), x2: (cx + c * rad).toFixed(1), y2: (cy + e * rad).toFixed(1), stroke: props.markerBorder, 'stroke-width': 11, 'stroke-linecap': 'round' })));
          [[-1, -1, 1, 1], [-1, 1, 1, -1]].forEach(([a, b, c, e]) => g.appendChild(sv('line', { x1: (cx + a * rad).toFixed(1), y1: (cy + b * rad).toFixed(1), x2: (cx + c * rad).toFixed(1), y2: (cy + e * rad).toFixed(1), stroke: props.markerColor, 'stroke-width': 6, 'stroke-linecap': 'round' })));
        } else if (props.markerShape === 'dot') g.appendChild(sv('circle', { cx: cxs, cy: cys, r: (rad * 0.55).toFixed(1), fill: props.markerColor, stroke: props.markerBorder, 'stroke-width': 3 }));
        else g.appendChild(sv('circle', { cx: cxs, cy: cys, r: rad, fill: props.markerColor, stroke: props.markerBorder, 'stroke-width': 4 }));
        if (props.markerLabel !== 'none' && (props.markerShape === 'circle' || props.markerShape === 'ring')) {
          const t = sv('text', { x: cxs, y: cys, fill: props.markerShape === 'ring' ? props.markerColor : '#111827', 'font-size': Math.max(10, rad * (props.markerLabel === 'score' ? 0.85 : 1.1)),
            'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': FONTS.inter });
          if (props.rotation) t.setAttribute('transform', 'rotate(' + (-props.rotation) + ' ' + cxs + ' ' + cys + ')');
          t.textContent = String(props.markerLabel === 'score' ? d.p != null ? d.p : '' : i + 1);
          g.appendChild(t);
        }
        if (isNew(i) && props.animMarker === 'pulse') {
          const ping = sv('circle', { cx: cxs, cy: cys, r: rad, fill: 'none', stroke: props.markerColor, 'stroke-width': 5 });
          ping.setAttribute('class', 'ado-ping');
          g.appendChild(ping);
        }
        pinG.appendChild(g);
      });
    },
  };
  return api;
}
export function buildBoard(props, darts) {
  const b = makeBoard({ ...defaultProps('dartboard'), ...props });
  b.setDarts(darts);
  return b.svg;
}

// ---------------------------------------------------------------------------
// Content builders. Each returns { el, upd(state) } – structure is built once,
// upd() only touches what changed so animations are never interrupted.
// ---------------------------------------------------------------------------
const REF = { card: [270, 470], row: [560, 110], bar: [820, 72], visit: [520, 110] };
function autoFactor(kind, w, h) {
  const ref = REF[kind];
  const f = kind === 'bar' ? h / ref[1] : Math.min(w / ref[0], h / ref[1]);
  return Math.max(0.25, Math.min(6, f));
}

function makeChips(n, p, accent, textColor) {
  const wrap = el('div', 'ado-darts');
  const chips = [];
  for (let i = 0; i < n; i++) {
    const c = el('span', 'ado-dart');
    const r = makeRoll('ado-dart-r');
    r.set('–');
    c.appendChild(r.el);
    wrap.appendChild(c);
    chips.push({ c, r });
  }
  const dur = durOf(p);
  return {
    el: wrap,
    set(labels, busted) {
      chips.forEach((ch, i) => {
        const lab = labels[i] || '';
        ch.r.set(lab || '–', lab ? p.animDarts : 'none', dur);
        ch.c.classList.toggle('on', !!lab);
        ch.c.style.background = lab ? rgba(accent, 22) : '';
        ch.c.style.borderColor = lab ? rgba(accent, 70) : '';
        ch.c.style.color = textColor;
      });
      wrap.classList.toggle('ado-bust', !!busted);
    },
  };
}

function buildPlayerCard(p, seat, w, h, tr) {
  const kind = p.layout === 'row' ? 'row' : 'card';
  const f = p.autoScale ? autoFactor(kind, w, h) : 1;
  const root = el('div', 'ado-card ado-card-' + p.layout + ' ado-fr-' + p.frameStyle);
  root.style.fontSize = (p.fontSize * f).toFixed(2) + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  root.style.setProperty('--fc', p.activeColor);
  root.style.setProperty('--fw', (p.frameWidth * Math.max(0.6, f)).toFixed(1) + 'px');
  root.style.setProperty('--ac', p.accentColor);
  const dur = durOf(p);
  const refs = {};

  const head = el('div', 'ado-head');
  if (p.showAvatar) { refs.av = el('div', 'ado-avatar'); refs.av.style.background = rgba(p.accentColor, 25); refs.av.style.boxShadow = '0 0 0 .1em ' + rgba(p.accentColor, 60); head.appendChild(refs.av); }
  const names = el('div', 'ado-names');
  if (p.showName) { refs.name = el('div', 'ado-name'); names.appendChild(refs.name); }
  if (p.showLegs || p.showSets) {
    const pills = el('div', 'ado-pills');
    if (p.showLegs) { const pl = el('span', 'ado-pill'); pl.appendChild(el('span', null, tr('legs') + ' ')); refs.legs = makeRoll(); pl.appendChild(refs.legs.el); pills.appendChild(pl); }
    if (p.showSets) { const pl = el('span', 'ado-pill'); pl.appendChild(el('span', null, tr('sets') + ' ')); refs.sets = makeRoll(); pl.appendChild(refs.sets.el); pills.appendChild(pl); }
    names.appendChild(pills);
  }
  if (names.childNodes.length) head.appendChild(names);
  if (head.childNodes.length) root.appendChild(head);

  if (p.showScore || p.showCheckoutHint) {
    const mid = el('div', 'ado-mid');
    if (p.showScore) { refs.score = makeRoll('ado-score'); refs.score.el.style.color = p.accentColor; mid.appendChild(refs.score.el); }
    if (p.showCheckoutHint) { refs.hint = el('div', 'ado-hint'); refs.hint.style.color = p.hintColor; refs.hint.style.borderColor = rgba(p.hintColor, 55); refs.hint.style.background = rgba(p.hintColor, 14); mid.appendChild(refs.hint); }
    root.appendChild(mid);
  }
  if (p.showDarts) { refs.chips = makeChips(3, p, p.accentColor, p.textColor); root.appendChild(refs.chips.el); }
  if (p.showLastScore) { refs.last = el('div', 'ado-last'); root.appendChild(refs.last); }
  if (p.showAverage || p.showFirst9 || p.showCheckout) {
    const grid = el('div', 'ado-stats');
    const add = (key, label) => { const s = el('div', 'ado-stat'); s.appendChild(el('div', 'ado-stat-l', label)); refs[key] = el('div', 'ado-stat-v'); s.appendChild(refs[key]); grid.appendChild(s); };
    if (p.showAverage) add('avg', tr('avg'));
    if (p.showFirst9) add('f9', tr('first9'));
    if (p.showCheckout) add('co', tr('co'));
    root.appendChild(grid);
  }

  let avKey = null;
  const upd = (st) => {
    const pl = seatPlayer(st, seat);
    const name = pl ? pl.name : '—';
    if (refs.name) refs.name.textContent = name;
    if (refs.av) {
      const key = pl ? pl.avatar + '|' + pl.name : '';
      if (key !== avKey) {
        avKey = key;
        if (pl && isSafeImageSrc(pl.avatar)) {
          const img = document.createElement('img');
          img.src = pl.avatar; img.alt = ''; img.referrerPolicy = 'no-referrer';
          refs.av.replaceChildren(img);
        } else refs.av.textContent = (name || '?').trim().charAt(0).toUpperCase() || '?';
      }
    }
    if (refs.legs) refs.legs.set(pl ? pl.legs : 0, p.animScore, dur);
    if (refs.sets) refs.sets.set(pl ? pl.sets : 0, p.animScore, dur);
    if (refs.score) refs.score.set(pl ? pl.remaining : '—', p.animScore, dur);
    if (refs.hint) {
      let txt = '';
      if (pl && st.variant === 'X01' && !st.finished && pl.remaining > 0 && (p.hintWho === 'all' || pl.throwing)) {
        const used = pl.throwing && st.visit ? st.visit.darts.length : 0;
        const route = st.visit && pl.throwing && st.visit.busted ? null : checkoutRoute(pl.remaining, 3 - used, st.outMode);
        if (route) txt = route.join(' · ');
      }
      refs.hint.textContent = txt;
      refs.hint.style.visibility = txt ? 'visible' : 'hidden';
    }
    if (refs.chips) refs.chips.set(pl ? (pl.lastDarts || []) : [], pl && pl.lastBusted);
    if (refs.last) refs.last.textContent = tr('last') + ' ' + (pl && pl.last != null ? pl.last : '–');
    if (refs.avg) refs.avg.textContent = fmtNum(pl && pl.avg);
    if (refs.f9) refs.f9.textContent = fmtNum(pl && pl.first9);
    if (refs.co) refs.co.textContent = pl && Number.isFinite(pl.checkout) ? pl.checkout.toFixed(1) + '%' : '–';
    const active = !!(pl && pl.throwing && p.showThrowing);
    const win = !!(pl && pl.winner);
    root.classList.toggle('ado-active', active && !win);
    root.classList.toggle('ado-winner', win);
    root.style.setProperty('--fc', win ? '#facc15' : p.activeColor);
    root.style.opacity = p.dimInactive && st.active && pl && !pl.throwing && !win ? String(1 - p.dimInactive / 100) : '1';
  };
  return { el: root, upd };
}

function buildPlayerList(o, tr) {
  const p = o.props;
  const root = el('div', 'ado-list');
  root.style.flexDirection = p.direction;
  root.style.gap = p.gap + 'px';
  const cards = [];
  const sig = { n: 0 };
  const rebuild = (n) => {
    sig.n = n;
    cards.length = 0;
    root.replaceChildren();
    const sw = p.direction === 'row' ? (o.w - p.gap * (n - 1)) / n : o.w;
    const sh = p.direction === 'row' ? o.h : (o.h - p.gap * (n - 1)) / n;
    for (let i = 1; i <= n; i++) { const c = buildPlayerCard(p, i, sw, sh, tr); cards.push(c); root.appendChild(c.el); }
  };
  rebuild(2);
  return {
    el: root,
    upd(st) {
      const n = Math.max(1, Math.min(8, (st.players || []).length || 2));
      if (n !== sig.n) rebuild(n);
      cards.forEach(c => c.upd(st));
    },
  };
}

function buildGameBar(o, tr) {
  const p = o.props;
  const two = p.lines === 'two';
  const root = el('div', 'ado-bar' + (two ? ' ado-bar-2' : ''));
  const f = p.autoScale ? autoFactor('bar', o.w, o.h) : 1;
  root.style.fontSize = (p.fontSize * (two ? f * 0.72 : f)).toFixed(2) + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  const l1 = el('div', 'ado-bar-l1'), l2 = el('div', 'ado-bar-l2');
  const nameEl = el('span', 'ado-bar-main'), modeEl = el('span', 'ado-bar-mode');
  modeEl.style.color = p.accentColor;
  if (p.showGame) l1.appendChild(nameEl);
  if (p.showMode) l1.appendChild(modeEl);
  const target = two ? l2 : l1;
  if (two) root.append(l1, l2); else root.appendChild(l1);
  let sig = '';
  return {
    el: root,
    upd(st) {
      nameEl.textContent = gameName(st) || '—';
      const m = modeText(st); modeEl.textContent = m; modeEl.style.display = m ? '' : 'none';
      const bits = [];
      if (p.showFirstTo) bits.push(...firstToParts(st, tr));
      if (p.showLeg && st.leg) bits.push(tr('leg') + ' ' + st.leg);
      if (p.showSet && st.set) bits.push(tr('set') + ' ' + st.set);
      const s = bits.join('|');
      if (s === sig) return; sig = s;
      Array.from(target.querySelectorAll('.ado-bar-chip')).forEach(n => n.remove());
      bits.forEach(b => { const c = el('span', 'ado-bar-chip', b); c.style.color = p.accentColor; c.style.borderColor = rgba(p.accentColor, 60); target.appendChild(c); });
      l1.style.display = l1.childNodes.length ? '' : 'none';
      l2.style.display = l2.childNodes.length ? '' : 'none';
    },
  };
}

function buildVisit(o, tr) {
  const p = o.props;
  const root = el('div', 'ado-visit');
  const f = p.autoScale ? autoFactor('visit', o.w, o.h) : 1;
  root.style.fontSize = (p.fontSize * f).toFixed(2) + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  const dur = durOf(p);
  let nameEl = null, total = null;
  if (p.showName) { nameEl = el('div', 'ado-visit-name'); root.appendChild(nameEl); }
  const chips = makeChips(3, p, p.accentColor, p.textColor);
  root.appendChild(chips.el);
  if (p.showTotal) { total = makeRoll('ado-visit-total'); total.el.style.color = p.accentColor; root.appendChild(total.el); }
  return {
    el: root,
    upd(st) {
      const v = st.visit;
      if (nameEl) nameEl.textContent = v ? v.name : '—';
      chips.set(v ? v.darts.map(d => d.l) : [], v && v.busted);
      if (total) total.set(v ? (v.busted ? tr('bust') : v.total) : '–', p.animScore, dur);
    },
  };
}

function buildText(o, tr) {
  const p = o.props;
  const root = el('div', 'ado-text');
  root.style.fontSize = p.fontSize + 'px';
  root.style.lineHeight = String(p.lineHeight / 100);
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.color;
  root.style.fontWeight = p.weight;
  root.style.textAlign = p.align;
  root.style.justifyContent = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  if (p.uppercase) root.style.textTransform = 'uppercase';
  if (p.shadow) root.style.textShadow = '0 2px 8px rgba(0,0,0,.65)';
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  let last = null;
  return { el: root, upd(st) { const t = fillTokens(p.text, st, tr); if (t !== last) { last = t; root.textContent = t; } } };
}

function buildImage(o) {
  const p = o.props;
  const root = el('div', 'ado-image');
  root.style.borderRadius = p.radius + 'px';
  root.style.opacity = String(p.opacity / 100);
  if (isSafeImageSrc(p.src)) {
    const img = document.createElement('img');
    img.src = p.src; img.alt = ''; img.referrerPolicy = 'no-referrer';
    img.style.objectFit = p.fit;
    root.appendChild(img);
  }
  return { el: root, upd() {} };
}

function buildBox(o) {
  const p = o.props;
  const root = el('div', 'ado-box');
  root.style.background = p.color;
  root.style.opacity = String(p.opacity / 100);
  root.style.borderRadius = p.radius + 'px';
  if (p.borderWidth) root.style.border = p.borderWidth + 'px solid ' + p.borderColor;
  return { el: root, upd() {} };
}

function buildBoardObj(o) {
  const b = makeBoard(o.props);
  const root = el('div', 'ado-board');
  root.appendChild(b.svg);
  return { el: root, upd(st) { b.setDarts(st.visit ? st.visit.darts : []); } };
}

// ---------------------------------------------------------------------------
// Win animation ("GAME SHOT")
// ---------------------------------------------------------------------------
const rnd = (a, b) => a + Math.random() * (b - a);
function buildWinFx(o) {
  const p = o.props;
  const box = el('div', 'ado-fx');
  let timer = 0;
  const T = Math.round(p.duration * 1000 * (100 / p.animSpeed));
  box.style.setProperty('--T', T + 'ms');
  const layer = (cls) => { const d = el('div', 'ado-fx-in' + (cls ? ' ' + cls : '')); return d; };
  const parts = (n, mk) => { const wrap = layer(); for (let i = 0; i < n; i++) wrap.appendChild(mk(i)); return wrap; };
  const mkText = (info, anim) => {
    const wrap = layer('ado-fx-col');
    const t = el('div', 'ado-fx-text ' + (anim || ''), info.match ? p.textMatch : p.textLeg);
    t.style.fontFamily = fontCss(p.font); t.style.fontSize = p.fontSize + 'px'; t.style.color = p.color;
    t.style.textShadow = '0 0 .25em ' + rgba(p.fxColor1, 80) + ',0 .04em .12em rgba(0,0,0,.7)';
    wrap.appendChild(t);
    if (p.showName && info.name) {
      const n = el('div', 'ado-fx-name', info.name);
      n.style.fontFamily = fontCss(p.font); n.style.fontSize = (p.fontSize * 0.42) + 'px'; n.style.color = p.fxColor1;
      n.style.textShadow = '0 .05em .15em rgba(0,0,0,.7)';
      wrap.appendChild(n);
      const ln = el('div', 'ado-fx-line'); ln.style.background = 'linear-gradient(90deg,transparent,' + p.fxColor2 + ',transparent)'; wrap.appendChild(ln);
    }
    return wrap;
  };
  const colors = [p.fxColor1, p.fxColor2, '#ffffff'];
  const play = (info) => {
    clearTimeout(timer); box.replaceChildren();
    void box.offsetWidth;
    const st = p.fxStyle;
    const w = o.w, h = o.h;
    if (st === 'burst') {
      const g = layer('ado-fx-glow'); g.style.background = 'radial-gradient(closest-side,' + rgba(p.fxColor1, 85) + ' 0%,' + rgba(p.fxColor1, 0) + ' 100%)'; box.appendChild(g);
      for (let i = 0; i < 2; i++) { const r = layer('ado-fx-ring'); r.style.borderColor = i ? p.fxColor2 : p.fxColor1; r.style.animationDelay = (i * 0.09 * T) + 'ms'; box.appendChild(r); }
      box.appendChild(parts(44, () => {
        const a = rnd(0, Math.PI * 2), d = rnd(0.25, 0.62) * Math.min(w, h * 2.2);
        const s = el('span', 'ado-fx-p'); const sz = rnd(7, 17);
        s.style.cssText = `width:${sz}px;height:${sz * rnd(0.4, 1)}px;background:${colors[Math.floor(rnd(0, 3))]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d * 0.7).toFixed(0)}px;--rot:${rnd(-540, 540).toFixed(0)}deg;animation-delay:${(rnd(0, 0.08) * T).toFixed(0)}ms;border-radius:${Math.random() > 0.5 ? '50%' : '2px'}`;
        return s;
      }));
      box.appendChild(mkText(info, 'ado-fx-pop'));
    } else if (st === 'letters') {
      const sweep = layer('ado-fx-sweep'); sweep.style.background = 'linear-gradient(100deg,transparent 30%,' + rgba(p.fxColor2, 70) + ' 50%,transparent 70%)'; box.appendChild(sweep);
      const wrap = mkText(info, 'ado-fx-letters');
      const t = wrap.firstChild; const txt = t.textContent; t.textContent = '';
      Array.from(txt).forEach((ch, i) => { const s = el('span', 'ado-fx-l', ch === ' ' ? ' ' : ch); s.style.animationDelay = (i * 0.028 * T).toFixed(0) + 'ms'; t.appendChild(s); });
      box.appendChild(wrap);
    } else if (st === 'banner') {
      const band = layer('ado-fx-band'); band.style.background = 'linear-gradient(90deg,' + rgba(p.fxColor1, 0) + ',' + rgba(p.fxColor1, 92) + ' 12%,' + rgba(p.fxColor2, 92) + ' 88%,' + rgba(p.fxColor2, 0) + ')'; box.appendChild(band);
      const gl = layer('ado-fx-glint'); box.appendChild(gl);
      box.appendChild(mkText(info, 'ado-fx-slide'));
    } else if (st === 'rings') {
      for (let i = 0; i < 5; i++) { const r = layer('ado-fx-ring ado-fx-ring2'); r.style.borderColor = i % 2 ? p.fxColor2 : p.fxColor1; r.style.animationDelay = (i * 0.08 * T).toFixed(0) + 'ms'; box.appendChild(r); }
      box.appendChild(mkText(info, 'ado-fx-pop'));
    } else if (st === 'confetti') {
      box.appendChild(parts(70, () => {
        const s = el('span', 'ado-fx-c'); const sz = rnd(8, 16);
        s.style.cssText = `left:${rnd(2, 98).toFixed(1)}%;width:${sz}px;height:${sz * rnd(0.5, 1.4)}px;background:${colors[Math.floor(rnd(0, 3))]};--sw:${rnd(-80, 80).toFixed(0)}px;--rot:${rnd(-720, 720).toFixed(0)}deg;animation-delay:${(rnd(0, 0.35) * T).toFixed(0)}ms;animation-duration:calc(var(--T) * ${rnd(0.55, 0.8).toFixed(2)})`;
        return s;
      }));
      box.appendChild(mkText(info, 'ado-fx-pop'));
    } else { // flash
      const rays = layer('ado-fx-rays'); rays.style.background = 'repeating-conic-gradient(' + rgba(p.fxColor1, 55) + ' 0deg 7deg,transparent 7deg 22deg)'; box.appendChild(rays);
      const fl = layer('ado-fx-flash'); fl.style.background = 'radial-gradient(closest-side,#ffffff 0%,' + rgba(p.fxColor2, 60) + ' 45%,transparent 100%)'; box.appendChild(fl);
      box.appendChild(mkText(info, 'ado-fx-zoom'));
    }
    timer = setTimeout(() => box.replaceChildren(), T + 150);
  };
  return { el: box, upd() {}, play };
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------
const CSS = `
@property --ado-ang{syntax:'<angle>';initial-value:0deg;inherits:false}
.ado-root{position:relative;width:${CANVAS_W}px;height:${CANVAS_H}px;overflow:hidden;transform-origin:0 0;background:transparent;}
.ado-obj{position:absolute;box-sizing:border-box;overflow:visible;}
.ado-obj>*{width:100%;height:100%;box-sizing:border-box;}
/* ---- rolling values ---- */
.ado-roll{display:inline-grid;vertical-align:bottom;perspective:500px;}
.ado-roll>.ado-roll-i{grid-area:1/1;display:block;text-align:center;white-space:nowrap;animation-duration:var(--d,480ms);animation-fill-mode:both;animation-timing-function:cubic-bezier(.22,1,.36,1);}
.ado-in-slide{animation-name:ado-in-slide}.ado-out-slide{animation-name:ado-out-slide}
.ado-in-slideDown{animation-name:ado-in-slideDown}.ado-out-slideDown{animation-name:ado-out-slideDown}
.ado-in-fade{animation-name:ado-in-fade}.ado-out-fade{animation-name:ado-out-fade}
.ado-in-zoom{animation-name:ado-in-zoom}.ado-out-zoom{animation-name:ado-out-zoom}
.ado-in-flip{animation-name:ado-in-flip}.ado-out-flip{animation-name:ado-out-flip}
.ado-in-blur{animation-name:ado-in-blur}.ado-out-blur{animation-name:ado-out-blur}
.ado-in-drop{animation-name:ado-in-drop}.ado-out-drop{animation-name:ado-out-drop}
.ado-in-pop{animation-name:ado-in-pop}.ado-out-pop{animation-name:ado-out-fade}
.ado-in-bounce{animation-name:ado-in-bounce}.ado-out-bounce{animation-name:ado-out-fade}
@keyframes ado-in-slide{from{transform:translateY(105%);opacity:0}to{transform:none;opacity:1}}
@keyframes ado-out-slide{from{transform:none;opacity:1}to{transform:translateY(-105%);opacity:0}}
@keyframes ado-in-slideDown{from{transform:translateY(-105%);opacity:0}to{transform:none;opacity:1}}
@keyframes ado-out-slideDown{from{transform:none;opacity:1}to{transform:translateY(105%);opacity:0}}
@keyframes ado-in-fade{from{opacity:0}to{opacity:1}}
@keyframes ado-out-fade{from{opacity:1}to{opacity:0}}
@keyframes ado-in-zoom{from{transform:scale(.3);opacity:0}to{transform:none;opacity:1}}
@keyframes ado-out-zoom{from{transform:none;opacity:1}to{transform:scale(1.7);opacity:0}}
@keyframes ado-in-flip{from{transform:rotateX(90deg);opacity:0}to{transform:none;opacity:1}}
@keyframes ado-out-flip{from{transform:none;opacity:1}to{transform:rotateX(-90deg);opacity:0}}
@keyframes ado-in-blur{from{filter:blur(.35em);opacity:0}to{filter:none;opacity:1}}
@keyframes ado-out-blur{from{filter:none;opacity:1}to{filter:blur(.35em);opacity:0}}
@keyframes ado-in-drop{0%{transform:translateY(-130%);opacity:0}55%{transform:translateY(8%);opacity:1}75%{transform:translateY(-4%)}100%{transform:none}}
@keyframes ado-out-drop{from{transform:none;opacity:1}to{transform:translateY(110%);opacity:0}}
@keyframes ado-in-pop{0%{transform:scale(.1);opacity:0}55%{transform:scale(1.5);opacity:1}100%{transform:scale(1)}}
@keyframes ado-in-bounce{0%{transform:translateY(70%) scale(.6);opacity:0}55%{transform:translateY(-18%) scale(1.1);opacity:1}78%{transform:translateY(6%)}100%{transform:none}}
/* ---- object enter ---- */
.ado-enter{animation-duration:var(--d,480ms);animation-fill-mode:both;animation-timing-function:cubic-bezier(.22,1,.36,1);}
.ado-e-fade{animation-name:ado-e-fade}.ado-e-slideUp{animation-name:ado-e-slideUp}.ado-e-slideDown{animation-name:ado-e-slideDown}
.ado-e-slideLeft{animation-name:ado-e-slideLeft}.ado-e-slideRight{animation-name:ado-e-slideRight}.ado-e-zoom{animation-name:ado-e-zoom}
@keyframes ado-e-fade{from{opacity:0}to{opacity:1}}
@keyframes ado-e-slideUp{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
@keyframes ado-e-slideDown{from{opacity:0;transform:translateY(-60px)}to{opacity:1;transform:none}}
@keyframes ado-e-slideLeft{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:none}}
@keyframes ado-e-slideRight{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:none}}
@keyframes ado-e-zoom{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
/* ---- player card ---- */
.ado-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:.3em;padding:.9em .8em;overflow:hidden;transition:opacity .4s;box-shadow:inset 0 .06em 0 rgba(255,255,255,.12);}
.ado-card::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:var(--fw,4px);pointer-events:none;opacity:0;transition:opacity .3s;background:var(--fc,#22d3ee);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;z-index:2;}
.ado-card.ado-active::before,.ado-card.ado-winner::before{opacity:1}
.ado-card.ado-active.ado-fr-glow,.ado-card.ado-active.ado-fr-pulse,.ado-card.ado-active.ado-fr-rotate{box-shadow:0 0 1em var(--fc),inset 0 .06em 0 rgba(255,255,255,.12)}
.ado-card.ado-active.ado-fr-pulse::before{animation:ado-pulse 1.5s ease-in-out infinite}
.ado-card.ado-active.ado-fr-pulse{animation:ado-pulse-sh 1.5s ease-in-out infinite}
.ado-card.ado-active.ado-fr-rotate::before{background:conic-gradient(from var(--ado-ang),var(--fc),rgba(255,255,255,.08) 30%,var(--fc) 55%,rgba(255,255,255,.08) 80%,var(--fc));animation:ado-spin 2.8s linear infinite}
.ado-card.ado-winner{box-shadow:0 0 1.2em #facc15,inset 0 .06em 0 rgba(255,255,255,.12);animation:ado-pulse-sh 1.1s ease-in-out infinite}
@keyframes ado-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes ado-pulse-sh{0%,100%{box-shadow:0 0 .3em var(--fc),inset 0 .06em 0 rgba(255,255,255,.12)}50%{box-shadow:0 0 1.3em var(--fc),inset 0 .06em 0 rgba(255,255,255,.12)}}
@keyframes ado-spin{to{--ado-ang:360deg}}
.ado-head{display:flex;flex-direction:column;align-items:center;gap:.3em;min-width:0;max-width:100%;}
.ado-names{display:flex;flex-direction:column;align-items:center;gap:.25em;min-width:0;max-width:100%;}
.ado-avatar{width:3.4em;height:3.4em;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.3em;flex:none;}
.ado-avatar img{width:100%;height:100%;object-fit:cover;display:block;}
.ado-name{font-weight:800;font-size:1.2em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
.ado-pills{display:flex;gap:.4em;flex-wrap:wrap;justify-content:center;}
.ado-pill{display:inline-flex;gap:.25em;align-items:baseline;font-size:.62em;font-weight:800;letter-spacing:.08em;padding:.25em .75em;border-radius:99em;background:rgba(255,255,255,.12);}
.ado-mid{display:flex;flex-direction:column;align-items:center;gap:.2em;min-width:0;max-width:100%;height:auto!important;}
.ado-score{font-weight:900;font-size:3.7em;line-height:1;padding:.04em .1em;font-variant-numeric:tabular-nums;text-shadow:0 .04em .2em rgba(0,0,0,.35);}
.ado-hint{font-size:.62em;font-weight:800;letter-spacing:.04em;padding:.22em .75em;border:.1em solid;border-radius:99em;white-space:nowrap;min-height:1.5em;}
.ado-darts{display:flex;gap:.35em;justify-content:center;height:auto!important;}
.ado-dart{display:inline-flex;min-width:2.7em;justify-content:center;font-weight:800;font-size:.8em;padding:.3em .35em;border-radius:.55em;border:.08em solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);opacity:.5;transition:opacity .2s;}
.ado-dart.on{opacity:1}
.ado-bust .ado-dart{border-color:#f87171!important;background:rgba(248,113,113,.25)!important;}
.ado-last{font-size:.7em;font-weight:700;letter-spacing:.1em;opacity:.7;height:auto!important;}
.ado-stats{display:flex;gap:.9em;justify-content:center;width:100%;height:auto!important;padding-top:.5em;border-top:.06em solid rgba(255,255,255,.12);}
.ado-stat{text-align:center;min-width:0;}
.ado-stat-l{font-size:.5em;letter-spacing:.12em;opacity:.55;font-weight:700;}
.ado-stat-v{font-size:.85em;font-weight:800;font-variant-numeric:tabular-nums;}
.ado-card-row{flex-direction:row;justify-content:space-between;gap:.9em;padding:.5em 1em;}
.ado-card-row .ado-head{flex-direction:row;gap:.7em;align-items:center;max-width:34%;}
.ado-card-row .ado-names{align-items:flex-start;}
.ado-card-row .ado-avatar{width:2.6em;height:2.6em;font-size:1.1em;}
.ado-card-row .ado-score{font-size:2.6em;}
.ado-card-row .ado-stats{width:auto;margin:0;border:0;padding:0;}
.ado-card-row .ado-mid{flex-direction:row;align-items:center;gap:.6em;}
.ado-list{display:flex;}
.ado-list>*{flex:1 1 0;min-width:0;min-height:0;}
/* ---- credit ---- */
.ado-brand{position:absolute;z-index:10000;pointer-events:none;display:flex;flex-direction:column;gap:5px;align-items:flex-start;}
.ado-brand.pos-bl{left:22px;bottom:18px}.ado-brand.pos-br{right:22px;bottom:18px;align-items:flex-end}
.ado-brand.pos-tl{left:22px;top:18px}.ado-brand.pos-tr{right:22px;top:18px;align-items:flex-end}
.ado-brand-l{font:700 11px/1 system-ui,'Segoe UI','Noto Sans','Microsoft YaHei','Malgun Gothic','Yu Gothic',Arial,sans-serif;letter-spacing:.24em;color:#fff;opacity:.8;text-shadow:0 1px 4px rgba(0,0,0,.85);}
.ado-brand img{height:34px;width:auto;display:block;filter:drop-shadow(0 2px 6px rgba(0,0,0,.75));}
/* ---- bars ---- */
.ado-bar{display:flex;align-items:center;justify-content:center;gap:.8em;padding:.3em 1em;overflow:hidden;white-space:nowrap;}
.ado-bar-l1,.ado-bar-l2{display:flex;align-items:center;justify-content:center;gap:.7em;}
.ado-bar-2{flex-direction:column;gap:.25em;}
.ado-bar-2 .ado-bar-l1{font-size:1.1em;}
.ado-bar-main{font-weight:800;letter-spacing:.02em;}
.ado-bar-mode{font-weight:800;font-size:.7em;letter-spacing:.08em;opacity:.9;}
.ado-bar-chip{font-size:.7em;font-weight:800;border:.1em solid;border-radius:99em;padding:.15em .7em;letter-spacing:.06em;text-transform:uppercase;}
.ado-visit{display:flex;align-items:center;justify-content:center;gap:.8em;padding:.3em 1em;overflow:hidden;}
.ado-visit-name{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%;}
.ado-visit-total{font-weight:900;font-size:1.4em;min-width:1.8em;font-variant-numeric:tabular-nums;}
.ado-visit .ado-darts{height:auto;}
.ado-visit .ado-dart{font-size:.75em;min-width:3em;}
.ado-text{display:flex;align-items:center;padding:0 .4em;white-space:pre-wrap;overflow:hidden;}
.ado-image{overflow:hidden;}
.ado-image img{width:100%;height:100%;display:block;}
/* ---- board ---- */
.ado-pin{transform-box:fill-box;transform-origin:center;}
.ado-pin-pop{animation:ado-pin-pop var(--d,520ms) cubic-bezier(.2,1.4,.4,1) both}
.ado-pin-drop{animation:ado-pin-drop var(--d,520ms) cubic-bezier(.3,1.2,.5,1) both}
.ado-pin-pulse{animation:ado-pin-pop var(--d,520ms) cubic-bezier(.2,1.4,.4,1) both}
@keyframes ado-pin-pop{0%{transform:scale(.2);opacity:0}45%{transform:scale(2);opacity:1}100%{transform:scale(1)}}
@keyframes ado-pin-drop{0%{transform:translateY(-80px) scale(3);opacity:0}60%{transform:scale(1);opacity:1}100%{transform:none}}
.ado-ping{transform-box:fill-box;transform-origin:center;animation:ado-ping calc(var(--d,520ms)*1.8) ease-out both}
@keyframes ado-ping{from{transform:scale(1);opacity:.9}to{transform:scale(4.2);opacity:0}}
.ado-hit{opacity:.85;pointer-events:none}
.ado-hit-new.ado-hit-flash{animation:ado-hit-flash calc(var(--d,520ms)*3) ease-out both}
.ado-hit-flash:not(.ado-hit-new){opacity:0}
.ado-hit-new.ado-hit-stay{animation:ado-hit-in calc(var(--d,520ms)*1.2) ease-out both}
@keyframes ado-hit-flash{0%{opacity:0}12%{opacity:.95}45%{opacity:.55}100%{opacity:0}}
@keyframes ado-hit-in{0%{opacity:0}30%{opacity:1}100%{opacity:.75}}
/* ---- win animation ---- */
.ado-fx{position:relative;width:100%;height:100%;pointer-events:none;}
.ado-fx-in{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;}
.ado-fx-col{flex-direction:column;gap:.15em;}
.ado-fx-text{font-weight:900;letter-spacing:.03em;text-align:center;line-height:1;white-space:nowrap;}
.ado-fx-name{font-weight:800;letter-spacing:.12em;text-transform:uppercase;animation:ado-fx-rise var(--T) cubic-bezier(.2,.9,.3,1) both;animation-delay:calc(var(--T)*.12);}
.ado-fx-line{height:.22em;width:62%;border-radius:9em;animation:ado-fx-line var(--T) cubic-bezier(.2,.9,.3,1) both;animation-delay:calc(var(--T)*.2);}
.ado-fx-pop{animation:ado-fx-pop var(--T) cubic-bezier(.2,.9,.3,1) both}
.ado-fx-zoom{animation:ado-fx-zoom var(--T) cubic-bezier(.2,.9,.3,1) both}
.ado-fx-slide{animation:ado-fx-slide var(--T) cubic-bezier(.2,.9,.3,1) both}
.ado-fx-letters{display:flex;justify-content:center;animation:ado-fx-hold var(--T) linear both}
.ado-fx-l{display:inline-block;animation:ado-fx-letter calc(var(--T)*.32) cubic-bezier(.2,1.5,.4,1) both}
.ado-fx-glow{animation:ado-fx-glow var(--T) ease-out both}
.ado-fx-ring{inset:auto;left:50%;top:50%;height:80%;aspect-ratio:1;translate:-50% -50%;border:6px solid;border-radius:50%;animation:ado-fx-ring calc(var(--T)*.7) ease-out both;opacity:0}
.ado-fx-ring2{height:55%;border-width:4px;animation-duration:calc(var(--T)*.75)}
.ado-fx-p{position:absolute;left:50%;top:50%;animation:ado-fx-fly calc(var(--T)*.75) cubic-bezier(.1,.8,.3,1) both}
.ado-fx-c{position:absolute;top:-6%;animation:ado-fx-fall calc(var(--T)*.7) cubic-bezier(.4,.1,.6,1) both}
.ado-fx-band{animation:ado-fx-band var(--T) cubic-bezier(.2,.9,.3,1) both;transform-origin:left center;inset:30% 0}
.ado-fx-glint{inset:30% 0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%);animation:ado-fx-glint var(--T) ease-in-out both}
.ado-fx-sweep{animation:ado-fx-glint var(--T) ease-in-out both}
.ado-fx-rays{animation:ado-fx-rays var(--T) ease-out both;border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%)}
.ado-fx-flash{animation:ado-fx-flash var(--T) ease-out both}
@keyframes ado-fx-pop{0%{transform:scale(.15);opacity:0}12%{transform:scale(1.3);opacity:1}22%{transform:scale(.95)}30%{transform:scale(1)}84%{transform:scale(1.04);opacity:1}100%{transform:scale(1.18);opacity:0}}
@keyframes ado-fx-zoom{0%{transform:scale(2.6);opacity:0;filter:blur(18px)}16%{transform:scale(1);opacity:1;filter:blur(0)}84%{transform:scale(1.03);opacity:1}100%{transform:scale(1.1);opacity:0}}
@keyframes ado-fx-slide{0%{transform:translateX(-110%);opacity:0}16%{transform:translateX(0);opacity:1}82%{transform:translateX(0);opacity:1}100%{transform:translateX(110%);opacity:0}}
@keyframes ado-fx-hold{0%,84%{opacity:1}100%{opacity:0}}
@keyframes ado-fx-letter{0%{transform:translateY(.8em) scale(0) rotate(-25deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes ado-fx-rise{0%{transform:translateY(120%);opacity:0}16%{transform:none;opacity:1}82%{opacity:1}100%{opacity:0;transform:translateY(-30%)}}
@keyframes ado-fx-line{0%{transform:scaleX(0);opacity:1}22%{transform:scaleX(1)}82%{opacity:1}100%{opacity:0}}
@keyframes ado-fx-glow{0%{transform:scale(.1);opacity:0}14%{transform:scale(1.1);opacity:1}100%{transform:scale(1.8);opacity:0}}
@keyframes ado-fx-ring{0%{transform:scale(.05);opacity:0}8%{opacity:1}100%{transform:scale(2.3);opacity:0}}
@keyframes ado-fx-fly{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy) + 90px)) rotate(var(--rot)) scale(1);opacity:0}}
@keyframes ado-fx-fall{0%{transform:translate(0,0) rotate(0);opacity:1}85%{opacity:1}100%{transform:translate(var(--sw),115vh) rotate(var(--rot));opacity:0}}
@keyframes ado-fx-band{0%{transform:scaleX(0);opacity:1}16%{transform:scaleX(1)}82%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
@keyframes ado-fx-glint{0%,12%{transform:translateX(-120%);opacity:0}16%{opacity:1}50%{transform:translateX(120%);opacity:1}100%{transform:translateX(120%);opacity:0}}
@keyframes ado-fx-rays{0%{transform:scale(.4) rotate(0);opacity:0}14%{opacity:.95}100%{transform:scale(1.7) rotate(40deg);opacity:0}}
@keyframes ado-fx-flash{0%{opacity:0;transform:scale(.4)}8%{opacity:1;transform:scale(1.1)}40%{opacity:.2}100%{opacity:0;transform:scale(1.5)}}
`;

let cssInjected = false;
function ensureCss() {
  if (cssInjected) return;
  const st = document.createElement('style');
  st.setAttribute('data-ado', '1');
  st.textContent = CSS;
  document.head.appendChild(st);
  cssInjected = true;
}

const DICT = {
  en: { legs: 'LEGS', sets: 'SETS', last: 'LAST', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', legW: 'Leg', legsW: 'Legs', setW: 'Set', setsW: 'Sets', bust: 'BUST', brandAd: 'ADVERTISEMENT' },
  de: { legs: 'LEGS', sets: 'SETS', last: 'LETZTE', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', legW: 'Leg', legsW: 'Legs', setW: 'Set', setsW: 'Sets', bust: 'BUST', brandAd: 'WERBUNG' },
  nl: { legs: 'LEGS', sets: 'SETS', last: 'LAATSTE', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', legW: 'Leg', legsW: 'Legs', setW: 'Set', setsW: 'Sets', bust: 'BUST', brandAd: 'ADVERTENTIE' },
};

const BUILDERS = {
  playerCard: (o, tr) => buildPlayerCard(o.props, Number(o.props.seat), o.w, o.h, tr),
  playerList: (o, tr) => buildPlayerList(o, tr),
  gameBar: (o, tr) => buildGameBar(o, tr),
  dartboard: (o) => buildBoardObj(o),
  visit: (o, tr) => buildVisit(o, tr),
  text: (o, tr) => buildText(o, tr),
  image: (o) => buildImage(o),
  box: (o) => buildBox(o),
  winFx: (o) => buildWinFx(o),
};

export class OverlayRenderer {
  /** @param {HTMLElement} host element that will contain the 1920x1080 stage */
  constructor(host, opts = {}) {
    ensureCss();
    this.host = host;
    this.lang = opts.lang || 'en';
    this.root = el('div', 'ado-root');
    host.appendChild(this.root);
    this.brandEl = null;
    this.nodes = new Map();
    this.cfg = { objects: [] };
    this.state = emptyState();
    this.lastFx = 0;
  }
  setLang(l) { this.lang = DICT[l] || AD_LABELS[l] ? l : 'en'; this.nodes.forEach(n => { n.sig = null; }); this.render(); }
  setConfig(cfg) {
    this.cfg = normalizeConfig(cfg);
    registerFonts(this.cfg.fonts, () => { this.nodes.forEach(n => { n.sig = null; }); this.render(); });
    this.render();
  }
  setState(st) {
    const prev = this.state;
    this.state = st && typeof st === 'object' ? st : emptyState();
    this._detectWin(prev, this.state);
    this.render();
  }

  _detectWin(prev, st) {
    if (!prev || !prev.active || !st.active || !st.matchId || prev.matchId !== st.matchId) return;
    for (let i = 0; i < (st.players || []).length; i++) {
      const a = prev.players[i], b = st.players[i];
      if (!a || !b) continue;
      const legUp = b.legs > a.legs || b.sets > a.sets;
      const matchWin = !!st.finished && !prev.finished && (b.winner || legUp);
      if (legUp || matchWin) { this.playWin({ name: b.name, match: !!st.finished, seat: i + 1 }); return; }
    }
  }
  /** Plays the win animation on all "win animation" objects (also used by the editor's test button). */
  playWin(info) {
    if (Date.now() - this.lastFx < 1500) return;
    this.lastFx = Date.now();
    this.nodes.forEach((n) => {
      if (!n.inst || !n.inst.play || !n.obj || !n.obj.visible) return;
      const t = n.obj.props.trigger;
      if (t === 'leg' && info.match) return;
      if (t === 'match' && !info.match) return;
      n.inst.play(info);
    });
  }
  playTest(match) {
    const p = (this.state.players && this.state.players[0]) || null;
    this.lastFx = 0;
    this.playWin({ name: p ? p.name : 'Timexo', match: !!match, seat: 1 });
  }

  render() {
    const st = this.state;
    const tr = (k) => (DICT[this.lang] || DICT.en)[k] || k;
    const alive = new Set();
    this.cfg.objects.forEach((o, idx) => {
      alive.add(o.id);
      let n = this.nodes.get(o.id);
      if (!n) {
        n = { el: el('div', 'ado-obj'), sig: null, shown: false, fresh: true, inst: null, obj: o };
        n.el.dataset.id = o.id;
        this.nodes.set(o.id, n);
      }
      n.obj = o;
      const e = n.el;
      e.style.left = o.x + 'px'; e.style.top = o.y + 'px';
      e.style.width = o.w + 'px'; e.style.height = o.h + 'px';
      e.style.zIndex = String(idx + 1);
      const emptySeat = o.type === 'playerCard' && o.props.hideEmpty && st.active && !seatPlayer(st, Number(o.props.seat));
      const show = o.visible && !emptySeat && (o.props.showWhen !== 'inMatch' || st.active);
      if (this.root.children[idx] !== e) this.root.insertBefore(e, this.root.children[idx] || null);
      if (!show) { e.style.display = 'none'; n.shown = false; n.fresh = false; return; }
      e.style.display = '';
      const sig = JSON.stringify([o.type, o.props, o.w, o.h, this.lang]);
      if (sig !== n.sig) {
        n.sig = sig;
        n.inst = (BUILDERS[o.type] || BUILDERS.box)(o, tr);
        e.replaceChildren(n.inst.el);
      }
      n.inst.upd(st);
      if (!n.shown) {
        n.shown = true;
        const an = o.props.animEnter;
        if (!n.fresh && an && an !== 'none') {
          e.style.setProperty('--d', durOf(o.props) + 'ms');
          e.className = 'ado-obj ado-enter ado-e-' + an;
          clearTimeout(n.enterTimer);
          n.enterTimer = setTimeout(() => { e.className = 'ado-obj'; }, durOf(o.props) + 80);
        }
      }
      n.fresh = false;
    });
    // credit
    if (this.cfg.branding) {
      if (!this.brandEl) {
        this.brandEl = el('div', 'ado-brand');
        this.brandLabel = el('div', 'ado-brand-l');
        const img = document.createElement('img'); img.src = BRAND_LOGO; img.alt = '';
        this.brandEl.append(this.brandLabel, img);
      }
      this.brandEl.className = 'ado-brand pos-' + (this.cfg.brandingPos || 'bl');
      const adCode = (this.cfg.brandingLang && this.cfg.brandingLang !== 'auto' ? this.cfg.brandingLang : null) || adLangFor(this.lang) || 'en';
      this.brandLabel.textContent = AD_LABELS[adCode] || AD_LABELS.en;
      this.brandLabel.setAttribute('lang', adCode);
      this.brandLabel.setAttribute('dir', adCode === 'ar' || adCode === 'he' || adCode === 'fa' ? 'rtl' : 'ltr');
      if (this.brandEl.parentNode !== this.root) this.root.appendChild(this.brandEl);
    } else if (this.brandEl && this.brandEl.parentNode) this.brandEl.remove();
    for (const [id, n] of this.nodes) {
      if (!alive.has(id)) { n.el.remove(); this.nodes.delete(id); }
    }
  }

  /** Scale the 1920x1080 stage to a given pixel width. */
  setScale(s) { this.root.style.transform = 'scale(' + s + ')'; }
}
