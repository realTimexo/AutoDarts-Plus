// AutoDarts+ Streamer – live match capture (content script, play.autodarts.*)
// Turns the raw match frames (from src/core/pageScript.js) into a small,
// validated state object and stores it in chrome.storage.local ("adLiveState")
// where the Overlay-Editor window picks it up and forwards it to OBS.
(function () {
  if (window.adLive) return;

  const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n || 80) : v == null ? '' : String(v).slice(0, n || 80));
  const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"'<>]{1,400}$/i.test(u) ? u : '');

  function dartLabel(seg) {
    if (!seg) return 'MISS';
    const n = num(seg.number, 0), mult = num(seg.multiplier, 0), bed = String(seg.bed || '');
    if (bed === 'Outside' || (n === 0 && mult === 0)) return 'MISS';
    if (n === 25) return mult === 2 ? 'BULL' : '25';
    if (mult === 3) return 'T' + n;
    if (mult === 2) return 'D' + n;
    return String(n);
  }
  const dartPoints = (seg) => (seg ? num(seg.number, 0) * num(seg.multiplier, 0) : 0);
  const mapDarts = (throws) => (Array.isArray(throws) ? throws : []).slice(0, 3).map(t => ({
    l: dartLabel(t && t.segment), p: dartPoints(t && t.segment),
    x: t && t.coords ? num(t.coords.x, NaN) : NaN, y: t && t.coords ? num(t.coords.y, NaN) : NaN,
  })).map(d => ({ l: d.l, p: d.p, x: Number.isFinite(d.x) ? d.x : null, y: Number.isFinite(d.y) ? d.y : null }));

  const MODE = { Straight: 'S', Double: 'D', Master: 'M', Open: 'O' };

  function build(m) {
    const players = (Array.isArray(m.players) ? m.players : []).map((p, i) => ({ p, i }))
      .sort((a, b) => num(a.p && a.p.index, a.i) - num(b.p && b.p.index, b.i));
    const turns = Array.isArray(m.turns) ? m.turns : [];
    const cur = num(m.player, 0);
    const curId = m.players && m.players[cur] ? m.players[cur].id : null;
    const finished = !!(m.finished || m.gameFinished);
    const settings = m.settings || {};
    const variant = str(m.variant, 20);
    const base = num(settings.baseScore, 0);
    const inM = MODE[settings.inMode] || '', outM = MODE[settings.outMode] || '';
    const legsToWin = num(m.legs, 0), setsToWin = num(m.sets, 0);
    let game = variant;
    if (variant === 'X01') game = 'X01 ' + base + (inM || outM ? ' · ' + inM + 'I-' + outM + 'O' : '');
    if (legsToWin) game += ' · First to ' + legsToWin + (legsToWin === 1 ? ' Leg' : ' Legs');
    if (setsToWin) game += ' · ' + setsToWin + (setsToWin === 1 ? ' Set' : ' Sets');

    // newest turn first
    const t0 = turns[0];
    const liveTurn = t0 && !t0.finishedAt && t0.playerId === curId ? t0 : null;
    const out = [];
    players.forEach(({ p, i }) => {
      const st = (m.stats && m.stats[i] && m.stats[i].matchStats) || {};
      const sc = m.scores && m.scores[i] ? m.scores[i] : {};
      const lastTurn = turns.find(t => t && t.playerId === p.id && t.finishedAt);
      let co = num(st.checkoutPercent, NaN);
      if (Number.isFinite(co) && co <= 1) co *= 100;
      out.push({
        name: str(p.name, 40), avatar: safeUrl(p.avatarUrl),
        remaining: num(m.gameScores && m.gameScores[i], 0),
        legs: num(sc.legs, 0), sets: num(sc.sets, 0),
        avg: num(st.average, NaN), first9: num(st.first9Average, NaN), checkout: co,
        last: lastTurn ? num(lastTurn.points, 0) : null,
        lastDarts: lastTurn ? mapDarts(lastTurn.throws).map(d => d.l) : [],
        throwing: !finished && i === cur,
        winner: finished && num(m.winner, -1) === i,
      });
    });
    const sanitize = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null);
    out.forEach(o => { o.avg = sanitize(o.avg); o.first9 = sanitize(o.first9); o.checkout = sanitize(o.checkout); });
    let visit = null;
    if (liveTurn && !finished) {
      const d = mapDarts(liveTurn.throws);
      visit = { seat: cur, name: str(m.players[cur] && m.players[cur].name, 40), darts: d,
        total: d.reduce((a, b) => a + b.p, 0), busted: !!liveTurn.busted };
    }
    return {
      v: 1, active: true, matchId: str(m.id, 60), variant, game, base, inMode: inM, outMode: outM,
      leg: num(m.leg, 0), set: num(m.set, 0), legsToWin, setsToWin, finished, players: out, visit, ts: Date.now(),
    };
  }

  let pending = null, timer = null, lastWrite = 0, currentId = '';
  const idInUrl = () => { const m = location.pathname.match(/\/matches\/([^/?#]+)/); return m ? m[1] : ''; };

  function write(state) {
    try { chrome.storage.local.set({ adLiveState: state }); } catch (e) {}
  }
  function schedule(state) {
    pending = state;
    const wait = Math.max(0, 150 - (Date.now() - lastWrite));
    if (timer) return;
    timer = setTimeout(() => { timer = null; lastWrite = Date.now(); write(pending); }, wait);
  }

  window.addEventListener('message', (ev) => {
    if (ev.source !== window || !ev.data || ev.data.source !== 'adplus-ws' || !ev.data.match) return;
    const m = ev.data.match;
    const urlId = idInUrl();
    if (urlId && m.id !== urlId) return;
    try { currentId = m.id; schedule(build(m)); } catch (e) {}
  });

  window.adLive = {
    onUrl() {
      if (!idInUrl() && currentId) {
        currentId = '';
        schedule({ v: 1, active: false, matchId: '', variant: '', game: '', base: 0, inMode: '', outMode: '', leg: 0, set: 0,
          legsToWin: 0, setsToWin: 0, finished: false, players: [], visit: null, ts: Date.now() });
      }
    },
    openEditor() {
      try {
        const lang = window.adTourney && window.adTourney.getLang ? window.adTourney.getLang() : 'en';
        chrome.storage.local.set({ adLang: lang });
      } catch (e) {}
      try { chrome.runtime.sendMessage({ type: 'adOpenStreamer' }); } catch (e) {}
    },
  };
})();
