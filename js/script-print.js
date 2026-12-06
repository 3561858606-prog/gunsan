/* script-print.js — renders window.SCRIPT as a printable A4 script (Cmd/Ctrl+P). */
(function () {
  'use strict';
  const S = window.SCRIPT || [], P = document.getElementById('p');
  const esc = s => String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const total = S.reduce((a, sc) => a + sc.beats.reduce((b, x) => b + (x.t || 0), 0), 0);
  let html = '<h1>한 줄의 간격 — 발표 대본</h1><div class="meta">GCP 세계와 시민 G22분반 · 비수도권 서포터즈 · 계획 시간 합계 ' + mmss(total) + ' · 장면 ' + S.length + '개 · 비트 ' + S.reduce((a, s) => a + s.beats.length, 0) + '개<br>한국어 = 말할 문장 · 中文 = 释义/提示（不念） · 오른쪽 시간 = 누적 시작 시각</div>' +
    '<div class="keys">→ / Space 다음 · ← 이전 · 1–9 장 이동 · 0 질의응답 자료 · G 전체 보기 · B 화면 가리기 · P 발표자 화면 · F 전체 화면 · Q 화질 · R 이어서 하기 · M 소리</div>';
  let acc = 0, lastAct = null;
  S.forEach(sc => {
    const dur = sc.beats.reduce((a, b) => a + (b.t || 0), 0);
    if (sc.act !== lastAct && sc.act) { html += '<div class="act">' + esc(sc.act) + '</div>'; lastAct = sc.act; }
    html += '<section class="sc"><div class="sch"><span class="id">' + sc.id + '</span><b>' + esc(sc.title) + '</b>' + (sc.ch != null ? '<span class="tm">키 ' + sc.ch + '</span>' : '') + '<span class="tm">' + mmss(acc) + ' → ' + mmss(acc + dur) + ' (' + dur + '초)</span></div>';
    sc.beats.forEach((b, k) => {
      html += '<div class="bt"><div class="n">' + (k + 1) + '<br>' + (b.t || 0) + 's</div><div><div class="ko">' + esc(b.ko) + '</div>' + (b.zh ? '<div class="zh">' + esc(b.zh) + '</div>' : '') + (b.src ? '<div class="src">화면 출처 · ' + esc(b.src) + '</div>' : '') + '</div></div>';
    });
    html += '</section>'; acc += dur;
  });
  P.innerHTML = html;
})();
