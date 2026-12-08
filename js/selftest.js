/* selftest.js — offline pre-show check: fonts, media files, video decode, WebGL, screen, frame rate. */
(function () {
  'use strict';
  const QKEY = 'gcp-gunsan-live:q';
  const T = document.getElementById('t');
  const row = (name) => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + name + '</td><td><span class="st run">확인 중</span></td><td></td>';
    T.appendChild(tr);
    return (st, msg) => { const s = tr.children[1].firstChild; s.className = 'st ' + st; s.textContent = { ok: '정상', warn: '주의', bad: '문제', run: '확인 중' }[st]; tr.children[2].innerHTML = msg; };
  };
  const rFont = row('글꼴'), rFiles = row('이미지·자료 파일'), rVideo = row('시연 영상'), rGL = row('WebGL (점 19,035개)'), rScreen = row('화면 해상도'), rFps = row('애니메이션 속도'), rStore = row('저장 공간'), rSound = row('소리');
  const res = {};

  // 1 fonts
  (async () => {
    const want = [['Pretendard', '600 40px Pretendard'], ['Hahmlet', '600 40px Hahmlet'], ['Plex Mono', '500 20px "Plex Mono"']];
    try { await Promise.all(want.map(w => document.fonts.load(w[1], '한글 Aa 0'))); } catch (e) { /* */ }
    const miss = want.filter(w => !document.fonts.check(w[1], '한글 Aa 0')).map(w => w[0]);
    res.font = !miss.length;
    rFont(miss.length ? 'bad' : 'ok', miss.length ? '불러오지 못함: ' + miss.join(', ') + ' — 폴더 전체를 복사했는지 확인' : '<span class="fontrow"><span style="font-family:Hahmlet;font-weight:600">한 줄의 간격</span><span style="font-family:Pretendard">본문 Pretendard</span><span class="mono">19,035</span></span>');
  })();

  // 2 files: decode every image; fonts/video are checked by existence via fetch-free loading
  (async () => {
    const M = window.MANIFEST || [];
    const imgs = M.filter(f => /\.(webp|jpe?g|png|svg)$/i.test(f[0]));
    let bad = [], done = 0;
    await Promise.all(imgs.map(f => new Promise(ok => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => bad.push(f[0])).finally(() => { done++; ok(); }); };
      im.onerror = () => { bad.push(f[0]); done++; ok(); };
      im.src = f[0];
    })));
    const mb = (M.reduce((s, f) => s + f[1], 0) / 1e6).toFixed(1);
    res.files = !bad.length && imgs.length > 0;
    rFiles(!imgs.length ? 'bad' : bad.length ? 'bad' : 'ok', !imgs.length ? 'js/manifest.js 없음' : bad.length ? '열 수 없는 파일 ' + bad.length + '개: ' + bad.slice(0, 4).join(', ') : '이미지 ' + imgs.length + '개 모두 열림 · 전체 자료 ' + M.length + '개 (' + mb + ' MB)');
  })();

  // 3 video
  (() => {
    const v = document.getElementById('v'); let settled = false;
    const fin = (st, msg) => { if (settled) return; settled = true; res.video = st === 'ok'; rVideo(st, msg); };
    v.addEventListener('loadeddata', () => {
      v.currentTime = 20;
      v.addEventListener('seeked', () => {
        v.play().then(() => setTimeout(() => { fin(v.currentTime > 20 ? 'ok' : 'warn', '길이 ' + v.duration.toFixed(1) + '초 · ' + v.videoWidth + '×' + v.videoHeight + ' · 재생·탐색 정상'); v.pause(); }, 700)).catch(() => fin('warn', '자동 재생이 막혀 있음 — 발표 화면에서는 키를 누른 뒤 재생되므로 대부분 문제없음'));
      }, { once: true });
    }, { once: true });
    v.addEventListener('error', () => fin('bad', '영상을 열 수 없음 (media/video/demo.mp4) — 대신 S16은 정지 화면 단계로 진행 가능'));
    setTimeout(() => fin('warn', '응답 없음 (8초) — 영상 코덱 확인 필요'), 8000);
    v.src = 'media/video/demo.mp4';
  })();

  // 4 WebGL
  (() => {
    let gl = null; try { gl = document.createElement('canvas').getContext('webgl', { antialias: false }); } catch (e) { /* */ }
    res.gl = !!gl;
    let info = '';
    if (gl) { const d = gl.getExtension('WEBGL_debug_renderer_info'); info = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); }
    rGL(gl ? 'ok' : 'warn', gl ? '사용 가능 · ' + String(info).slice(0, 80) : 'WebGL 없음 — 점 지도는 2D 캔버스로 대체되어 느릴 수 있음 → “안전” 권장');
  })();

  // 5 screen
  (() => {
    const w = screen.width * devicePixelRatio, hgt = screen.height * devicePixelRatio, ar = screen.width / screen.height;
    const st = Math.abs(ar - 16 / 9) < 0.02 ? 'ok' : 'warn';
    rScreen(st, screen.width + '×' + screen.height + ' (배율 ' + devicePixelRatio + ', 실제 ' + Math.round(w) + '×' + Math.round(hgt) + ') · ' + (st === 'ok' ? '16:9' : '16:9가 아니므로 위아래 또는 좌우에 여백이 생김 — 정상'));
    res.px = w * hgt;
  })();

  // 6 frame rate under a representative load (blurred, blended layers)
  (() => {
    const box = document.getElementById('spin'); let n = 0, t0 = 0, worst = 0, last = 0;
    const loop = t => {
      if (!t0) { t0 = t; last = t; }
      worst = Math.max(worst, t - last); last = t; n++;
      box.style.transform = 'rotate(' + (t / 3) + 'deg)';
      if (t - t0 < 2500) requestAnimationFrame(loop);
      else {
        const fps = n / ((t - t0) / 1000); res.fps = fps; box.style.display = 'none';
        rFps(fps >= 50 ? 'ok' : fps >= 35 ? 'warn' : 'bad', Math.round(fps) + ' fps · 가장 긴 프레임 ' + Math.round(worst) + 'ms' + (document.hidden ? ' (창이 가려져 있어 낮게 측정됨)' : ''));
        recommend();
      }
    };
    setTimeout(() => requestAnimationFrame(loop), 600);
  })();

  // 7 storage (resume position / quality)
  (() => { let ok = false; try { localStorage.setItem('gcp-gunsan-live:t', '1'); ok = localStorage.getItem('gcp-gunsan-live:t') === '1'; localStorage.removeItem('gcp-gunsan-live:t'); } catch (e) { /* */ } rStore(ok ? 'ok' : 'warn', ok ? '위치 저장·이어서 하기(R) 가능' : '저장 불가 — 발표는 되지만 이어서 하기(R)는 동작하지 않음'); })();

  // 8 sound: recorded clips embedded in js/sfx_bank.js (synthesized fallback). Needs one click before the browser lets it play.
  (() => {
    if (!window.Sound || !(window.AudioContext || window.webkitAudioContext)) { rSound('warn', '이 브라우저는 소리를 낼 수 없음 — 발표는 소리 없이 정상 진행'); return; }
    const b = document.createElement('button'); b.className = 'ghost'; b.textContent = '소리 듣기'; b.style.cssText = 'padding:8px 14px;font-size:14px;margin-left:12px';
    const nClips = window.SFX_BANK ? Object.keys(SFX_BANK).length : 0;
    rSound(nClips ? 'ok' : 'warn', (nClips ? '녹음 효과음 ' + nClips + '개 내장 (Freesound · CC0)' : 'js/sfx_bank.js 없음 — 합성음으로 대체해 진행') + ' · ' + (Sound.on ? '켜짐' : '꺼짐 (발표 화면에서 M 키)') + ' · 스피커 확인 →');
    T.lastChild.children[2].appendChild(b);
    b.onclick = () => { Sound.unlock(); setTimeout(() => { [['tick', 0], ['whoosh', 0.35], ['stamp', 1.3], ['chime', 1.9]].forEach(([n, d]) => setTimeout(() => Sound.cue(n), d * 1000)); }, 120); };
  })();

  let rec = 'high';
  function recommend() {
    rec = !res.gl || res.fps < 35 ? 'safe' : (res.fps < 50 || res.px > 3840 * 2160 * 1.01) ? 'balanced' : 'high';
    const name = { high: '고화질 (high)', balanced: '균형 (balanced)', safe: '안전 (safe)' }[rec];
    document.getElementById('rec').textContent = name;
    const b = document.getElementById('go'); b.disabled = false;
  }
  const start = q => { try { localStorage.setItem(QKEY, q); } catch (e) { /* */ } location.href = 'index.html'; };
  document.getElementById('go').onclick = () => start(rec);
  document.querySelectorAll('button[data-q]').forEach(b => { b.onclick = () => start(b.dataset.q); });
})();
