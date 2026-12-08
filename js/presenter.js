/* presenter.js — speaker view. Talks to the main window via postMessage (works over file://).
   Receives {type:'state', id, i, beat}; sends {type:'hello'} and {type:'cmd', cmd:'next'|'prev'|'go'|'black'|'sound'}. */
(function () {
  'use strict';
  const S = window.SCRIPT || [];
  const $ = id => document.getElementById(id);
  const KEY = 'gcp-gunsan-live:presenter';
  const mmss = s => { const neg = s < 0; s = Math.abs(Math.round(s)); return (neg ? '−' : '') + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  // planned start time of every beat (seconds from S0 b0)
  const flat = []; let acc = 0;
  S.forEach((sc, i) => sc.beats.forEach((b, k) => { flat.push({ i, k, id: sc.id, start: acc, t: b.t || 0 }); acc += b.t || 0; }));
  const TOTAL = acc;
  const idx = (i, k) => flat.findIndex(f => f.i === i && f.k === k);

  let st = { i: 0, beat: 0, id: 'SB' }, lastMsg = 0, t0 = null, sceneT0 = Date.now(), curId = null;
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.t0) t0 = s.t0; if (s.fs) document.documentElement.style.setProperty('--fs', s.fs); } catch (e) { /* */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ t0, fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim() })); } catch (e) { /* */ } };

  const main = () => window.opener && !window.opener.closed ? window.opener : null;
  const send = m => { const w = main(); if (w) w.postMessage(m, location.protocol === 'file:' ? '*' : location.origin); };
  const cmd = (c, extra) => send(Object.assign({ type: 'cmd', cmd: c }, extra || {}));

  // scene list
  const list = $('list'); let lastAct = null;
  S.forEach((sc, i) => {
    if (sc.act !== lastAct && sc.act) { const a = document.createElement('li'); a.className = 'a-row'; a.innerHTML = '<span class="a">' + sc.act + '</span>'; a.style.cursor = 'default'; list.appendChild(a); lastAct = sc.act; }
    const li = document.createElement('li'); li.dataset.i = i;
    const dur = sc.beats.reduce((s, b) => s + (b.t || 0), 0);
    li.innerHTML = '<span class="k">' + (sc.ch != null ? sc.ch : '') + '</span><span>' + sc.id + ' · ' + sc.title + '</span><span class="d">' + (dur ? mmss(dur) : '') + '</span>';
    li.onclick = () => cmd('go', { i, beat: 0 });
    list.appendChild(li);
  });

  function render() {
    const sc = S[st.i]; if (!sc) return;
    const b = sc.beats[st.beat] || {};
    let nsc = sc, nk = st.beat + 1;
    if (nk >= sc.beats.length) { nsc = S[st.i + 1]; nk = 0; }
    const nb = nsc && nsc.beats[nk];
    $('act').textContent = sc.act || '';
    $('title').textContent = sc.title;
    $('pos').textContent = sc.id + ' · ' + (st.beat + 1) + '/' + sc.beats.length;
    $('curMeta').textContent = sc.id + ' b' + st.beat + (b.t ? ' · 계획 ' + b.t + '초' : '');
    $('curKo').textContent = b.ko || '';
    $('curZh').textContent = b.zh || '';
    $('curSrc').textContent = b.src ? '화면 출처 · ' + b.src : '';
    $('nxtMeta').textContent = nb ? (nsc !== sc ? nsc.id + ' · ' + nsc.title : sc.id + ' b' + nk) : '';
    $('nxtKo').textContent = nb ? nb.ko : (sc.terminal || st.i >= S.length - 1 ? '— 마지막 화면입니다 (0 키: 질의응답 자료)' : '');
    $('nxtZh').textContent = nb ? nb.zh || '' : '';
    [...list.children].forEach(li => { if (li.dataset.i == null) return; const i = +li.dataset.i; li.classList.toggle('on', i === st.i); li.classList.toggle('done', i < st.i); });
    const on = list.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function tick() {
    const now = Date.now();
    const d = new Date(); $('tNow').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const el = t0 ? (now - t0) / 1000 : 0;
    $('tTotal').textContent = mmss(el);
    $('tScene').textContent = mmss((now - sceneT0) / 1000);
    const f = flat[idx(st.i, st.beat)];
    const plan = f ? f.start : 0;
    const delta = t0 ? el - plan : 0;
    const td = $('tDelta'); td.textContent = (delta > 0 ? '+' : delta < 0 ? '' : '±') + mmss(delta).replace(/^00:/, '0:');
    td.className = 'mono ' + (delta > 20 ? 'late' : delta < -20 ? 'early' : '');
    $('barPlan').style.width = Math.min(100, (plan / TOTAL) * 100) + '%';
    $('barReal').style.width = Math.min(100, (el / TOTAL) * 100) + '%';
    const ok = now - lastMsg < 5000 && main();
    const lk = $('link'); lk.classList.toggle('ok', !!ok);
    lk.textContent = ok ? '● 본 화면과 연결됨' : '● 연결 끊김 — 본 화면에서 P 키로 다시 여세요';
  }
  window.addEventListener('message', e => {
    if (!main() || e.source !== main() || (location.protocol !== 'file:' && e.origin !== location.origin)) return;
    const m = e.data || {};
    if (m.type !== 'state') return;
    lastMsg = Date.now();
    if (m.id !== curId) { sceneT0 = Date.now(); curId = m.id; }
    if (!t0 && m.id !== 'SB') { t0 = Date.now(); persist(); }
    st = m; render();
    if (typeof m.snd === 'boolean') $('bSound').textContent = m.snd ? '소리 켬 (M)' : '소리 끔 (M)';
  });
  // keep the link alive (the main window answers every hello with its state)
  const hello = () => send({ type: 'hello' });
  let lastPulse = 0;
  function pulse(now) {
    if (now - lastPulse >= 30 && main()) {
      lastPulse = now;
      send({ type: 'frame' });
    }
    requestAnimationFrame(pulse);
  }
  requestAnimationFrame(pulse);
  hello(); setInterval(hello, 2000); setInterval(tick, 250);

  $('bNext').onclick = () => cmd('next');
  $('bPrev').onclick = () => cmd('prev');
  $('bBlack').onclick = () => cmd('black');
  $('bSound').onclick = () => cmd('sound');
  $('bReset').onclick = () => { t0 = st.id !== 'SB' ? Date.now() : null; sceneT0 = Date.now(); persist(); tick(); };
  let fs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')) || 1;
  const size = d => { fs = Math.max(0.7, Math.min(1.6, fs + d)); document.documentElement.style.setProperty('--fs', fs); persist(); };
  $('bSize').onclick = () => size(fs >= 1.5 ? -0.6 : 0.15);
  window.addEventListener('keydown', e => {
    const k = e.key;
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); cmd('next'); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); cmd('prev'); }
    else if (k === 'b' || k === 'B' || k === '.') cmd('black');
    else if (k === 'm' || k === 'M') cmd('sound');
    else if (k === 't' || k === 'T') $('bReset').click();
    else if (k === '+' || k === '=') size(0.1);
    else if (k === '-') size(-0.1);
  });
  render(); tick();
})();
