// AutoDarts+ OBS overlay page: connects (WebRTC via PeerJS) to the Overlay-Editor
// window and renders exactly what the editor shows. URL: ?r=<room>[&demo=1][&status=1][&lang=de]
import { OverlayRenderer, normalizeConfig, defaultConfig, demoState, emptyState } from './overlay-core.js';

const q = new URLSearchParams(location.search);
const room = (q.get('r') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const showStatus = q.get('status') === '1';
const lang = ['de', 'en', 'nl'].includes(q.get('lang')) ? q.get('lang') : 'en';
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
  let peer = null, conn = null, lastMsg = 0, timer = null;
  const connect = () => {
    try { if (conn) conn.close(); } catch (e) { /* ignore */ }
    if (!peer || peer.destroyed || peer.disconnected) return;
    conn = peer.connect('adplus-' + room, { reliable: true, serialization: 'json' });
    conn.on('open', () => { lastMsg = Date.now(); setStatus('connected'); conn.send({ t: 'hello' }); });
    conn.on('data', (m) => {
      if (!m || typeof m !== 'object') return;
      lastMsg = Date.now();
      if (m.t === 'cfg') rend.setConfig(normalizeConfig(m.cfg));
      else if (m.t === 'state') rend.setState(m.state);
    });
    conn.on('close', () => { setStatus('waiting for editor…'); rend.setState(emptyState()); });
    conn.on('error', () => setStatus('error – retrying'));
  };
  const start = () => {
    peer = new window.peerjs.Peer({ debug: 0 });
    peer.on('open', () => { setStatus('signalling ok'); connect(); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ignore */ } });
    peer.on('error', () => setStatus('waiting for editor…'));
    peer.on('close', () => setTimeout(start, 3000));
  };
  start();
  // watchdog: re-dial when the host went silent (host pings every 10 s)
  timer = setInterval(() => {
    if (!peer || peer.destroyed) return;
    if (!conn || !conn.open || Date.now() - lastMsg > 30000) connect();
  }, 5000);
  void timer;
}
