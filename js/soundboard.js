/* soundboard.js — audition page for every cue in js/sound.js */
(function () {
  'use strict';
  const CUES = [
    ['tick', '다음 비트마다 (뒤로 가면 더 낮고 작게)', '종이를 톡 치는 소리', '每次前进一拍；后退时更低更轻。纸面轻敲。'],
    ['whoosh', '장면이 바뀔 때 · S18B 페이지 소스로 뒤집힐 때', '종이 사이로 지나가는 바람', '切换场景；S18B 网页翻到源码时。纸页间的风声。'],
    ['pen', '‘한 줄’ 선이 그려질 때', '펜촉이 종이를 긋는 소리', '「一行」线条被画出时。笔尖划纸。'],
    ['key', 'S0 · 검색창에 ‘이성당’ 입력', '부드러운 키보드', 'S0 输入「이성당」。轻柔键盘声。'],
    ['count', '숫자가 올라갈 때 (25,176 · 19,035 · 51.1% 등)', '가는 톱니', '数字滚动时。细密棘轮声。'],
    ['stamp', 'S0 · S12 ‘사용 불가’ 도장', '고무 도장 — 발표의 핵심 순간', 'S0、S12「不可用」印章。全场最重的一下。'],
    ['chime', 'S0 · 청중 O / X 투표 기록', '유리 두 음', 'S0 记录观众 O/X 投票。两声玻璃音。'],
    ['step', 'S19 · 증거 사다리 / S18B · 공개 단계 (확인 전·측정 전 단계는 막힌 소리)', '한 칸씩 올라가는 음', 'S19 证据阶梯、S18B 公开进度逐级上升；「未能测量 / 待确认」那一级是闷音。'],
    ['shimmer', 'S15 · 점 19,035개가 지도·막대로 모일 때', '모래알이 흐르는 소리', 'S15 一万九千个点聚成地图/条形时。流沙声。'],
    ['boom', 'S13 · 불꽃 (화면의 불꽃과 함께)', '먼 곳의 불꽃', 'S13 烟花，与画面同步。远处的烟火。'],
    ['rain', 'S7–S8 · S11 비 오는 장면 (아주 작게 깔림)', '빗소리', 'S7–S8、S11 下雨场景，极轻的雨声铺底。'],
    ['dim', 'B 화면 가리기 / 복귀', '낮은 숨', '按 B 黑屏/恢复。低沉的呼吸。'],
    ['tap', '버튼 · 목록 · 자료 창', '작은 클릭', '按钮、总览、资料窗口。小咔嗒。'],
    ['bloom', 'S23 · ‘감사합니다’', '따뜻한 화음', 'S23「감사합니다」。温暖的和弦。'],
    ['act', '막이 바뀔 때 (Ⅰ · Ⅱ · Ⅲ · Ⅳ 장 표지)', '펠트로 친 싱잉볼 — 막마다 한 음씩 올라감', '进入第Ⅰ–Ⅳ幕的幕卡。毡槌敲钵，每一幕音高上升一级。'],
    ['paper', '보고서·제안서 화면이 들어올 때', '종이 한 장이 책상에 놓이는 소리', '报告页、提案页滑入时。一张纸落在桌面。'],
    ['pop', 'S17 · 인터뷰 메시지가 하나씩 뜰 때', '작은 물방울', 'S17 访谈消息逐条出现。小气泡。'],
    ['send', 'S18 · 12. 8. 제출', '짧게 올라가는 유리음', 'S18 12月8日提交。短促上扬的玻璃音。'],
    ['plot', 'S14 · 조회수 곡선이 그려질 때 (실제 값의 높낮이를 따라감)', '데이터를 소리로 — 아주 작은 사인파', 'S14 浏览曲线绘制时，音高跟随真实数值起伏。极轻的正弦波。'],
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
  window.SOUND_DEMO = DEMO; // used by the WAV preview export (presentation_src/tools/sound_preview.mjs)
})();
