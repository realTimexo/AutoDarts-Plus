// AutoDarts+ OBS overlay page: connects (WebRTC via PeerJS) to the Overlay-Editor
// window and renders exactly what the editor shows. URL: ?r=<room>[&demo=1][&status=1][&lang=de]

const q = new URLSearchParams(location.search);
// always load the newest module: the stamp changes on every page load, so OBS can never serve an old cached copy
const stamp = window.__adoStamp || Date.now();
const { OverlayRenderer, normalizeConfig, defaultConfig, demoState, OVERLAY_BUILD, adLangFor } =
  await import('./overlay-core.js?t=' + stamp);
const room = (q.get('r') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const showStatus = q.get('status') === '1';
// any language that has an ad label is accepted; without ?lang= the browser language is used
const lang = adLangFor(q.get('lang')) || adLangFor(navigator.language) || 'en';
const rend = new OverlayRenderer(stage, { lang });
rend.setConfig(defaultConfig());

function setStatus(t) { if (!showStatus) return; statusEl.style.display = 'block'; statusEl.textContent = t; }
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = 'scale(' + s + ')';
}
addEventListener('resize', fit); fit();

if (q.get('demo') === '1') {
  rend.setState(demoState());
  setStatus('demo');
} else if (!room) {
  setStatus('missing ?r=');
} else {
  let peer = null, conn = null, lastMsg = 0, dialAt = 0;
  const dial = () => {
    if (!peer || peer.destroyed || peer.disconnected || !peer.open) return;
    try { if (conn) { conn.removeAllListeners && conn.removeAllListeners(); conn.close(); } } catch (e) { /* ignore */ }
    dialAt = Date.now();
    const c = peer.connect('adplus-' + room, { reliable: true, serialization: 'json' });
    conn = c;
    c.on('open', () => { lastMsg = Date.now(); setStatus('connected · overlay ' + OVERLAY_BUILD); c.send({ t: 'hello', build: OVERLAY_BUILD }); });
    c.on('data', (m) => {
      if (!m || typeof m !== 'object') return;
      lastMsg = Date.now();
      if (m.t === 'cfg') rend.setConfig(normalizeConfig(m.cfg));
      else if (m.t === 'state') rend.setState(m.state);
      else if (m.t === 'fx') rend.playTest(!!m.match);
    });
    const lost = () => { if (conn === c) { setStatus('waiting for editor…'); setTimeout(() => { if (conn === c) dial(); }, 2000); } };
    c.on('close', lost); c.on('error', lost);
  };
  const start = () => {
    peer = new window.peerjs.Peer({ debug: 0 });
    peer.on('open', () => { setStatus('signalling ok'); dial(); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ignore */ } });
    peer.on('error', () => { setStatus('waiting for editor…'); setTimeout(() => { if (peer && peer.open) dial(); }, 3000); });
    peer.on('close', () => setTimeout(start, 3000));
  };
  start();
  // watchdog: redial when the host went silent (host pings every 5 s) - but never
  // while a dial attempt is still in progress (ICE can take a few seconds)
  setInterval(() => {
    if (!peer || !peer.open) return;
    const open = conn && conn.open;
    if (open && Date.now() - lastMsg > 20000) dial();
    else if (!open && Date.now() - dialAt > 15000) dial();
  }, 4000);
}
