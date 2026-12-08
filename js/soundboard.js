/* soundboard.js — audition page for every cue in js/sound.js */
(function () {
  'use strict';
  const CUES = [
    ['tick', '다음 비트마다 (뒤로 가면 더 낮고 작게)', '연필을 종이에 내려놓는 소리', '每次前进一拍；后退时更低更轻。铅笔轻落纸面。'],
    ['whoosh', '장면이 바뀔 때 · S18B 페이지 소스로 뒤집힐 때', '가벼운 바람이 일었다 사라짐 (뒤로 가면 거꾸로)', '切换场景；S18B 网页翻到源码时。一阵轻风起落（后退时倒放）。'],
    ['pen', '‘한 줄’ 선이 그려질 때', '연필로 천천히 긋는 한 획', '「一行」线条被画出时。铅笔缓缓划过纸面。'],
    ['key', 'S0 · 검색창에 ‘이성당’ 입력', '노트북 자판 (네 가지 타건)', 'S0 输入「이성당」。笔记本键盘（四种按键录音轮换）。'],
    ['count', '숫자가 올라갈 때 (25,176 · 19,035 · 51.1% 등)', '작은 톱니바퀴가 한 칸씩 (갈수록 높아짐)', '数字滚动时。小棘轮逐格咔嗒，越滚越高。'],
    ['stamp', 'S0 · S12 ‘사용 불가’ 도장', '전통 고무 도장 — 발표의 핵심 순간', 'S0、S12「不可用」印章。真实橡皮章，全场最重的一下。'],
    ['chime', 'S0 · 청중 O / X 투표 기록', '와인잔을 두 음으로 톡', 'S0 记录观众 O/X 投票。轻敲酒杯，两个音。'],
    ['step', 'S19 · 증거 사다리 / S18B · 공개 단계 (확인 전·측정 전 단계는 막힌 소리)', '같은 잔, 한 칸씩 높은 음 · 막힌 단계는 둔탁한 노크', 'S19 证据阶梯、S18B 公开进度逐级上升（同一只酒杯）；「未能测量 / 待确认」那一级是一声闷响。'],
    ['shimmer', 'S15 · 점 19,035개가 지도·막대로 모일 때', '모래가 흘러내리는 소리', 'S15 一万九千个点聚成地图/条形时。细沙流落。'],
    ['boom', 'S13 · 불꽃 (화면의 불꽃과 함께)', '실제 불꽃놀이, 멀리서 (세 가지)', 'S13 烟花，与画面同步。真实烟火录音，远处（三种轮换）。'],
    ['rain', 'S7–S8 · S11 비 오는 장면 (아주 작게 깔림)', '시골의 가는 빗소리 (끊김 없는 반복)', 'S7–S8、S11 下雨场景，极轻的乡间细雨铺底（无缝循环）。'],
    ['dim', 'B 화면 가리기 / 복귀', '전등 스위치 끄기 / 켜기', '按 B 黑屏/恢复。电灯开关「关 / 开」。'],
    ['tap', '버튼 · 목록 · 자료 창', '연필로 책상을 톡', '按钮、总览、资料窗口。铅笔轻敲桌面。'],
    ['bloom', 'S23 · ‘감사합니다’', '싱잉볼을 한 번 더 치고, 테두리를 문질러 울림', 'S23「감사합니다」。再敲一次钵，随后摩擦钵沿让它长鸣。'],
    ['act', '막이 바뀔 때 (Ⅰ · Ⅱ · Ⅲ · Ⅳ 장 표지)', '숨을 들이쉬듯 바람 → 티베트 싱잉볼 (막마다 한 음씩: 라 → 시 → 레 → 미)', '进入第Ⅰ–Ⅳ幕的幕卡。先一阵吸气般的风，再敲西藏颂钵；每一幕升高一级（A→B→D→E）。'],
    ['paper', '보고서·제안서 화면이 들어올 때', '봉투를 책상 위로 미는 소리', '报告页、提案页滑入时。信封滑过桌面。'],
    ['pop', 'S17 · 인터뷰 메시지가 하나씩 뜰 때', '작은 거품이 톡', 'S17 访谈消息逐条出现。小气泡轻破。'],
    ['send', 'S18 · 12. 8. 제출', '짧은 바람 + 유리 두 음', 'S18 12月8日提交。短促的风声接两声玻璃音。'],
    ['plot', 'S14 · 조회수 곡선이 그려질 때 (실제 값의 높낮이를 따라감)', '데이터를 소리로 — 크리스털 잔의 울림이 곡선을 따라감', 'S14 浏览曲线绘制时，水晶杯的嗡鸣音高跟随真实数值起伏（一个八度内）。'],
  ];
  const T = document.getElementById('t');
  const play = (n, o) => { Sound.unlock(); setTimeout(() => Sound.cue(n, Object.assign({ dur: n === 'rain' ? 4 : n === 'plot' ? 2.4 : undefined, i: 2, n: 2, vals: n === 'plot' ? [0, 0, 775, 400, 20, 12, 26, 8, 720, 75, 134, 172, 10] : undefined }, o || {})), 80); };
  CUES.forEach(([n, when, what, zh]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td class="n">' + n + '</td><td>' + when + '</td><td class="w">' + what + '</td><td class="z">' + zh + '</td><td class="b"></td>';
    const b = document.createElement('button'); b.textContent = '▶ 듣기'; b.onclick = () => play(n); tr.lastChild.appendChild(b);
    T.appendChild(tr);
  });
  // a short walk through the deck's sound, in order
  const DEMO = [[0, 'tick'], [0.9, 'tick'], [1.8, 'whoosh', { dur: 1.2 }], [2.6, 'pen', { dur: 1.3 }],
    [4.4, 'key'], [4.6, 'key'], [4.8, 'key'], [5.0, 'key'], [5.25, 'key'], [5.5, 'chime'], [6.6, 'stamp'],
    [7.8, 'rain', { dur: 4 }], [8.6, 'whoosh', { dur: 1.2 }],
    ...Array.from({ length: 18 }, (_, k) => [10.2 + k * 0.05 + k * k * 0.004, 'count', { p: k / 17 }]),
    [12, 'shimmer', { dur: 2.6 }], [14.2, 'boom'], [15, 'boom', { level: 0.7 }],
    [16.2, 'step', { i: 0 }], [16.55, 'step', { i: 1 }], [16.9, 'step', { i: 2 }], [17.25, 'step', { i: 3 }], [17.6, 'step', { i: 4, muted: true }],
    [18.6, 'act', { n: 2 }], [21.2, 'paper'], [21.9, 'pop'], [22.25, 'pop', { pitch: 1.12 }], [22.7, 'send'],
    [23.6, 'plot', { dur: 2.4, vals: [0, 0, 775, 400, 20, 12, 26, 8, 720, 75, 134, 172, 10] }], [26.6, 'bloom']];
  let timers = [];
  document.getElementById('demo').onclick = () => {
    Sound.unlock(); timers.forEach(clearTimeout);
    timers = DEMO.map(([t, n, o]) => setTimeout(() => Sound.cue(n, o), 150 + t * 1000));
  };
  const mute = document.getElementById('mute');
  const label = () => { mute.textContent = Sound.on ? '소리 켬 (발표 화면에도 적용)' : '소리 끔 (발표 화면에도 적용)'; };
  mute.onclick = () => { Sound.toggle(); label(); }; label();
  const vol = document.getElementById('vol'); vol.value = Sound.volume; vol.oninput = () => Sound.setVolume(+vol.value);
  // where every clip comes from (Freesound, all CC0)
  const C = document.getElementById('credits'), M = window.SFX_META;
  if (C && M) {
    const by = {}; Object.keys(M).forEach(k => { const m = M[k]; (by[m.fs] = by[m.fs] || { m, clips: [] }).clips.push(k); });
    C.innerHTML = '<tr><td colspan="4" class="h">출처 · 来源 — Freesound (모두 CC0 · 均为 CC0)</td></tr>' + Object.keys(by).map(id => { const x = by[id];
      return '<tr><td class="n">fs:' + id + '</td><td>' + x.m.title.replace(/</g, '&lt;') + '</td><td class="w">' + x.m.by.replace(/</g, '&lt;') + '</td><td class="z">' + x.clips.join(' · ') + '</td></tr>'; }).join('');
  }
  window.SOUND_DEMO = DEMO; // used by the WAV preview export (presentation_src/tools/sound_preview.mjs)
})();
