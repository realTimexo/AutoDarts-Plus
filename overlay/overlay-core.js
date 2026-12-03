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

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;
export const CONFIG_VERSION = 1;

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
//   t: bool | number | range | select | color | text | textarea | url
// ---------------------------------------------------------------------------
const SHOW_WHEN = { k: 'showWhen', t: 'select', def: 'always', opts: ['always', 'inMatch'] };

const CARD_PROPS = [
  { k: 'layout', t: 'select', def: 'card', opts: ['card', 'row'] },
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
  { k: 'showThrowing', t: 'bool', def: true },
  { k: 'bgColor', t: 'color', def: '#0f172a' },
  { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
  { k: 'textColor', t: 'color', def: '#ffffff' },
  { k: 'accentColor', t: 'color', def: '#38bdf8' },
  { k: 'activeColor', t: 'color', def: '#22d3ee' },
  { k: 'radius', t: 'range', def: 18, min: 0, max: 60, step: 1 },
  { k: 'fontSize', t: 'range', def: 22, min: 10, max: 60, step: 1 },
  { k: 'font', t: 'font', def: 'inter' },
];

export const TYPES = {
  playerCard: {
    size: [270, 470],
    props: [
      { k: 'seat', t: 'select', def: '1', opts: ['1', '2', '3', '4', '5', '6', '7', '8'] },
      { k: 'hideEmpty', t: 'bool', def: true },
      ...CARD_PROPS,
      SHOW_WHEN,
    ],
  },
  playerList: {
    size: [420, 640],
    props: [
      { k: 'direction', t: 'select', def: 'column', opts: ['column', 'row'] },
      { k: 'gap', t: 'range', def: 14, min: 0, max: 80, step: 1 },
      ...CARD_PROPS,
      SHOW_WHEN,
    ],
  },
  gameBar: {
    size: [820, 72],
    props: [
      { k: 'showGame', t: 'bool', def: true },
      { k: 'showLeg', t: 'bool', def: true },
      { k: 'showSet', t: 'bool', def: false },
      { k: 'showFirstTo', t: 'bool', def: true },
      { k: 'bgColor', t: 'color', def: '#0f172a' },
      { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
      { k: 'textColor', t: 'color', def: '#ffffff' },
      { k: 'accentColor', t: 'color', def: '#38bdf8' },
      { k: 'radius', t: 'range', def: 16, min: 0, max: 60, step: 1 },
      { k: 'fontSize', t: 'range', def: 26, min: 10, max: 80, step: 1 },
      { k: 'font', t: 'font', def: 'inter' },
      SHOW_WHEN,
    ],
  },
  dartboard: {
    size: [330, 330],
    props: [
      { k: 'theme', t: 'select', def: 'classic', opts: ['classic', 'dark', 'neon'] },
      { k: 'showNumbers', t: 'bool', def: true },
      { k: 'showDarts', t: 'bool', def: true },
      { k: 'showBackground', t: 'bool', def: true },
      { k: 'markerColor', t: 'color', def: '#facc15' },
      { k: 'markerSize', t: 'range', def: 15, min: 6, max: 40, step: 1 },
      SHOW_WHEN,
    ],
  },
  visit: {
    size: [520, 110],
    props: [
      { k: 'showName', t: 'bool', def: true },
      { k: 'showTotal', t: 'bool', def: true },
      { k: 'bgColor', t: 'color', def: '#0f172a' },
      { k: 'bgOpacity', t: 'range', def: 88, min: 0, max: 100, step: 1 },
      { k: 'textColor', t: 'color', def: '#ffffff' },
      { k: 'accentColor', t: 'color', def: '#38bdf8' },
      { k: 'radius', t: 'range', def: 16, min: 0, max: 60, step: 1 },
      { k: 'fontSize', t: 'range', def: 28, min: 10, max: 80, step: 1 },
      { k: 'font', t: 'font', def: 'inter' },
      SHOW_WHEN,
    ],
  },
  text: {
    size: [520, 70],
    props: [
      { k: 'text', t: 'textarea', def: '{game}' },
      { k: 'fontSize', t: 'range', def: 40, min: 8, max: 200, step: 1 },
      { k: 'color', t: 'color', def: '#ffffff' },
      { k: 'weight', t: 'select', def: '700', opts: ['400', '600', '700', '800', '900'] },
      { k: 'align', t: 'select', def: 'center', opts: ['left', 'center', 'right'] },
      { k: 'uppercase', t: 'bool', def: false },
      { k: 'shadow', t: 'bool', def: true },
      { k: 'font', t: 'font', def: 'inter' },
      { k: 'bgColor', t: 'color', def: '#000000' },
      { k: 'bgOpacity', t: 'range', def: 0, min: 0, max: 100, step: 1 },
      { k: 'radius', t: 'range', def: 0, min: 0, max: 60, step: 1 },
      SHOW_WHEN,
    ],
  },
  image: {
    size: [300, 150],
    props: [
      { k: 'src', t: 'url', def: '' },
      { k: 'fit', t: 'select', def: 'contain', opts: ['contain', 'cover', 'fill'] },
      { k: 'radius', t: 'range', def: 0, min: 0, max: 100, step: 1 },
      { k: 'opacity', t: 'range', def: 100, min: 0, max: 100, step: 1 },
      SHOW_WHEN,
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
      SHOW_WHEN,
    ],
  },
};

export const TYPE_ORDER = ['playerCard', 'playerList', 'gameBar', 'dartboard', 'visit', 'text', 'image', 'box'];

// Tokens that can be used in "text" objects
export const TOKENS = ['game', 'variant', 'base', 'mode', 'leg', 'set', 'legsToWin', 'setsToWin',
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

export function normalizeConfig(cfg) {
  const out = { version: CONFIG_VERSION, branding: !(cfg && cfg.branding === false), fonts: [], objects: [] };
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
    base: 501, inMode: 'SI', outMode: 'DO', leg: 2, set: 1, legsToWin: 3, setsToWin: 0, finished: false,
    players: [
      { name: 'Timexo', avatar: '', remaining: 141, legs: 1, sets: 0, avg: 68.42, first9: 74.1, checkout: 33.3,
        last: 117, lastDarts: ['T20', 'T19'], lastBusted: false, throwing: true, winner: false },
      { name: 'Mia', avatar: '', remaining: 220, legs: 1, sets: 0, avg: 54.17, first9: 61.8, checkout: 12.5,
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

function fillTokens(str, st) {
  const p1 = seatPlayer(st, 1), p2 = seatPlayer(st, 2);
  const thrower = (st.players || []).find(p => p.throwing);
  const f = (v) => (v == null ? '' : String(v));
  const map = {
    game: st.game, variant: st.variant, base: st.base || '', mode: [st.inMode, st.outMode].filter(Boolean).join('-'),
    leg: st.leg || '', set: st.set || '', legsToWin: st.legsToWin || '', setsToWin: st.setsToWin || '',
    p1: p1 && p1.name, p2: p2 && p2.name, s1: p1 && p1.remaining, s2: p2 && p2.remaining,
    l1: p1 && p1.legs, l2: p2 && p2.legs,
    a1: p1 && Number.isFinite(p1.avg) ? p1.avg.toFixed(2) : '', a2: p2 && Number.isFinite(p2.avg) ? p2.avg.toFixed(2) : '',
    thrower: thrower && thrower.name,
  };
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (k in map ? f(map[k]) : m));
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

// ---------------------------------------------------------------------------
// Dartboard
// ---------------------------------------------------------------------------
const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const BOARD_THEMES = {
  classic: { bg: '#0a0a0a', dark: '#141414', light: '#eadfc4', red: '#c8102e', green: '#0a8a56', wire: '#b8b8b8', num: '#ffffff' },
  dark:    { bg: '#05070d', dark: '#1e293b', light: '#334155', red: '#7f1d1d', green: '#14532d', wire: '#64748b', num: '#e2e8f0' },
  neon:    { bg: '#050816', dark: '#0b1020', light: '#1b2547', red: '#ff2d6f', green: '#19f2a6', wire: '#7c8cff', num: '#a5b4fc' },
};
const R = { bullIn: 14.9, bullOut: 37.4, triIn: 233, triOut: 251.8, dblIn: 381, dblOut: 400 };

function polar(r, deg) {
  const t = deg * Math.PI / 180;
  return [500 + r * Math.sin(t), 500 - r * Math.cos(t)];
}
function ringPath(r1, r2, a1, a2) {
  const [x1, y1] = polar(r2, a1), [x2, y2] = polar(r2, a2), [x3, y3] = polar(r1, a2), [x4, y4] = polar(r1, a1);
  const f = (n) => n.toFixed(2);
  return `M${f(x1)} ${f(y1)}A${r2} ${r2} 0 0 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r1} ${r1} 0 0 0 ${f(x4)} ${f(y4)}Z`;
}

export function buildBoard(props, darts) {
  const th = BOARD_THEMES[props.theme] || BOARD_THEMES.classic;
  const svg = sv('svg', { viewBox: '0 0 1000 1000', width: '100%', height: '100%' });
  svg.style.display = 'block';
  if (props.showBackground) svg.appendChild(sv('circle', { cx: 500, cy: 500, r: 490, fill: th.bg }));
  BOARD_ORDER.forEach((num, i) => {
    const a1 = i * 18 - 9, a2 = i * 18 + 9;
    const even = i % 2 === 0;
    const single = even ? th.dark : th.light;
    const ring = even ? th.red : th.green;
    const rings = [[R.bullOut, R.triIn, single], [R.triIn, R.triOut, ring], [R.triOut, R.dblIn, single], [R.dblIn, R.dblOut, ring]];
    for (const [r1, r2, fill] of rings) {
      svg.appendChild(sv('path', { d: ringPath(r1, r2, a1, a2), fill, stroke: th.wire, 'stroke-width': 1.6 }));
    }
    if (props.showNumbers) {
      const [tx, ty] = polar(446, i * 18);
      const t = sv('text', { x: tx.toFixed(1), y: ty.toFixed(1), fill: th.num, 'font-size': 50, 'font-weight': 700,
        'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': FONTS.inter });
      t.textContent = String(num);
      svg.appendChild(t);
    }
  });
  svg.appendChild(sv('circle', { cx: 500, cy: 500, r: R.bullOut, fill: th.green, stroke: th.wire, 'stroke-width': 1.6 }));
  svg.appendChild(sv('circle', { cx: 500, cy: 500, r: R.bullIn, fill: th.red, stroke: th.wire, 'stroke-width': 1.6 }));
  if (props.showDarts && Array.isArray(darts)) {
    darts.slice(0, 3).forEach((d, i) => {
      if (!Number.isFinite(d.x) || !Number.isFinite(d.y)) return;
      const cx = 500 + Math.max(-1.3, Math.min(1.3, d.x)) * R.dblOut;
      const cy = 500 - Math.max(-1.3, Math.min(1.3, d.y)) * R.dblOut;
      const g = sv('g', {});
      g.appendChild(sv('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: props.markerSize, fill: props.markerColor,
        stroke: '#ffffff', 'stroke-width': 4 }));
      const t = sv('text', { x: cx.toFixed(1), y: cy.toFixed(1), fill: '#111827', 'font-size': Math.max(10, props.markerSize * 1.1),
        'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': FONTS.inter });
      t.textContent = String(i + 1);
      g.appendChild(t);
      svg.appendChild(g);
    });
  }
  return svg;
}

// ---------------------------------------------------------------------------
// Content builders
// ---------------------------------------------------------------------------
function dartChips(labels, accent, textColor, busted) {
  const wrap = el('div', 'ado-darts');
  for (let i = 0; i < 3; i++) {
    const c = el('span', 'ado-dart', labels[i] || '–');
    if (labels[i]) { c.style.background = rgba(accent, 22); c.style.borderColor = rgba(accent, 70); c.style.color = textColor; }
    else { c.style.opacity = '.35'; c.style.color = textColor; }
    wrap.appendChild(c);
  }
  if (busted) { wrap.classList.add('ado-bust'); }
  return wrap;
}

function stat(label, value, textColor) {
  const s = el('div', 'ado-stat');
  const l = el('div', 'ado-stat-l', label);
  const v = el('div', 'ado-stat-v', value);
  s.append(l, v);
  s.style.color = textColor;
  return s;
}

function buildPlayerCard(o, st, tr) {
  const p = o.props;
  const pl = seatPlayer(st, Number(p.seat));
  const root = el('div', 'ado-card ado-card-' + p.layout);
  root.style.fontSize = p.fontSize + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  const active = !!(pl && pl.throwing && p.showThrowing);
  root.style.borderColor = active ? p.activeColor : 'transparent';
  if (active) root.style.boxShadow = '0 0 0.9em ' + rgba(p.activeColor, 55);

  const name = pl ? pl.name : '—';
  const head = el('div', 'ado-head');
  if (p.showAvatar) {
    const av = el('div', 'ado-avatar');
    av.style.background = rgba(p.accentColor, 25);
    if (pl && isSafeImageSrc(pl.avatar)) {
      const img = document.createElement('img');
      img.src = pl.avatar; img.alt = ''; img.referrerPolicy = 'no-referrer';
      av.appendChild(img);
    } else {
      av.textContent = (name || '?').trim().charAt(0).toUpperCase() || '?';
    }
    head.appendChild(av);
  }
  const names = el('div', 'ado-names');
  if (p.showName) names.appendChild(el('div', 'ado-name', name));
  if (p.showLegs || p.showSets) {
    const pills = el('div', 'ado-pills');
    if (p.showLegs) pills.appendChild(el('span', 'ado-pill', tr('legs') + ' ' + (pl ? pl.legs : 0)));
    if (p.showSets) pills.appendChild(el('span', 'ado-pill', tr('sets') + ' ' + (pl ? pl.sets : 0)));
    names.appendChild(pills);
  }
  if (names.childNodes.length) head.appendChild(names);
  if (head.childNodes.length) root.appendChild(head);

  if (p.showScore) {
    const sc = el('div', 'ado-score', pl ? pl.remaining : '—');
    sc.style.color = p.accentColor;
    root.appendChild(sc);
  }
  if (p.showDarts) {
    let labels = [];
    let busted = false;
    if (pl) { labels = pl.lastDarts || []; busted = !!pl.lastBusted; }
    root.appendChild(dartChips(labels, p.accentColor, p.textColor, busted));
  }
  if (p.showLastScore) {
    const lastTxt = pl ? pl.last : null;
    const l = el('div', 'ado-last', tr('last') + ' ' + (lastTxt == null ? '–' : lastTxt));
    root.appendChild(l);
  }
  if (p.showAverage || p.showFirst9 || p.showCheckout) {
    const grid = el('div', 'ado-stats');
    if (p.showAverage) grid.appendChild(stat(tr('avg'), fmtNum(pl && pl.avg), p.textColor));
    if (p.showFirst9) grid.appendChild(stat(tr('first9'), fmtNum(pl && pl.first9), p.textColor));
    if (p.showCheckout) grid.appendChild(stat(tr('co'), pl && Number.isFinite(pl.checkout) ? pl.checkout.toFixed(1) + '%' : '–', p.textColor));
    root.appendChild(grid);
  }
  return root;
}

function buildPlayerList(o, st, tr) {
  const p = o.props;
  const root = el('div', 'ado-list');
  root.style.flexDirection = p.direction;
  root.style.gap = p.gap + 'px';
  const n = Math.max(1, Math.min(8, (st.players || []).length || 2));
  for (let i = 1; i <= n; i++) root.appendChild(buildPlayerCard({ props: { ...p, seat: String(i) } }, st, tr));
  return root;
}

function buildGameBar(o, st, tr) {
  const p = o.props;
  const root = el('div', 'ado-bar');
  root.style.fontSize = p.fontSize + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  if (p.showGame) root.appendChild(el('span', 'ado-bar-main', st.game || '—'));
  const bits = [];
  if (p.showFirstTo && st.legsToWin) bits.push(tr('firstTo') + ' ' + st.legsToWin + ' ' + tr('legs'));
  if (p.showFirstTo && st.setsToWin) bits.push(tr('firstTo') + ' ' + st.setsToWin + ' ' + tr('sets'));
  if (p.showLeg && st.leg) bits.push(tr('leg') + ' ' + st.leg);
  if (p.showSet && st.set) bits.push(tr('set') + ' ' + st.set);
  bits.forEach(b => { const s = el('span', 'ado-bar-chip', b); s.style.color = p.accentColor; s.style.borderColor = rgba(p.accentColor, 60); root.appendChild(s); });
  return root;
}

function buildVisit(o, st, tr) {
  const p = o.props;
  const root = el('div', 'ado-visit');
  root.style.fontSize = p.fontSize + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.textColor;
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  const v = st.visit;
  if (p.showName) root.appendChild(el('div', 'ado-visit-name', v ? v.name : '—'));
  const darts = v ? v.darts.map(d => d.l) : [];
  root.appendChild(dartChips(darts, p.accentColor, p.textColor, v && v.busted));
  if (p.showTotal) {
    const t = el('div', 'ado-visit-total', v ? (v.busted ? tr('bust') : v.total) : '–');
    t.style.color = p.accentColor;
    root.appendChild(t);
  }
  return root;
}

function buildText(o, st) {
  const p = o.props;
  const root = el('div', 'ado-text');
  root.style.fontSize = p.fontSize + 'px';
  root.style.fontFamily = fontCss(p.font);
  root.style.color = p.color;
  root.style.fontWeight = p.weight;
  root.style.textAlign = p.align;
  root.style.justifyContent = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  if (p.uppercase) root.style.textTransform = 'uppercase';
  if (p.shadow) root.style.textShadow = '0 2px 8px rgba(0,0,0,.65)';
  root.style.background = rgba(p.bgColor, p.bgOpacity);
  root.style.borderRadius = p.radius + 'px';
  root.textContent = fillTokens(p.text, st);
  return root;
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
  return root;
}

function buildBox(o) {
  const p = o.props;
  const root = el('div', 'ado-box');
  root.style.background = p.color;
  root.style.opacity = String(p.opacity / 100);
  root.style.borderRadius = p.radius + 'px';
  if (p.borderWidth) root.style.border = p.borderWidth + 'px solid ' + p.borderColor;
  return root;
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------
const CSS = `
.ado-root{position:relative;width:${CANVAS_W}px;height:${CANVAS_H}px;overflow:hidden;transform-origin:0 0;background:transparent;}
.ado-obj{position:absolute;box-sizing:border-box;overflow:visible;}
.ado-obj>*{width:100%;height:100%;box-sizing:border-box;}
.ado-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.45em;padding:.8em .7em;border:.12em solid transparent;transition:border-color .25s,box-shadow .25s;overflow:hidden;}
.ado-head{display:flex;flex-direction:column;align-items:center;gap:.3em;min-width:0;max-width:100%;}
.ado-names{display:flex;flex-direction:column;align-items:center;gap:.25em;min-width:0;max-width:100%;}
.ado-avatar{width:3.2em;height:3.2em;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.3em;flex:none;}
.ado-avatar img{width:100%;height:100%;object-fit:cover;display:block;}
.ado-name{font-weight:800;font-size:1.15em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
.ado-pills{display:flex;gap:.4em;flex-wrap:wrap;justify-content:center;}
.ado-pill{font-size:.62em;font-weight:700;letter-spacing:.08em;padding:.2em .6em;border-radius:99em;background:rgba(255,255,255,.12);}
.ado-score{font-weight:900;font-size:3.6em;line-height:1;font-variant-numeric:tabular-nums;}
.ado-darts{display:flex;gap:.35em;justify-content:center;}
.ado-dart{min-width:2.6em;text-align:center;font-weight:800;font-size:.8em;padding:.3em .35em;border-radius:.5em;border:.08em solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);}
.ado-bust .ado-dart{border-color:#f87171;background:rgba(248,113,113,.25);}
.ado-last{font-size:.7em;font-weight:700;letter-spacing:.1em;opacity:.7;}
.ado-stats{display:flex;gap:.9em;justify-content:center;margin-top:.2em;width:100%;}
.ado-stat{text-align:center;min-width:0;}
.ado-stat-l{font-size:.5em;letter-spacing:.12em;opacity:.55;font-weight:700;}
.ado-stat-v{font-size:.85em;font-weight:800;font-variant-numeric:tabular-nums;}
.ado-card-row{flex-direction:row;justify-content:space-between;gap:.9em;padding:.5em 1em;}
.ado-card-row .ado-head{flex-direction:row;gap:.7em;align-items:center;max-width:36%;}
.ado-card-row .ado-names{align-items:flex-start;}
.ado-card-row .ado-avatar{width:2.6em;height:2.6em;font-size:1.1em;}
.ado-card-row .ado-score{font-size:2.6em;}
.ado-card-row .ado-stats{width:auto;margin:0;}
.ado-list{display:flex;}
.ado-list>*{flex:1 1 0;min-width:0;min-height:0;}
.ado-brand{position:absolute;top:18px;right:26px;text-align:right;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.7);font-family:system-ui,'Segoe UI',Arial,sans-serif;pointer-events:none;z-index:10000;}
.ado-brand .b0,.ado-brand .b2{display:block;font-size:17px;font-weight:600;opacity:.9;line-height:1.15;}
.ado-brand .b1{display:block;font-size:34px;font-weight:900;line-height:1.05;letter-spacing:.01em;}
.ado-brand .b3{display:block;font-size:12px;opacity:.7;margin-top:4px;}
.ado-bar{display:flex;align-items:center;justify-content:center;gap:.8em;padding:.3em 1em;flex-wrap:nowrap;overflow:hidden;white-space:nowrap;}
.ado-bar-main{font-weight:800;letter-spacing:.02em;}
.ado-bar-chip{font-size:.7em;font-weight:800;border:.1em solid;border-radius:99em;padding:.15em .7em;letter-spacing:.06em;text-transform:uppercase;}
.ado-visit{display:flex;align-items:center;justify-content:center;gap:.8em;padding:.3em 1em;overflow:hidden;}
.ado-visit-name{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%;}
.ado-visit-total{font-weight:900;font-size:1.4em;min-width:1.8em;text-align:center;font-variant-numeric:tabular-nums;}
.ado-visit .ado-dart{font-size:.75em;min-width:3em;}
.ado-text{display:flex;align-items:center;padding:0 .4em;white-space:pre-wrap;line-height:1.1;overflow:hidden;}
.ado-image{overflow:hidden;}
.ado-image img{width:100%;height:100%;display:block;}
.ado-box{}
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
  en: { legs: 'LEGS', sets: 'SETS', last: 'LAST', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', bust: 'BUST', brand0: 'Made with', brand1: 'AutoDarts Plus', brand1b: '', brand2: 'by Timexo' },
  de: { legs: 'LEGS', sets: 'SETS', last: 'LETZTE', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', bust: 'BUST', brand0: 'Mit', brand1: 'AutoDarts Plus', brand1b: 'erstellt', brand2: 'von Timexo' },
  nl: { legs: 'LEGS', sets: 'SETS', last: 'LAATSTE', avg: 'AVG', first9: 'FIRST 9', co: 'CHECKOUT', firstTo: 'First to', leg: 'Leg', set: 'Set', bust: 'BUST', brand0: 'Gemaakt met', brand1: 'AutoDarts Plus', brand1b: '', brand2: 'door Timexo' },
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
  }
  setLang(l) { this.lang = DICT[l] ? l : 'en'; this.nodes.forEach(n => { n.sig = null; }); this.render(); }
  setConfig(cfg) {
    this.cfg = normalizeConfig(cfg);
    registerFonts(this.cfg.fonts, () => { this.nodes.forEach(n => { n.sig = null; }); this.render(); });
    this.render();
  }
  setState(st) { this.state = st && typeof st === 'object' ? st : emptyState(); this.render(); }

  _dep(o) {
    const st = this.state;
    switch (o.type) {
      case 'playerCard': return [seatPlayer(st, Number(o.props.seat)), st.active];
      case 'playerList': return [st.players, st.active];
      case 'dartboard': return [st.visit];
      case 'image': case 'box': return null;
      case 'visit': return [st.visit];
      default: return st;
    }
  }

  render() {
    const st = this.state;
    const tr = (k) => (DICT[this.lang] || DICT.en)[k] || k;
    const alive = new Set();
    this.cfg.objects.forEach((o, idx) => {
      alive.add(o.id);
      let n = this.nodes.get(o.id);
      if (!n) {
        n = { el: el('div', 'ado-obj'), sig: null };
        n.el.dataset.id = o.id;
        this.nodes.set(o.id, n);
      }
      const e = n.el;
      e.style.left = o.x + 'px'; e.style.top = o.y + 'px';
      e.style.width = o.w + 'px'; e.style.height = o.h + 'px';
      e.style.zIndex = String(idx + 1);
      const emptySeat = o.type === 'playerCard' && o.props.hideEmpty && st.active && !seatPlayer(st, Number(o.props.seat));
      const show = o.visible && !emptySeat && (o.props.showWhen !== 'inMatch' || st.active);
      e.style.display = show ? '' : 'none';
      if (this.root.children[idx] !== e) this.root.insertBefore(e, this.root.children[idx] || null);
      if (!show) return;
      const sig = JSON.stringify([o.type, o.props, o.w, o.h, this.lang, this._dep(o)]);
      if (sig === n.sig) return;
      n.sig = sig;
      let content;
      switch (o.type) {
        case 'playerCard': content = buildPlayerCard(o, st, tr); break;
        case 'playerList': content = buildPlayerList(o, st, tr); break;
        case 'gameBar': content = buildGameBar(o, st, tr); break;
        case 'dartboard': content = buildBoard(o.props, st.visit ? st.visit.darts : []); break;
        case 'visit': content = buildVisit(o, st, tr); break;
        case 'text': content = buildText(o, st); break;
        case 'image': content = buildImage(o); break;
        default: content = buildBox(o);
      }
      e.replaceChildren(content);
    });
    // small, removable "made with" credit (top right)
    if (this.cfg.branding) {
      if (!this.brandEl) { this.brandEl = el('div', 'ado-brand'); ['b0', 'b1', 'b2', 'b3'].forEach(c => this.brandEl.appendChild(el('span', c))); }
      const bk = ['brand0', 'brand1', 'brand1b', 'brand2'];
      Array.from(this.brandEl.children).forEach((c, i) => { c.textContent = tr(bk[i]); c.style.display = tr(bk[i]) ? 'block' : 'none'; });
      if (this.brandEl.parentNode !== this.root) this.root.appendChild(this.brandEl);
    } else if (this.brandEl && this.brandEl.parentNode) this.brandEl.remove();
    for (const [id, n] of this.nodes) {
      if (!alive.has(id)) { n.el.remove(); this.nodes.delete(id); }
    }
  }

  /** Scale the 1920x1080 stage to a given pixel width. */
  setScale(s) { this.root.style.transform = 'scale(' + s + ')'; }
}
