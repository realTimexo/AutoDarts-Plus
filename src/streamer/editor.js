// AutoDarts+ Overlay-Editor (extension page, opens in its own window)
// - edit the OBS overlay on a 1920x1080 transparent canvas
// - hosts a WebRTC (PeerJS) peer that streams layout + live match to the OBS page
import Peer from 'peerjs';
import {
  OverlayRenderer, TYPES, TYPE_ORDER, TOKENS, CANVAS_W, CANVAS_H,
  createObject, newId, defaultConfig, normalizeConfig, demoState, emptyState, isSafeImageSrc, dartCoords, BRAND_POS, AD_LABELS, AD_LANG_CODES,
  FONTS, FONT_LABELS, MAX_FONTS, MAX_FONT_BYTES, isSafeFontData,
} from '../../overlay/overlay-core.js';
import { makeT, LANGS } from './i18n.js';

const DEFAULT_BASE = 'https://realtimexo.github.io/AutoDarts-Plus/overlay/';
const VERSION = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) ? chrome.runtime.getManifest().version : '0';
const K = { cfg: 'adStreamerCfg', room: 'adStreamerRoom', base: 'adStreamerBase', lang: 'adStreamerLang', adLang: 'adLang', live: 'adLiveState' };

// ---------------------------------------------------------------- storage
const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
const store = {
  async get(keys) {
    if (hasChrome) return chrome.storage.local.get(keys);
    const o = {};
    keys.forEach(k => { try { const v = localStorage.getItem(k); if (v != null) o[k] = JSON.parse(v); } catch (e) { /* ignore */ } });
    return o;
  },
  async set(obj) {
    if (hasChrome) return chrome.storage.local.set(obj);
    Object.keys(obj).forEach(k => { try { localStorage.setItem(k, JSON.stringify(obj[k])); } catch (e) { /* ignore */ } });
    return undefined;
  },
};

// ---------------------------------------------------------------- tiny DOM helper
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return e;
}

// ---------------------------------------------------------------- app state
let lang = 'en';
let t = makeT(lang);
let cfg = defaultConfig();
let selId = null;
let mode = 'demo';
let liveState = emptyState();
let room = '';
let baseUrl = DEFAULT_BASE;
let snapOn = true, framesOn = true;
const undoStack = [], redoStack = [];
let lastSnap = '';
let saveTimer = null, histTimer = null, bcTimer = null;
let scale = 0.5;
const ui = {};

const sel = () => cfg.objects.find(o => o.id === selId) || null;
const previewState = () => (mode === 'demo' ? (demoLive || demoState()) : liveState);

// ---------------------------------------------------------------- persistence + history
function scheduleSave() {
  ui.saved.textContent = t('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => { await store.set({ [K.cfg]: cfg }); ui.saved.textContent = t('saved'); }, 300);
}
function pushHistory() {
  const s = JSON.stringify(cfg);
  if (s === lastSnap) return;
  undoStack.push(lastSnap); if (undoStack.length > 80) undoStack.shift();
  redoStack.length = 0; lastSnap = s;
  updateUndoBtns();
}
function updateUndoBtns() { ui.undo.disabled = !undoStack.length; ui.redo.disabled = !redoStack.length; }
function restore(s) {
  cfg = normalizeConfig(JSON.parse(s)); lastSnap = s;
  if (!sel()) selId = null;
  fullRefresh(); scheduleSave(); broadcastCfg(); updateUndoBtns();
}
function undo() { if (!undoStack.length) return; redoStack.push(JSON.stringify(cfg)); restore(undoStack.pop()); }
function redo() { if (!redoStack.length) return; undoStack.push(JSON.stringify(cfg)); restore(redoStack.pop()); }

/** Call after ANY change to cfg. `light` = don't rebuild list/props (used while dragging). */
function changed(light) {
  rend.setConfig(cfg);
  drawHandles();
  if (!light) { renderList(); }
  scheduleSave();
  clearTimeout(histTimer); histTimer = setTimeout(pushHistory, 450);
  clearTimeout(bcTimer); bcTimer = setTimeout(broadcastCfg, 80);
}
function fullRefresh() { rend.setConfig(cfg); renderList(); renderProps(); drawHandles(); }

// ---------------------------------------------------------------- PeerJS host
let takenTries = 0;
const obsBuild = new Map();
let peer = null; const conns = new Set(); let hostStatus = 'starting'; let pingTimer = null;
function setHostStatus(s) { hostStatus = s; renderConn(); }
function renderConn() {
  const map = { starting: ['wait', t('connStarting')], ready: ['wait', t('connReady')], err: ['bad', t('connErr')], taken: ['bad', t('connTaken')] };
  let [cls, txt] = map[hostStatus] || map.starting;
  if (hostStatus === 'ready' && conns.size) {
    cls = 'ok'; txt = t('connOk', { n: conns.size });
    const builds = [...conns].map(c => obsBuild.get(c) || '?');
    if (VERSION !== '0' && builds.some(b => b !== VERSION)) { cls = 'bad'; txt = t('obsOld', { v: builds.join(', '), need: VERSION }); }
  }
  ui.conn.className = 'chip ' + cls;
  ui.conn.replaceChildren(h('i'), txt);
}
const send = (c, m) => { try { if (c.open) c.send(m); } catch (e) { /* ignore */ } };
function broadcastCfg() { conns.forEach(c => send(c, { t: 'cfg', cfg })); }
function broadcastState() { const s = previewState(); conns.forEach(c => send(c, { t: 'state', state: s })); }
function startHost() {
  if (peer) { try { peer.destroy(); } catch (e) { /* ignore */ } }
  conns.clear(); setHostStatus('starting');
  peer = new Peer('adplus-' + room, { debug: 0 });
  peer.on('open', () => { takenTries = 0; setHostStatus('ready'); });
  peer.on('connection', (c) => {
    c.on('open', () => { conns.add(c); send(c, { t: 'cfg', cfg }); send(c, { t: 'state', state: previewState() }); renderConn(); });
    c.on('data', (m) => { if (m && m.t === 'hello') { obsBuild.set(c, String(m.build || 'old').slice(0, 12)); renderConn(); } });
    const drop = () => { conns.delete(c); obsBuild.delete(c); renderConn(); };
    c.on('close', drop); c.on('error', drop);
  });
  peer.on('disconnected', () => { setTimeout(() => { try { peer.reconnect(); } catch (e) { /* ignore */ } }, 1500); });
  peer.on('error', (e) => {
    if (e && e.type === 'unavailable-id') {
      // the signalling server still holds the ID of a just-closed editor window: retry for a while
      takenTries++;
      if (takenTries > 20) { setHostStatus('taken'); return; }
      setHostStatus('starting');
      setTimeout(startHost, 4000);
      return;
    }
    setHostStatus('err');
    setTimeout(() => { if (hostStatus === 'err') startHost(); }, 5000);
  });
  clearInterval(pingTimer);
  pingTimer = setInterval(() => { conns.forEach(c => send(c, { t: 'ping' })); broadcastState(); }, 5000);
}

// ---------------------------------------------------------------- misc helpers
function genRoom() {
  const a = new Uint8Array(10); crypto.getRandomValues(a);
  return Array.from(a, b => (b % 36).toString(36)).join('');
}
function overlayUrl() {
  const b = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  return b + '?r=' + room + '&lang=' + lang + '&v=' + encodeURIComponent(VERSION);
}
const objLabel = (o) => o.name || t('type.' + o.type);

// ---------------------------------------------------------------- left panel
function renderList() {
  ui.list.replaceChildren();
  // top of list = front-most object
  [...cfg.objects].reverse().forEach((o) => {
    const idx = cfg.objects.indexOf(o);
    const row = h('div', { class: 'item' + (o.id === selId ? ' sel' : '') + (o.visible ? '' : ' off'), onclick: () => select(o.id) },
      h('span', { class: 'nm' }, objLabel(o)),
      h('button', { class: 'ib', title: t('show'), onclick: (e) => { e.stopPropagation(); o.visible = !o.visible; changed(); renderProps(); } }, o.visible ? '👁' : '🚫'),
      h('button', { class: 'ib', title: t('up'), disabled: idx === cfg.objects.length - 1, onclick: (e) => { e.stopPropagation(); move(o, 1); } }, '▲'),
      h('button', { class: 'ib', title: t('down'), disabled: idx === 0, onclick: (e) => { e.stopPropagation(); move(o, -1); } }, '▼'),
      h('button', { class: 'ib', title: t('duplicate'), onclick: (e) => { e.stopPropagation(); duplicate(o); } }, '⧉'),
      h('button', { class: 'ib', title: t('delete'), onclick: (e) => { e.stopPropagation(); remove(o); } }, '🗑'));
    ui.list.appendChild(row);
  });
}
function select(id) { selId = id; renderList(); renderProps(); drawHandles(); }
function move(o, d) {
  const i = cfg.objects.indexOf(o), j = i + d;
  if (j < 0 || j >= cfg.objects.length) return;
  cfg.objects.splice(i, 1); cfg.objects.splice(j, 0, o); changed();
}
function addObject(type) {
  const o = createObject(type);
  o.x = Math.round((CANVAS_W - o.w) / 2); o.y = Math.round((CANVAS_H - o.h) / 2);
  cfg.objects.push(o); selId = o.id; changed(); renderProps();
}
function duplicate(o) {
  const c = JSON.parse(JSON.stringify(o)); c.id = newId(); c.x += 30; c.y += 30;
  cfg.objects.splice(cfg.objects.indexOf(o) + 1, 0, c); selId = c.id;
  changed(); renderProps();
}
function remove(o) {
  cfg.objects.splice(cfg.objects.indexOf(o), 1);
  if (selId === o.id) selId = null;
  changed(); renderProps();
}

// ---------------------------------------------------------------- right panel
function field(label, input) { return h('div', { class: 'fld' }, h('label', null, label), input); }
function renderProps() {
  const root = ui.props; root.replaceChildren();
  root.appendChild(h('h3', { class: 'grp', style: 'margin-top:0' }, t('properties')));
  const o = sel();
  if (!o) { root.appendChild(h('p', { class: 'help' }, t('noSelection'))); return; }
  root.appendChild(h('div', { class: 'grp', style: 'margin-top:4px' }, t('type.' + o.type).toUpperCase()));
  root.appendChild(field(t('name'), h('input', { type: 'text', value: o.name, maxlength: 60, placeholder: t('type.' + o.type), oninput: (e) => { o.name = e.target.value; changed(); } })));
  root.appendChild(field(t('visible'), h('input', { type: 'checkbox', checked: o.visible, onchange: (e) => { o.visible = e.target.checked; changed(); } })));

  root.appendChild(h('div', { class: 'grp' }, t('position').toUpperCase()));
  const xy = h('div', { class: 'xy' });
  ui.xy = {};
  [['x', 'x'], ['y', 'y'], ['w', 'w'], ['h', 'h']].forEach(([k, lk]) => {
    const inp = h('input', { type: 'number', value: o[k], step: 1, oninput: (e) => { const v = Math.round(Number(e.target.value)); if (Number.isFinite(v)) { o[k] = v; changed(true); } } });
    ui.xy[k] = inp; xy.appendChild(h('div', null, h('label', null, t(lk)), inp));
  });
  root.appendChild(xy);

  root.appendChild(h('div', { class: 'grp' }, t('appearance').toUpperCase()));
  const dependents = new Set();
  TYPES[o.type].props.forEach((p) => { if (p.when) Object.keys(p.when).forEach(k => dependents.add(k)); });
  const groups = GROUPS[o.type] || GROUPS._;
  TYPES[o.type].props.forEach((p) => {
    if (groups[p.k]) root.appendChild(h('div', { class: 'grp sub' }, t(groups[p.k]).toUpperCase()));
    if (p.when && !Object.entries(p.when).every(([k, val]) => (val === true ? !!o.props[k] : o.props[k] === val))) return;
    const v = o.props[p.k]; const label = t('p.' + p.k);
    const set = (val) => { o.props[p.k] = val; changed(true); if (dependents.has(p.k)) renderProps(); };
    let input;
    switch (p.t) {
      case 'bool': input = h('input', { type: 'checkbox', checked: v, onchange: (e) => set(e.target.checked) }); break;
      case 'range': {
        const out = h('span', { class: 'help', style: 'margin-left:6px' }, String(v));
        input = h('div', { class: 'row' }, h('input', { type: 'range', min: p.min, max: p.max, step: p.step, value: v, oninput: (e) => { out.textContent = e.target.value; set(Number(e.target.value)); } }), out);
        break;
      }
      case 'color': input = h('input', { type: 'color', value: v, oninput: (e) => set(e.target.value) }); break;
      case 'select': input = h('select', { onchange: (e) => set(e.target.value) }, p.opts.map(op => h('option', { value: op, selected: op === v }, t('o.' + op) === 'o.' + op ? op : t('o.' + op)))); break;
      case 'textarea':
        input = h('div', null, h('textarea', { maxlength: 600, oninput: (e) => set(e.target.value) }, v),
          h('div', { class: 'help' }, t('tokensHelp', { tokens: TOKENS.map(k => '{' + k + '}').join(' ') })));
        break;
      case 'font': input = h('select', { onchange: (e) => set(e.target.value) },
        Object.keys(FONTS).map(k => h('option', { value: k, selected: k === v }, FONT_LABELS[k] || k)),
        cfg.fonts.map(f => h('option', { value: 'f:' + f.name, selected: ('f:' + f.name) === v }, '★ ' + f.name))); break;
      case 'url': input = imageField(p, v, set); break;
      default: input = h('input', { type: 'text', value: v, maxlength: 80, oninput: (e) => set(e.target.value) });
    }
    root.appendChild(field(label, input));
  });
  if (o.type === 'winFx') {
    root.appendChild(h('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' },
      h('button', { class: 'btn pri sm', onclick: () => testFx(false) }, '▶ ' + t('testLeg')),
      h('button', { class: 'btn sm', onclick: () => testFx(true) }, '▶ ' + t('testMatch'))));
  }
}
const GROUPS = {
  _: { layout: 'g.layout', showAvatar: 'g.show', bgColor: 'g.colors', fontSize: 'g.text', showWhen: 'g.visibility' },
  playerCard: { seat: 'g.player', layout: 'g.layout', showAvatar: 'g.show', showCheckoutHint: 'g.hint', showThrowing: 'g.frame', bgColor: 'g.colors', fontSize: 'g.text', animScore: 'g.anim', showWhen: 'g.visibility' },
  playerList: { direction: 'g.layout', layout: 'g.layout2', showAvatar: 'g.show', showCheckoutHint: 'g.hint', showThrowing: 'g.frame', bgColor: 'g.colors', fontSize: 'g.text', animScore: 'g.anim', showWhen: 'g.visibility' },
  gameBar: { lines: 'g.layout', showGame: 'g.show', bgColor: 'g.colors', fontSize: 'g.text', showWhen: 'g.visibility' },
  dartboard: { theme: 'g.colors', showBackground: 'g.boardLook', showNumbers: 'g.numbers', showDarts: 'g.darts', highlightHit: 'g.hit', animSpeed: 'g.anim', showWhen: 'g.visibility' },
  visit: { autoScale: 'g.layout', showName: 'g.show', bgColor: 'g.colors', fontSize: 'g.text', animScore: 'g.anim', showWhen: 'g.visibility' },
  text: { text: 'g.content', fontSize: 'g.text', bgColor: 'g.colors', showWhen: 'g.visibility' },
  winFx: { fxStyle: 'g.style', showName: 'g.show', duration: 'g.timing', fxColor1: 'g.colors', fontSize: 'g.text', showWhen: 'g.visibility' },
  image: { src: 'g.content', showWhen: 'g.visibility' },
  box: { color: 'g.colors', showWhen: 'g.visibility' },
};
function testFx(match) {
  if (rend) rend.playTest(match);
  conns.forEach(c => send(c, { t: 'fx', match }));
}
// demo throws (preview only): lets you see score/dart/board animations without a real match
let demoLive = null;
const DEMO_DARTS = ['T20', 'T19', 'D12', '20', 'T18', 'D16', '5', 'T17', 'D17', 'D8', '25', 'BULL'];
function demoStep() {
  if (mode !== 'demo') setMode('demo');
  if (!demoLive) demoLive = demoState();
  const st = demoLive, pl = st.players[st.visit && st.visit.seat != null ? st.visit.seat : 0] || st.players[0];
  const seat = st.players.indexOf(pl);
  if (!st.visit || st.visit.darts.length >= 3) {
    const next = (seat + 1) % st.players.length;
    st.players.forEach((p, i) => { p.throwing = i === next; });
    st.visit = { seat: next, name: st.players[next].name, darts: [], total: 0, busted: false };
    return demoStepApply(st);
  }
  const lab = DEMO_DARTS[Math.floor(Math.random() * DEMO_DARTS.length)];
  const pts = lab === 'BULL' ? 50 : lab === '25' ? 25 : lab[0] === 'T' ? 3 * Number(lab.slice(1)) : lab[0] === 'D' ? 2 * Number(lab.slice(1)) : Number(lab);
  const c = dartCoords(lab);
  st.visit.darts.push({ l: lab, p: pts, x: c.x, y: c.y });
  st.visit.total += pts;
  const p = st.players[st.visit.seat];
  p.remaining = Math.max(0, p.remaining - pts);
  p.lastDarts = st.visit.darts.map(d => d.l); p.last = st.visit.total;
  if (p.remaining === 0) { p.legs += 1; st.players.forEach(q => { q.remaining = 501; }); st.visit.darts = []; }
  demoStepApply(st);
}
function demoStepApply(st) {
  demoLive = JSON.parse(JSON.stringify(st));
  rend.setState(demoLive); conns.forEach(c => send(c, { t: 'state', state: demoLive }));
}
function imageField(p, v, set) {
  const url = h('input', { type: 'text', placeholder: t('imageUrl'), value: v.startsWith('data:') ? '' : v, oninput: (e) => { const val = e.target.value.trim(); set(isSafeImageSrc(val) ? val : ''); } });
  const file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', style: 'display:none', onchange: async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) { alert(t('imageTooBig')); return; }
    const du = await downscale(f); if (du && isSafeImageSrc(du)) { set(du); url.value = ''; }
  } });
  return h('div', null, url, h('div', { class: 'row', style: 'margin-top:6px' },
    h('button', { class: 'btn sm', onclick: () => file.click() }, t('chooseImage')),
    h('button', { class: 'btn sm', onclick: () => { set(''); url.value = ''; } }, t('clearImage')), file));
}
function downscale(file) {
  return new Promise((resolve) => {
    const img = new Image(); const u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 700 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      let d = c.toDataURL('image/png'); if (d.length > 700000) d = c.toDataURL('image/webp', 0.85);
      resolve(d);
    };
    img.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
    img.src = u;
  });
}

// ---------------------------------------------------------------- canvas: handles, drag, resize, snap
function drawHandles() {
  const layer = ui.handles; layer.replaceChildren();
  cfg.objects.forEach((o, i) => {
    if (!o.visible) return;
    const d = h('div', { class: 'hit' + (o.id === selId ? ' sel' : ''), style: `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;z-index:${i + 1}` });
    d.addEventListener('pointerdown', (e) => startDrag(e, o, 'move'));
    layer.appendChild(d);
  });
  const o = sel();
  if (o && o.visible) {
    const hs = 1 / scale;
    [['nw', 0, 0], ['n', .5, 0], ['ne', 1, 0], ['e', 1, .5], ['se', 1, 1], ['s', .5, 1], ['sw', 0, 1], ['w', 0, .5]].forEach(([dir, fx, fy]) => {
      const hd = h('div', { class: 'hnd', style: `left:${o.x + o.w * fx}px;top:${o.y + o.h * fy}px;transform:scale(${hs});z-index:999;cursor:${dir}-resize` });
      hd.addEventListener('pointerdown', (e) => startDrag(e, o, dir));
      layer.appendChild(hd);
    });
  }
}
function syncXY(o) { if (ui.xy && sel() === o) ['x', 'y', 'w', 'h'].forEach(k => { if (ui.xy[k]) ui.xy[k].value = o[k]; }); }
function guideLines(vx, hy) {
  ui.guides.replaceChildren();
  if (vx != null) ui.guides.appendChild(h('div', { class: 'guide', style: `left:${vx}px;top:0;width:${2 / scale}px;height:${CANVAS_H}px` }));
  if (hy != null) ui.guides.appendChild(h('div', { class: 'guide', style: `top:${hy}px;left:0;height:${2 / scale}px;width:${CANVAS_W}px` }));
}
function snapAxis(pos, size, targets, th) {
  let best = null;
  for (const edge of [0, size / 2, size]) for (const tg of targets) {
    const d = tg - (pos + edge);
    if (Math.abs(d) <= th && (best == null || Math.abs(d) < Math.abs(best.d))) best = { d, line: tg };
  }
  return best;
}
function startDrag(e, o, dir) {
  e.preventDefault(); e.stopPropagation();
  if (selId !== o.id) { selId = o.id; renderList(); renderProps(); }
  const sx = e.clientX, sy = e.clientY, ox = o.x, oy = o.y, ow = o.w, oh = o.h;
  const others = cfg.objects.filter(x => x !== o && x.visible);
  const xs = [0, CANVAS_W / 2, CANVAS_W], ys = [0, CANVAS_H / 2, CANVAS_H];
  others.forEach(x => { xs.push(x.x, x.x + x.w / 2, x.x + x.w); ys.push(x.y, x.y + x.h / 2, x.y + x.h); });
  const th = 10 / scale;
  const mv = (ev) => {
    const dx = (ev.clientX - sx) / scale, dy = (ev.clientY - sy) / scale;
    let gx = null, gy = null;
    if (dir === 'move') {
      let nx = ox + dx, ny = oy + dy;
      if (snapOn && !ev.altKey) {
        const a = snapAxis(nx, ow, xs, th), b = snapAxis(ny, oh, ys, th);
        if (a) { nx += a.d; gx = a.line; } if (b) { ny += b.d; gy = b.line; }
      }
      o.x = Math.round(nx); o.y = Math.round(ny);
    } else {
      let x1 = ox, y1 = oy, x2 = ox + ow, y2 = oy + oh;
      if (dir.includes('e')) x2 = ox + ow + dx; if (dir.includes('w')) x1 = ox + dx;
      if (dir.includes('s')) y2 = oy + oh + dy; if (dir.includes('n')) y1 = oy + dy;
      if (snapOn && !ev.altKey) {
        const sn = (v, arr) => { for (const tg of arr) if (Math.abs(tg - v) <= th) return tg; return v; };
        if (dir.includes('e')) x2 = sn(x2, xs); if (dir.includes('w')) x1 = sn(x1, xs);
        if (dir.includes('s')) y2 = sn(y2, ys); if (dir.includes('n')) y1 = sn(y1, ys);
      }
      if (ev.shiftKey && dir.length === 2) { const r = ow / oh; const nw = x2 - x1; y2 = y1 + nw / r; if (dir.includes('n')) y1 = y2 - nw / r; }
      if (x2 - x1 < 20) { if (dir.includes('w')) x1 = x2 - 20; else x2 = x1 + 20; }
      if (y2 - y1 < 20) { if (dir.includes('n')) y1 = y2 - 20; else y2 = y1 + 20; }
      o.x = Math.round(x1); o.y = Math.round(y1); o.w = Math.round(x2 - x1); o.h = Math.round(y2 - y1);
    }
    guideLines(gx, gy); syncXY(o); changed(true);
  };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); guideLines(null, null); pushHistory(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
}
function fitStage() {
  const vp = ui.viewport; const w = vp.clientWidth - 40, hh = vp.clientHeight - 40;
  scale = Math.max(0.1, Math.min(w / CANVAS_W, hh / CANVAS_H));
  ui.wrap.style.width = Math.round(CANVAS_W * scale) + 'px'; ui.wrap.style.height = Math.round(CANVAS_H * scale) + 'px';
  ui.wrap.style.backgroundSize = '32px 32px';
  ui.stageBox.style.transform = `scale(${scale})`;
  ui.handleBox.style.transform = `scale(${scale})`;
  drawHandles();
}

// ---------------------------------------------------------------- build UI
let rend;
function build() {
  const app = document.getElementById('app'); app.replaceChildren();
  ui.saved = h('span', { class: 'chip' }, t('saved'));
  ui.conn = h('span', { class: 'chip wait' });
  ui.undo = h('button', { class: 'btn', title: t('undo') + ' (Ctrl+Z)', onclick: undo }, '↶');
  ui.redo = h('button', { class: 'btn', title: t('redo') + ' (Ctrl+Y)', onclick: redo }, '↷');
  const langSel = h('select', { class: 'btn', title: t('language'), onchange: async (e) => { lang = e.target.value; t = makeT(lang); await store.set({ [K.lang]: lang }); rebuild(); } },
    Object.keys(LANGS).map(l => h('option', { value: l, selected: l === lang }, l.toUpperCase())));
  const top = h('div', { class: 'top' },
    h('h1', null, h('small', null, t('streamerTools')), t('title')), h('span', { class: 'sp' }),
    ui.saved, ui.conn, ui.undo, ui.redo, langSel);

  // left
  const menu = h('div', { class: 'menu', style: 'display:none' }, TYPE_ORDER.map(ty => h('button', { onclick: () => { menu.style.display = 'none'; addObject(ty); } }, t('type.' + ty))));
  const addBtn = h('button', { class: 'btn pri', style: 'width:100%', onclick: () => { menu.style.display = menu.style.display === 'none' ? 'block' : 'none'; } }, '+ ' + t('add'));
  document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('.addwrap')) menu.style.display = 'none'; });
  ui.list = h('div', { class: 'list' });
  ui.urlInput = h('input', { type: 'text', readonly: true, value: overlayUrl(), onclick: (e) => e.target.select() });
  const copyBtn = h('button', { class: 'btn pri sm', onclick: async () => {
    try { await navigator.clipboard.writeText(overlayUrl()); } catch (e) { ui.urlInput.select(); document.execCommand('copy'); }
    copyBtn.textContent = t('copied'); setTimeout(() => { copyBtn.textContent = t('copy'); }, 1500);
  } }, t('copy'));
  const baseInput = h('input', { type: 'text', value: baseUrl, onchange: async (e) => {
    let v = e.target.value.trim(); if (!/^https:\/\/[^\s"'<>]+$/i.test(v)) v = DEFAULT_BASE;
    baseUrl = v; e.target.value = v; await store.set({ [K.base]: v }); ui.urlInput.value = overlayUrl();
  } });
  const left = h('div', { class: 'left' },
    h('div', { class: 'sec' }, h('h3', null, t('elements')), h('div', { class: 'addwrap' }, addBtn, menu)),
    ui.list,
    h('div', { class: 'sec' },
      h('label', { class: 'row', style: 'margin-bottom:6px' }, h('input', { type: 'checkbox', checked: cfg.branding, onchange: (e) => { cfg.branding = e.target.checked; changed(true); } }), t('branding')),
      h('div', { class: 'row', style: 'margin-bottom:10px' }, h('span', { class: 'help', style: 'margin:0;flex:1' }, t('brandingPos')),
        h('select', { onchange: (e) => { cfg.brandingPos = e.target.value; changed(true); } },
          BRAND_POS.map(k => h('option', { value: k, selected: k === cfg.brandingPos }, t('pos.' + k))))),
      h('div', { class: 'row', style: 'margin-bottom:10px' }, h('span', { class: 'help', style: 'margin:0;flex:1' }, t('brandingLang')),
        h('select', { onchange: (e) => { cfg.brandingLang = e.target.value; changed(true); } },
          [h('option', { value: 'auto', selected: cfg.brandingLang === 'auto' }, t('brandingLangAuto'))].concat(
            AD_LANG_CODES.map(k => h('option', { value: k, selected: k === cfg.brandingLang }, k.toUpperCase() + ' – ' + AD_LABELS[k]))))),
      h('h3', null, t('fonts')), (ui.fontList = h('div')),
      h('button', { class: 'btn sm', onclick: () => ui.fontFile.click() }, '+ ' + t('addFont')),
      (ui.fontFile = h('input', { type: 'file', accept: '.ttf,.otf,.woff,.woff2', style: 'display:none', onchange: addFontFile })),
      h('p', { class: 'help' }, t('fontHelp'))),
    h('div', { class: 'sec urlbox' }, h('h3', null, t('overlayUrl')), ui.urlInput,
      h('div', { class: 'row' }, copyBtn, h('button', { class: 'btn sm', title: t('openUrlHelp'), onclick: () => { window.open(overlayUrl() + '&status=1', '_blank', 'noopener'); } }, t('openUrl')), h('button', { class: 'btn sm', onclick: async () => {
        if (!confirm(t('newRoomConfirm'))) return; room = genRoom(); await store.set({ [K.room]: room }); ui.urlInput.value = overlayUrl(); startHost();
      } }, t('newRoom'))),
      h('p', { class: 'help' }, t('urlHelp')),
      h('div', { class: 'grp' }, t('baseUrl').toUpperCase()), baseInput, h('p', { class: 'help' }, t('baseUrlHelp')),
      h('div', { class: 'row', style: 'margin-top:8px' },
        h('button', { class: 'btn sm', onclick: exportCfg }, t('export')), h('button', { class: 'btn sm', onclick: importCfg }, t('import')),
        h('button', { class: 'btn sm', onclick: () => { if (confirm(t('resetConfirm'))) { cfg = defaultConfig(); selId = null; fullRefresh(); changed(); pushHistory(); } } }, t('reset')))));

  // center
  const seg = h('div', { class: 'seg' },
    h('button', { class: mode === 'demo' ? 'on' : '', onclick: () => setMode('demo') }, t('demo')),
    h('button', { class: mode === 'live' ? 'on' : '', onclick: () => setMode('live') }, t('live')));
  ui.liveNote = h('span', { class: 'help', style: 'margin:0' });
  const demoBtn = h('button', { class: 'btn sm pri', title: t('demoThrowHelp'), onclick: demoStep }, '▶ ' + t('demoThrow'));
  const fxBtn = h('button', { class: 'btn sm', onclick: () => testFx(false) }, '★ ' + t('testLeg'));
  const snapCb = h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: snapOn, onchange: (e) => { snapOn = e.target.checked; } }), t('snap'));
  const frCb = h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: framesOn, onchange: (e) => { framesOn = e.target.checked; ui.wrap.classList.toggle('frames', framesOn); } }), t('frames'));
  ui.stageBox = h('div', { class: 'stage' });
  ui.handles = h('div', { class: 'handles' }); ui.guides = h('div', { class: 'handles', style: 'pointer-events:none;z-index:1000' });
  ui.handleBox = h('div', { class: 'stage', style: 'pointer-events:auto' }, ui.handles, ui.guides);
  ui.wrap = h('div', { class: 'stagewrap' + (framesOn ? ' frames' : '') }, ui.stageBox, ui.handleBox);
  ui.viewport = h('div', { class: 'viewport', onpointerdown: (e) => { if (e.target === ui.viewport) select(null); } }, ui.wrap);
  const center = h('div', { class: 'center' }, h('div', { class: 'bar' }, h('b', null, t('preview')), seg, demoBtn, fxBtn, snapCb, frCb, ui.liveNote),
    ui.viewport, h('div', { class: 'note' }, t('canvasInfo')));

  ui.props = h('div', { class: 'right' });
  app.append(top, h('div', { class: 'main' }, left, center, ui.props));

  rend = new OverlayRenderer(ui.stageBox, { lang });
  rend.setState(previewState());
  fullRefresh(); renderFonts(); renderConn(); updateUndoBtns(); updateLiveNote();
  new ResizeObserver(fitStage).observe(ui.viewport);
  fitStage();
}
function rebuild() { build(); }
function renderFonts() {
  ui.fontList.replaceChildren();
  cfg.fonts.forEach((f, i) => ui.fontList.appendChild(h('div', { class: 'row', style: 'margin-bottom:4px' },
    h('span', { style: 'flex:1;font-family:\'' + f.name + '\'' }, '★ ' + f.name),
    h('button', { class: 'ib', title: t('delete'), onclick: () => {
      const key = 'f:' + f.name; cfg.fonts.splice(i, 1);
      cfg.objects.forEach(o => { if (o.props.font === key) o.props.font = 'inter'; });
      changed(); renderFonts(); renderProps();
    } }, '🗑'))));
}
async function addFontFile(e) {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (cfg.fonts.length >= MAX_FONTS) { alert(t('fontLimit', { n: MAX_FONTS })); return; }
  if (f.size > MAX_FONT_BYTES) { alert(t('fontTooBig')); return; }
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (!['ttf', 'otf', 'woff', 'woff2'].includes(ext)) return;
  const bytes = new Uint8Array(await f.arrayBuffer()); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const data = 'data:font/' + ext + ';base64,' + btoa(bin);
  let name = f.name.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 40) || 'Font';
  while (cfg.fonts.some(x => x.name === name)) name = (name + '2').slice(0, 40);
  if (!isSafeFontData(data)) return;
  cfg.fonts.push({ name, data }); changed(); renderFonts(); renderProps();
}
function setMode(m) { mode = m; build(); broadcastState(); }
function updateLiveNote() {
  if (!ui.liveNote) return;
  if (mode !== 'live') { ui.liveNote.textContent = ''; return; }
  if (!liveState.active) { ui.liveNote.textContent = t('liveNone'); return; }
  const age = liveState.ts ? Math.max(0, Math.round((Date.now() - liveState.ts) / 1000)) : 0;
  ui.liveNote.textContent = t('liveOk') + (age > 10 ? ' (' + age + 's)' : '');
}
setInterval(updateLiveNote, 2000);
function applyLive(st) {
  if (!st || typeof st !== 'object' || !Array.isArray(st.players)) return;
  liveState = st; updateLiveNote();
  if (mode === 'live') { rend.setState(liveState); broadcastState(); }
}

function exportCfg() {
  const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: 'autodarts-plus-overlay.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importCfg() {
  const inp = h('input', { type: 'file', accept: 'application/json,.json', onchange: async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f || f.size > 4 * 1024 * 1024) return;
    try { const n = normalizeConfig(JSON.parse(await f.text())); if (!n.objects.length) throw new Error('empty'); cfg = n; selId = null; fullRefresh(); changed(); pushHistory(); }
    catch (err) { alert(t('importFail')); }
  } });
  inp.click();
}

// ---------------------------------------------------------------- keyboard
addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
  const o = sel();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (!o) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(o); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(o); return; }
  const st = e.shiftKey ? 10 : 1;
  const d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
  if (d) { e.preventDefault(); o.x += d[0]; o.y += d[1]; syncXY(o); changed(true); }
});

// ---------------------------------------------------------------- boot
(async function boot() {
  const s = await store.get([K.cfg, K.room, K.base, K.lang, K.adLang, K.live]);
  const nav = (navigator.language || 'en').slice(0, 2);
  lang = LANGS[s[K.lang]] ? s[K.lang] : LANGS[s[K.adLang]] ? s[K.adLang] : LANGS[nav] ? nav : 'en';
  t = makeT(lang);
  document.documentElement.lang = lang;
  cfg = s[K.cfg] && s[K.cfg].objects ? normalizeConfig(s[K.cfg]) : defaultConfig();
  lastSnap = JSON.stringify(cfg);
  room = typeof s[K.room] === 'string' && /^[a-z0-9]{8,24}$/.test(s[K.room]) ? s[K.room] : genRoom();
  if (!s[K.room] || s[K.room] !== room) await store.set({ [K.room]: room });
  baseUrl = typeof s[K.base] === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(s[K.base]) ? s[K.base] : DEFAULT_BASE;
  if (s[K.live] && typeof s[K.live] === 'object') { liveState = s[K.live]; if (liveState.active) mode = 'live'; }
  build();
  startHost();
  if (hasChrome && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== 'local') return;
      if (ch[K.live] && ch[K.live].newValue && typeof ch[K.live].newValue === 'object') {
        const nv = ch[K.live].newValue;
        if (!liveState || !liveState.ts || (nv.ts || 0) >= liveState.ts) applyLive(nv);
      }
      if (ch[K.adLang] && !s[K.lang]) { /* language chosen on the site: applied next time the editor opens */ }
    });
  }
  if (hasChrome && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, sender) => {
      if (sender && sender.id === chrome.runtime.id && msg && msg.type === 'adLive') applyLive(msg.state);
    });
  }
  addEventListener('beforeunload', () => { try { if (peer) peer.destroy(); } catch (e) { /* ignore */ } });
  // keep demo mode in sync for OBS too
  if (mode === 'demo') setTimeout(broadcastState, 500);
})();
