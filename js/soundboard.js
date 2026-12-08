/* soundboard.js — audition page for every cue in js/sound.js */
(function () {
  'use strict';
  const CUES = [
    ['turn', '장면이 바뀔 때 (뒤로 가면 더 짧고 작게)', '실제 종이 한 장을 넘기는 소리 — 넘기는 순간이 화면 전환 한가운데에 맞춰짐 (밝은 장면 / 어두운 장면용 여러 가지)', '切换场景时：真实的翻页声，「啪」的那一下正好落在新旧画面交叠处；亮场景与暗场景各用几种不同的翻页录音（后退时更短更轻）。'],
    ['act', '막이 바뀔 때 (Ⅰ · Ⅱ · Ⅲ · Ⅳ 장 표지)', '막마다 다른 한 소리, 숫자가 떠오를 때: Ⅰ 두꺼운 책을 덮음 · Ⅱ 멀리서 뱃고동 · Ⅲ 사무용 도장 · Ⅳ 펜을 내려놓음', '进入第Ⅰ–Ⅳ幕：每幕一个不同的实物声，落在幕号浮现时——Ⅰ 合上厚书 · Ⅱ 远处汽笛 · Ⅲ 办公印章 · Ⅳ 放下钢笔。'],
    ['tick', '다음 비트 — 다른 소리가 없을 때만', '연필을 종이에 내려놓거나 톡 치는 소리 (네 가지)', '前进一拍且这一拍开头没有其他声音时：铅笔轻落/轻敲（四种轮换）。'],
    ['write', '제목 글자가 올라올 때', '연필로 쓰는 소리 — 글자가 올라오는 시간만큼 (아홉 가지, 세 녹음)', '标题文字浮现时：铅笔书写，长短跟着文字浮现的时间（三段原始录音、九种切片）。'],
    ['place', '카드·메모·도표가 들어올 때', '종이 한 장을 책상 위로 밂 — 카드가 멈추는 순간에 가장 크게 (아홉 가지, 네 녹음)', '卡片、笔记、图表进入时：一张纸滑到桌上，最响的一下落在卡片停住的那一刻（四段原始录音、九种切片）。'],
    ['spread', '카드 여러 장이 차례로 놓일 때', '종이를 펼쳐 놓는 한 동작 + 마지막 장이 놓이는 소리', '多张卡片依次出现时：一个连续的铺纸动作，最后一张落定时再轻轻一下（不再一张一响）。'],
    ['photo', '사진이 현상되듯 나타날 때', '사진 인화지를 나무 책상 위로 미는 소리', '照片像显影一样出现时：相纸滑过木桌。'],
    ['device', '휴대폰·모니터·화면 캡처가 들어올 때', '휴대폰을 책상에 내려놓는 소리', '手机、显示器、截图进入时：手机放到桌上。'],
    ['map', '지도가 나타나거나 확대될 때', '종이 지도를 펼치는 소리', '地图出现或放大时：展开一张纸质地图。'],
    ['pen', '‘한 줄’ 선이 그려질 때 · 도표의 선', '연필로 천천히 긋는 한 획', '「一行」线条被画出、图表连线时：铅笔缓缓划过纸面。'],
    ['mark', '형광펜 강조 · 화면이 닦이듯 바뀔 때', '형광펜/마커로 긋는 소리', '荧光笔强调、画面擦除式切换时：马克笔划过。'],
    ['bar', '막대그래프가 자랄 때', '마커로 빠르게 한 번 긋는 소리', '条形图生长时：马克笔快速一划。'],
    ['check', 'S19 · 증거 사다리 / S18B · 공개 단계 / 체크리스트', '연필로 ✓ 표시 (확인 전·측정 전 단계는 연필로 톡 치기만)', 'S19 证据阶梯、S18B 公开进度、清单：铅笔打勾；「待确认 / 未测量」那一级只是铅笔轻点一下。'],
    ['dots', '작은 점·칸이 여러 개 나타날 때', '연필로 점을 하나씩 찍는 소리', '许多小点、小格出现时：铅笔一点一点地点。'],
    ['flip', 'S18B · 주소 카드가 뒤집힐 때', '카드를 책상 위에서 뒤집는 소리', 'S18B 网址卡片翻转时：桌上翻牌。'],
    ['click', 'S16 · 사이트 검색 조건 더하기 · 제출 버튼', '실제 마우스 클릭', 'S16 网站添加筛选条件、提交按钮：真实的鼠标点击。'],
    ['tap', '버튼 · 목록 · 자료 창', '조용한 마우스 클릭', '按钮、总览、资料窗口：轻的鼠标点击。'],
    ['pop', 'S17 · 인터뷰 메시지가 하나씩 뜰 때', '손끝으로 휴대폰 화면을 톡', 'S17 访谈消息逐条出现：指尖轻点手机屏幕。'],
    ['roll', '숫자가 올라갈 때 (25,176 · 51.1% · 2,554)', '자전거 프리휠이 점점 느려지며 멈추는 소리 — 숫자와 함께 느려짐', '数字滚动时：自行车飞轮滑行、逐渐变慢直到停下，和数字一起减速。'],
    ['count', '숫자가 멈출 때', '계수기를 한 번 딸깍', '数字停住时：计数器「咔」一声。'],
    ['key', 'S0 · S18B 주소 입력', '노트북 자판 (네 가지 타건)', 'S0、S18B 输入时：笔记本键盘（四种按键录音轮换）。'],
    ['stamp', 'S0 · S12 ‘사용 불가’ 도장', '전통 고무 도장 — 발표의 핵심 순간', 'S0、S12「不可用」印章：真实橡皮章，全场最重的一下。'],
    ['chime', 'S0 · 청중 O / X 투표 기록', '와인잔을 두 번 톡 (O는 한 음 위, X는 한 음 아래)', 'S0 记录观众 O/X 投票：轻敲酒杯两下（O 高一个全音，X 低一个全音）。'],
    ['shimmer', 'S15 · 점 19,035개가 지도·막대로 모일 때', '모래가 흘러내리는 소리', 'S15 一万九千个点聚成地图/条形时：细沙流落。'],
    ['boom', 'S13 · 불꽃 (화면의 불꽃과 함께)', '실제 불꽃놀이, 멀리서 (세 가지)', 'S13 烟花，与画面同步：真实烟火录音，远处（三种轮换）。'],
    ['rain', 'S7–S8 · S11 비 오는 장면 (아주 작게 깔림)', '시골의 가는 빗소리 (끊김 없는 반복)', 'S7–S8、S11 下雨场景：极轻的乡间细雨铺底（无缝循环）。'],
    ['market', 'S11–S12 · 시장 답사 장면 (아주 작게 깔림)', '서울 남대문시장 현장 녹음 (끊김 없는 반복)', 'S11–S12 市场走访场景：首尔南大门市场的现场录音，极轻铺底（无缝循环）。'],
    ['dim', 'B 화면 가리기 / 복귀', '전등 스위치 끄기 / 켜기', '按 B 黑屏/恢复：电灯开关「关 / 开」。'],
    ['paper', '보고서·제안서·통화 기록 화면이 들어올 때', '봉투를 책상 위로 미는 소리', '报告页、提案页、通话记录滑入时：信封滑过桌面。'],
    ['send', 'S18 · 12. 8. 제출', '마우스 클릭 → 유리잔 한 번', 'S18 12月8日提交：鼠标点击，随后酒杯一声。'],
    ['plot', 'S14 · 조회수 곡선이 그려질 때', '연필이 곡선을 그림 — 실제 값이 클수록 더 힘주어 (소리가 커짐)', 'S14 浏览曲线绘制时：铅笔画出曲线，数值越大笔压越重（声音越大）。'],
    ['bloom', 'S23 · ‘감사합니다’ (발표 전체에서 한 번)', '싱잉볼을 한 번 치고, 테두리를 문질러 울림', 'S23「감사합니다」（全场仅此一次）：敲一次钵，随后摩擦钵沿让它长鸣。'],
  ];
  const T = document.getElementById('t');
  const DUR = { rain: 4, market: 5, plot: 2.4, write: 1.3, mark: 1.1, chart: 0.8, pen: 1.5, dots: 1.6, roll: 1.1 };
  const play = (n, o) => { Sound.unlock(); setTimeout(() => Sound.cue(n, Object.assign({ dur: DUR[n], span: 1.2, land: 0.26, i: 2, n: n === 'dots' ? 11 : 2, vals: n === 'plot' ? [0, 0, 775, 400, 20, 12, 26, 8, 720, 75, 134, 172, 10] : undefined }, o || {})), 80); };
  CUES.forEach(([n, when, what, zh]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td class="n">' + n + '</td><td>' + when + '</td><td class="w">' + what + '</td><td class="z">' + zh + '</td><td class="b"></td>';
    const b = document.createElement('button'); b.textContent = '▶ 듣기'; b.onclick = () => play(n); tr.lastChild.appendChild(b);
    T.appendChild(tr);
  });
  // a short walk through the deck's sound, in order
  const DEMO = [[0, 'tick'], [0.9, 'turn'], [1.5, 'pen', { dur: 1.3 }], [2.2, 'write', { dur: 1.2 }],
    [3.6, 'key'], [3.8, 'key'], [4.0, 'key'], [4.2, 'key'], [4.45, 'key'], [4.9, 'chime'], [5.9, 'stamp'],
    [7.2, 'turn', { dark: true }], [7.8, 'place'], [8.4, 'photo'], [9.2, 'device'],
    [10.2, 'roll', { dur: 1.1 }], [11.3, 'count'], [11.0, 'spread', { span: 1.0, land: 0.26 }],
    [11.8, 'map'], [13.2, 'bar'], [13.8, 'mark', { dur: 1.1 }], [15.2, 'dots', { n: 11, dur: 1.6 }],
    [17.1, 'step', { i: 0 }], [17.4, 'step', { i: 1 }], [17.74, 'step', { i: 2 }], [18.36, 'step', { i: 3, muted: true }],
    [19.2, 'act', { n: 0 }], [20.4, 'act', { n: 2 }], [21.6, 'click'], [22.3, 'pop'], [22.7, 'pop'], [23.3, 'flip'], [24.2, 'paper'], [25.0, 'send'],
    [26.1, 'plot', { dur: 2.4, vals: [0, 0, 775, 400, 20, 12, 26, 8, 720, 75, 134, 172, 10] }], [29.0, 'shimmer', { dur: 2.6 }], [31.8, 'boom'], [33.4, 'bloom']];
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
