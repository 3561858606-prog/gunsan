/* scenes1.js — standby, prologue (S0–S1), Act Ⅰ (S2–S6), Act Ⅱ (S7–S9). */
(function () {
  'use strict';
  const { h, sv, at, words, R, fmt, img, Shape } = G;
  const DATA = window.DATA;
  const SC = (window.SCENES = window.SCENES || {});
  const PAPER = '#ECE7DC', INK = '#15181B', CORAL = '#E4572E', GINKGO = '#E2A93B', TEAL = '#2E6E82';

  /* ---------- shared helpers (exported for the other scene files) ---------- */
  const U = (G.U = {});
  U.kicker = (el, num, text) => el.appendChild(h('div.kicker', { html: '<b>' + num + '</b><i></i>' + text }));
  U.head = (cls, x, y, w, text, st) => at('div.' + cls, x, y, w, { html: words(text), style: st || {} });
  U.src = (x, y, w, text, cls) => at('div.src' + (cls ? '.' + cls : ''), x, y, w, { text });
  U.tag = (cls, text) => h('span.tag.' + cls, text);
  /** timeline sound cue (js/sound.js): plays only while the deck is playing forward */
  U.sfx = (n, o) => G.sfxFn(n, o); // timeline cue (forward play only); autoFoley leaves room around it
  U.chips = m => h('div.chips', h('span.chip.qr' + (m & 1 ? '.on' : ''), '모바일'), h('span.chip.card' + (m & 2 ? '.on' : ''), '카드'), h('span.chip.paper' + (m & 4 ? '.on' : ''), '지류'));
  U.photo = (x, y, w, hh, src, pos, cls) => at('div.photo.tone' + (cls ? '.' + cls : ''), x, y, w, { style: { height: hh } }, img(src, { style: 'object-position:' + (pos || '50% 50%') }));
  U.develop = (tl, el, pos, d) => tl.fromTo(el, { filter: 'brightness(2.4) contrast(.5) saturate(0) blur(8px)', autoAlpha: 0 }, { filter: 'brightness(1) contrast(1) saturate(1) blur(0px)', autoAlpha: 1, duration: d || 1.6, ease: 'power2.out' }, pos);
  U.big = (x, y, text, size, st) => at('div.big', x, y, null, { text, style: Object.assign({ fontSize: size || 160 }, st || {}) });
  /* Korea map (projected [lon·cos36°, −lat]) */
  const provD = DATA.korea.provinces.map(p => p.rings.map(r => 'M' + r.map(q => q[0] + ' ' + q[1]).join('L') + 'Z').join(''));
  U.kmap = function (vb, opts) {
    opts = opts || {};
    const s = sv('svg.kmap', { viewBox: vb.join(' '), width: 1920, height: 1080, preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;left:0;top:0;overflow:visible' });
    const g = sv('g');
    DATA.korea.provinces.forEach((p, i) => g.appendChild(sv('path', { d: provD[i], class: 'pv' + (p.capital ? ' cap' : '') + (p.jeonbuk ? ' jb' : ''), 'data-name': p.name })));
    s.appendChild(g);
    s.toScreen = (pt, v) => { v = v || vb; return [(pt[0] - v[0]) / v[2] * 1920, (pt[1] - v[1]) / v[3] * 1080]; };
    return s;
  };
  U.vbFit = (cx, cy, wUnits, sx, sy) => { // put projected point (cx,cy) at screen (sx,sy) with wUnits across 1920px
    const k = 1920 / wUnits; return [cx - sx / k, cy - sy / k, wUnits, 1080 / k];
  };

  /* =========================================================== SB standby */
  SC.SB = {
    theme: 'night', nohud: true, fx: { rain: 0.55 }, line: 'hide', xfade: 1.2,
    build(el, tl) {
      const ph = U.photo(0, 0, 1920, 1080, 'media/img/fig28.jpg', '50% 40%', 'kb');
      ph.style.opacity = 0.26; ph.style.filter = 'blur(1.5px) saturate(.6)';
      el.appendChild(ph);
      el.appendChild(at('div', 0, 0, 1920, { style: { height: 1080, background: 'linear-gradient(90deg,rgba(10,17,23,.92) 0%,rgba(10,17,23,.55) 55%,rgba(10,17,23,.2) 100%)' } }));
      el.appendChild(at('div.lab', 100, 640, 900, { text: '세계와 시민 G22분반 · GCP 직접행동 프로젝트' }));
      const t = U.head('h-xl', 96, 690, 1200, '한 줄의 간격', { color: PAPER });
      el.appendChild(t);
      el.appendChild(at('div.body', 100, 850, 1000, { text: '비수도권 서포터즈', style: { color: '#B8BEC2' } }));
      el.appendChild(at('div.lab', 1180, 960, 640, { text: '← → 이동 · 모바일 좌우 스와이프 · F 전체 화면 · G 장면 목록', style: { textAlign: 'right', fontSize: 15, opacity: 0.7 } }));
      R.words(tl, t, 0.2); tl.mark();
    },
  };

  /* =========================================================== S0 cold open */
  const IME = ['', 'ㅇ', '이', '잇', '이서', '이성', '이성ㄷ', '이성다', '이성당'];
  SC.S0 = {
    theme: 'night', nohud: true, xdelay: 0.5,
    line: [
      { pts: Shape.h(560, 1360, 418), c: PAPER, o: 0.75, w: 2, draw: true, dur: 1.1 },
      { pts: Shape.h(560, 1360, 238), c: PAPER, o: 0.35, w: 1.5 },
      { pts: Shape.h(1474, 1616, 560), c: CORAL, o: 1, w: 4, dur: 0.35, ease: 'power4.out' },
      { pts: Shape.h(1474, 1616, 320), c: CORAL, o: 1, w: 4, dur: 0.9 },
      { pts: Shape.v(960, 150, 930), c: PAPER, o: 0.9, w: 2, dur: 1.4 },
    ],
    build(el, tl) {
      const box = at('div', 560, 250, 800);
      const lab = h('div.lab', '가맹점 검색');
      const field = h('div', { style: { position: 'relative', height: 110, marginTop: 34, font: '500 76px/110px var(--sans)', letterSpacing: '-.03em', color: PAPER } });
      const typed = h('span'); const caret = h('span.caret', { style: 'display:inline-block;width:3px;height:70px;background:#ECE7DC;margin-left:6px;vertical-align:-10px;animation:blink 1s steps(1) infinite' });
      field.append(typed, caret); box.append(lab, field); el.appendChild(box);
      // question + vote
      const q = U.head('h-s', 560, 470, 860, '2026년 11월 14일, 이성당에서\n군산사랑상품권을 쓸 수 있었을까요?', { color: PAPER });
      el.appendChild(q);
      const mkVote = (x, ch, label) => {
        const v = at('div.vote', x, 660, 300, { style: { textAlign: 'center' } },
          h('div', { text: ch, style: { font: '300 170px/1 var(--sans)', color: PAPER, opacity: 0.85 } }),
          h('div.lab', { text: label, style: { marginTop: 10 } }));
        el.appendChild(v); return v;
      };
      this.vO = mkVote(610, 'O', '쓸 수 있었다'); this.vX = mkVote(1010, 'X', '쓸 수 없었다');
      this.vO.firstChild.className = 'vo'; this.vX.firstChild.className = 'vx';
      // ledger row (our own typography, not a copy of any site)
      const row = at('div', 96, 470, 1728);
      const head = h('div.ledger.head', { style: { gridTemplateColumns: '360px 360px 1fr 360px' } }, h('div', '상호'), h('div', '업종'), h('div', '주소'), h('div', '상품권'));
      const line = h('div.ledger', { style: { gridTemplateColumns: '360px 360px 1fr 360px', color: PAPER } },
        h('div', { style: { fontWeight: 700 }, text: '㈜이성당' }), h('div', '음식점 및 주점업'), h('div', '군산시 중앙로 177'),
        h('div.status', { style: { color: '#63AEC2', fontWeight: 600 }, text: '사용 가능' }));
      const preTag = h('div', { style: { marginTop: 22, display: 'flex', gap: 16, alignItems: 'center' } }, U.tag('done', '사전 조사'), h('span.lab', { text: '출발 전 검색 결과' }));
      this.voteEcho = h('div.body-s', { style: { marginTop: 18, color: '#B8BEC2', minHeight: 40 } });
      const stamp = h('div.stamp', { style: { left: 1160, top: -130 } }, h('small', '현장 확인 2026. 11. 14.'), '사용 불가');
      row.style.position = 'absolute'; row.append(head, line, preTag, this.voteEcho, stamp);
      el.appendChild(row);
      const date = at('div.big', 96, 150, null, { text: '2026. 11. 14.', style: { fontSize: 128, color: PAPER } });
      const dateSub = at('div.body', 100, 300, 1200, { html: '군산 중앙로 · 가맹 기준이 바뀌어 <span class="em">상품권을 쓸 수 없었다</span>', style: { color: '#C9CDD0' } });
      el.append(date, dateSub);
      // C2 — city hall screen, shown unaltered
      const c2 = at('div.shot', 235, 560, 1450, {}, img('media/doc/C2.png'));
      const c2k = at('div', 235, 455, 1450, { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: PAPER } },
        h('div', { html: '<span class="lab">3주 뒤 · 2026. 12. 6.</span><br><span style="font:600 40px/1.4 var(--sans);letter-spacing:-.02em">군산시청 「가맹점 조회」에서 다시 검색</span>' }),
        h('div', { style: { font: '600 40px/1 var(--sans)', color: GINKGO }, text: '2건 등록' }));
      const c2a = at('div.attrib', 235, 880, 1450, { text: '출처: 군산시청 일자리경제과 유통화폐계 「가맹점 조회」 · 공공누리 제4유형(출처표시·비상업적 이용·변경금지) · 화면 원본 그대로' });
      el.append(c2, c2k, c2a);
      // finale of cold open: the gap
      const L1 = at('div.lab', 96, 330, 820, { text: '목록', style: { textAlign: 'right', color: '#8D99A3', fontSize: 22 } });
      const R1 = at('div.lab', 1004, 330, 820, { text: '계산대', style: { color: '#8D99A3', fontSize: 22 } });
      const qL = U.head('h-l', 96, 420, 820, '목록엔 있었고,', { textAlign: 'right', color: PAPER });
      const qR = U.head('h-l', 1004, 420, 860, '계산대엔 *없었다.*', { color: PAPER });
      const sub = at('div.body', 1004, 560, 820, { text: '— 오늘 발표는 이 한 줄의 간격에서 시작합니다.', style: { color: '#8D99A3', fontSize: 26 } });
      el.append(L1, R1, qL, qR, sub);
      [q, this.vO, this.vX, row, date, dateSub, c2, c2k, c2a, L1, R1, qL, qR, sub, stamp].forEach(e => gsap.set(e, { autoAlpha: 0 }));
      gsap.set([q, this.vO, this.vX, qL, qR], { autoAlpha: 1 });
      gsap.set(qL.querySelectorAll('.wi'), { yPercent: 112 }); gsap.set(qR.querySelectorAll('.wi'), { yPercent: 112 }); gsap.set(q.querySelectorAll('.wi'), { yPercent: 112 });
      gsap.set([this.vO, this.vX], { autoAlpha: 0 });
      // b0: type the name, ask
      R.fadeIn(tl, lab, 0.1);
      R.seq(tl, typed, IME, 0.5, 1.6);
      R.words(tl, q, 2.3);
      R.in(tl, [this.vO, this.vX], 2.9, { stagger: 0.12 });
      tl.mark();
      // b1: pre-check result
      tl.to(box, { y: -180, scale: 0.72, transformOrigin: '0 0', duration: 1, ease: 'power3.inOut' });
      R.out(tl, [q, this.vO, this.vX], '<');
      R.in(tl, row, '-=0.3');
      tl.mark();
      // b2: hard cut — 11.14
      tl.set(box, { autoAlpha: 0 });
      tl.set(line.querySelector('.status'), { color: '#6E7880' });
      tl.set([date, dateSub], { autoAlpha: 1 });
      tl.from(date, { x: -40, duration: 0.6, ease: 'expo.out' });
      tl.fromTo(stamp, { autoAlpha: 0, scale: 2.4, rotate: -16 }, { autoAlpha: 1, scale: 1, rotate: -7, duration: 0.42, ease: 'power4.in' }, '+=0.25');
      tl.call(U.sfx('stamp'), null, '>-0.02');
      tl.fromTo(row, { x: 0 }, { x: 6, duration: 0.05, repeat: 3, yoyo: true }, '>');
      tl.mark();
      // b3: three weeks later — the list still has it
      R.out(tl, [date, dateSub]);
      tl.to(row, { y: -240, duration: 1, ease: 'power3.inOut' }, '<');
      tl.to(preTag, { autoAlpha: 0, duration: 0.3 }, '<');
      R.in(tl, [c2k, c2, c2a], '-=0.4', { stagger: 0.12 });
      tl.mark();
      // b4: the gap
      R.out(tl, [row, c2, c2k, c2a], '>', { duration: 0.6 });
      R.fadeIn(tl, [L1, R1], '-=0.1');
      R.words(tl, qL, '-=0.2'); R.words(tl, qR, '-=0.6'); R.in(tl, sub, '-=0.3');
      tl.mark();
    },
    key(k) {
      if (G.D.beat !== 0 || (k !== 'o' && k !== 'x')) return false;
      this.vote = k;
      if (window.Sound) Sound.cue('chime', { notes: k === 'o' ? [880, 1174.66] : [739.99, 587.33] });
      gsap.to(this.vO, { opacity: k === 'o' ? 1 : 0.25, duration: 0.3 });
      gsap.to(this.vX, { opacity: k === 'x' ? 1 : 0.25, duration: 0.3 });
      (k === 'o' ? this.vO : this.vX).firstChild.style.color = GINKGO;
      (k === 'o' ? this.vX : this.vO).firstChild.style.color = PAPER;
      this.voteEcho.textContent = k === 'o' ? '여러분의 답: O — 저희도 출발 전에는 그렇게 알고 있었습니다.' : '여러분의 답: X — 그런데 출발 전 정보는 반대였습니다.';
      return true;
    },
  };

  /* =========================================================== S1 title */
  SC.S1 = {
    theme: 'harbor', nohud: true,
    line: [{ pts: Shape.h(96, 1824, 712), c: PAPER, o: 0.55, w: 1.5, draw: true, dur: 1.8 }],
    build(el, tl) {
      U.kicker(el, 'GCP', '세계와 시민 G22분반 · 직접행동 프로젝트');
      const t = U.head('h-xxl', 90, 200, 1300, '한 줄의 간격', { color: PAPER });
      const sub = U.head('h-s', 100, 470, 1100, '수도권 대학생 여섯 명이 군산에서\n찾고, 만들고, 제안한 것', { color: '#C9CDD0' });
      const off = at('div.body-s', 100, 744, 1100, { html: '수도권 과밀화 및 지방소멸 현상 완화<br><span class="mute">군산시를 중심으로 한 지방소멸 예방 직접행동 프로젝트</span>', style: { color: PAPER } });
      const team = at('div', 1420, 180, 420, { style: { color: PAPER } },
        h('div.lab', '팀'), h('div', { text: '비수도권 서포터즈', style: { font: '600 30px/1.4 var(--sans)', marginTop: 8 } }),
        h('div.lab', { text: '연구 지역', style: { marginTop: 26 } }), h('div', { text: '전북특별자치도 군산시', style: { font: '500 26px/1.5 var(--sans)', marginTop: 6 } }),
        h('div.lab', { text: '팀원', style: { marginTop: 26 } }),
        h('div', { style: { font: '500 26px/1.65 var(--sans)', marginTop: 6 }, html: ['수도권 대학생 6명'].join('<br>') }));
      el.append(t, sub, off, team);
      const route = at('div', 96, 712, 1728, { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', color: PAPER } });
      [['Ⅰ', '왜 수도권으로 모이는가'], ['Ⅱ', '군산'], ['Ⅲ', '군산에서 한 일'], ['Ⅳ', '결과와 성찰']].forEach(([n, s]) =>
        route.appendChild(h('div', { style: { paddingTop: 24 } }, h('div', { text: n, style: { font: '600 46px/1 var(--serif)', color: GINKGO } }), h('div', { text: s, style: { font: '500 30px/1.4 var(--sans)', marginTop: 14, letterSpacing: '-.02em' } }))));
      el.appendChild(route); gsap.set(route.children, { autoAlpha: 0 });
      const self = at('div', 100, 590, 1260, { style: { color: PAPER } },
        h('div', { html: '이 문제의 <b style="color:#E2A93B;font-weight:600">수혜자</b>이자 <b style="color:#E2A93B;font-weight:600">원인 제공자</b>로서 던진 질문', style: { font: '500 36px/1.3 var(--serif)', letterSpacing: '-.02em' } }),
        h('div.src', { text: '요약문 1. 주제, 문제의식, 필요성', style: { marginTop: 8 } }));
      el.appendChild(self); gsap.set(self, { autoAlpha: 0 });
      R.words(tl, t, 0.3, { duration: 1.2, stagger: 0.09 }); R.words(tl, sub, 0.9); R.in(tl, off, 1.3); R.in(tl, team, 1.4); tl.mark();
      R.out(tl, off); tl.to([t, sub], { y: -40, duration: 0.9, ease: 'power3.inOut' }, '<');
      R.in(tl, self, '-=0.3'); R.in(tl, route.children, '+=0.2', { stagger: 0.12 }); tl.mark();
    },
  };

  /* =========================================================== S2 concepts */
  SC.S2 = {
    theme: 'paper',
    line: [
      { pts: Shape.h(96, 1824, 392), c: INK, o: 0.5, w: 1.5 },
      { pts: Shape.h(96, 1824, 642), c: INK, o: 0.5, w: 1.5 },
      { pts: Shape.h(96, 1824, 832), c: GINKGO, o: 0.9, w: 2 },
    ],
    build(el, tl) {
      U.kicker(el, 'Ⅰ', '왜 수도권인가 — 주요 개념어');
      const entry = (y, term, def, extra, color) => {
        const t = U.head('h-m', 96, y, 640, term, { color: color || INK });
        const d = at('div.body', 800, y + 8, 1000, { text: def });
        el.append(t, d); if (extra) el.appendChild(extra);
        return [t, d, extra].filter(Boolean);
      };
      const e1 = entry(190, '수도권 과밀화', '인구·산업·교육·의료·문화 등의 자원이 수도권(서울·인천·경기)에 지나치게 몰리는 현상');
      const scale = at('div', 800, 566, 1000, {},
        h('div', { style: { position: 'relative', height: 14, background: 'linear-gradient(90deg,#E4572E 0 20%,#E9B7A4 20% 50%,#D9D3C7 50% 100%)', borderRadius: 2 } }),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', font: '500 18px/1.4 var(--mono)', color: '#5C6166', marginTop: 10 } },
          h('span', '0'), h('span', { text: '0.2 고위험', style: { marginLeft: 70 } }), h('span', { text: '0.5 소멸위험 진입', style: { marginRight: 330 } }), h('span', '1.0')));
      const e2 = entry(430, '지방소멸위험지수', '20~39세 여성 인구 ÷ 65세 이상 인구. 0.5 미만이면 소멸위험 진입, 0.2 미만이면 소멸고위험 단계', scale);
      const e3 = entry(680, '관계인구', '그 지역에 살지 않지만 방문·기부·교류 등으로 꾸준히 관계를 맺는 사람', null, '#B07F1E');
      const more = [
        ['인구 순이동', '전입 인구에서 전출 인구를 뺀 값. 양수면 순유입, 음수면 순유출'],
        ['생활인구', '주민등록인구에 통근·통학·관광 등으로 머무는 체류인구와 등록 외국인을 더한 인구'],
        ['고향사랑기부제', '주소지가 아닌 지자체에 기부하면 세액공제와 답례품을 받는 제도(2023년 시행)'],
        ['지역사랑상품권', '지자체가 발행해 그 지역 가맹점에서만 쓸 수 있는 상품권. 지역 안의 소비를 늘리는 것이 목적'],
      ];
      const defBox = at('div.body-s', 800, 870, 1020, { style: { minHeight: 80, color: '#3A3F44' } });
      const keys = at('div', 96, 872, 680, { style: { display: 'flex', flexWrap: 'wrap', gap: 12 } });
      more.forEach(([k, v]) => {
        const b = h('span.btn.hit', { text: k, onclick: () => { [...keys.children].forEach(x => x.classList.remove('on')); b.classList.add('on'); defBox.textContent = v; gsap.fromTo(defBox, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4 }); } });
        keys.appendChild(b);
      });
      el.append(keys, defBox);
      this.on = k => {
        if (k === 2) return;
        gsap.killTweensOf(defBox);
        defBox.textContent = '';
        [...keys.children].forEach(b => b.classList.remove('on'));
      };
      [e2, e3].flat().concat([keys]).forEach(e => gsap.set(e, { autoAlpha: 0 }));
      R.words(tl, e1[0], 0.2); R.in(tl, e1[1], 0.5); tl.mark();
      tl.set(e2[0], { autoAlpha: 1 }); R.words(tl, e2[0]); R.in(tl, [e2[1], e2[2]], '-=0.6'); tl.mark();
      tl.set(e3[0], { autoAlpha: 1 }); R.words(tl, e3[0]); R.in(tl, [e3[1], keys], '-=0.6'); tl.mark();
    },
  };

  /* =========================================================== S3 three capitals */
  SC.S3 = {
    theme: 'paper',
    line: [
      { pts: Shape.h(96, 616, 392), c: CORAL, o: 1, w: 3 },
      { pts: Shape.h(692, 1212, 392), c: CORAL, o: 1, w: 3 },
      { pts: Shape.h(1288, 1824, 392), c: CORAL, o: 1, w: 3 },
    ],
    build(el, tl) {
      U.kicker(el, 'Ⅰ', '왜 수도권인가 — 세 나라의 수도권');
      const col = (x, lab, big, cap, big2, cap2, fig, figcap) => {
        const g = at('div', x, 190, 536);
        g.append(
          h('div.lab', { text: lab }),
          h('div.big', { text: big, style: { fontSize: 132, marginTop: 28, color: INK } }),
          h('div.body-s', { text: cap, style: { marginTop: 38, minHeight: 76 } }),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 22 } }, h('span.big', { text: big2, style: { fontSize: 54 } }), h('span.body-s', { text: cap2, style: { color: '#5C6166', fontSize: 22 } })));
        const card = at('div.doccard', x, 670, 536, { style: { height: 300, display: 'flex', flexDirection: 'column' } },
          h('div', { style: { flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, img(fig, { style: 'max-height:226px;width:auto;max-width:100%' })),
          h('div.cap', figcap));
        el.append(g, card); gsap.set([g, card], { autoAlpha: 0 }); return [g, card];
      };
      const a = col(96, '일본 · 도쿄권', '약 30%', '일본 인구가 도쿄권에 (2018년 약 3,658만 명)', '91%', '순유입 중 진학·취업 청년', 'media/doc/fig25.webp', '[그림 2-1] 도쿄권 인구 순유입 추이 · 니혼게이자이신문');
      const b = col(692, '영국 · 런던도시권', '×5', '런던도시권 인구 ≈ 맨체스터 광역권의 5배', '2배+', '시간당 노동생산성 런던 vs 웨일스', 'media/doc/fig7.webp', '[그림 2-2] 지역별 시간당 노동생산성 · 영국 통계청 ONS(2018)');
      const c = col(1288, '프랑스 · 일드프랑스', '18.7%', '국토의 2.2%에 인구의 18.7% (2022년)', '2.2%', '국토 면적 비중', 'media/doc/fig24.webp', '[그림 2-4] 프랑스 인구 변형 지도 · Worldmapper');
      R.in(tl, a, 0.2, { stagger: 0.15 }); tl.mark();
      R.in(tl, b, 0, { stagger: 0.15 }); tl.to(a, { opacity: 0.5, duration: 0.6 }, '<'); tl.mark();
      R.in(tl, c, 0, { stagger: 0.15 }); tl.to(b, { opacity: 0.5, duration: 0.6 }, '<'); tl.mark();
    },
  };

  /* =========================================================== S4 Korea 51.1% */
  const VB4 = [100.55, -39.3, 1920 / 170, 1080 / 170];
  SC.S4 = {
    theme: 'paper',
    line: ['hide', { pts: Shape.v(830, 330, 980), c: INK, o: 0.3, w: 1.5, draw: true }],
    build(el, tl) {
      U.kicker(el, 'Ⅰ', '왜 수도권인가 — 대한민국 현황');
      const map = U.kmap(VB4); map.classList.add('k4'); el.appendChild(map);
      const caps = map.querySelectorAll('.cap');
      const big = U.big(900, 250, '51.1%', 240, { color: INK });
      const cap = at('div.body', 910, 500, 880, { html: '수도권 인구 약 <b>2,612만 명</b> · 2026년 8월 기준<br><span class="mute">서울 · 인천 · 경기</span>' });
      el.append(big, cap);
      const row = (y, lab, viz, txt) => {
        const r = at('div', 880, y, 944, { style: { display: 'grid', gridTemplateColumns: '120px 380px 1fr', alignItems: 'center', gap: 24, borderTop: '1px solid #CFC8BB', paddingTop: 22 } },
          h('div', { text: lab, style: { font: '600 34px/1 var(--serif)' } }), viz, h('div.body-s', { html: txt, style: { fontSize: 23 } }));
        el.appendChild(r); gsap.set(r, { autoAlpha: 0 }); return r;
      };
      // housing: 32% → ~7%
      const hv = sv('svg', { width: 380, height: 150, viewBox: '0 0 380 150' },
        sv('line', { x1: 20, y1: 130, x2: 360, y2: 130, stroke: '#CFC8BB' }),
        sv('path.hp', { d: 'M30 34 L350 117', fill: 'none', stroke: CORAL, 'stroke-width': 3 }),
        sv('circle', { cx: 30, cy: 34, r: 6, fill: INK }), sv('circle', { cx: 350, cy: 117, r: 6, fill: CORAL }),
        sv('text', { x: 30, y: 20, 'font-size': 24, 'font-family': 'Plex Mono', fill: INK }, '32%'), sv('text', { x: 300, y: 100, 'font-size': 24, 'font-family': 'Plex Mono', fill: CORAL }, '약 7%'),
        sv('text', { x: 20, y: 148, 'font-size': 15, 'font-family': 'Plex Mono', fill: '#5C6166' }, '2012'), sv('text', { x: 320, y: 148, 'font-size': 15, 'font-family': 'Plex Mono', fill: '#5C6166' }, '2025'));
      const r1 = row(330, '주거', hv, '서울 중위소득 가구가 살 수 있는 주택 비율<br><span class="mute">미분양 주택 70% 이상 비수도권 (48,694가구, 2026. 6.)</span>');
      const bar = (lab, v, max, c) => h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' } }, h('span.mono', { text: lab, style: { width: 120, fontSize: 18, color: '#5C6166' } }), h('span', { style: { height: 22, width: (v / max) * 220, background: c } }), h('span.big', { text: v === 5.5 ? '5~6:1' : v + ':1', style: { fontSize: 26 } }));
      const ev = h('div', bar('서울 소재', 18.74, 18.74, INK), bar('지방권', 5.5, 18.74, '#B3AB9C'));
      const r2 = row(550, '교육', ev, '2025학년도 대학 경쟁률<br><span class="mute">미충원 인원 82% 지방대 · 2000~2025 폐교 17곳 모두 지방</span>');
      const dots = (n, c) => h('span', { style: { display: 'inline-flex', gap: 5 } }, Array.from({ length: 4 }, (_, i) => h('span', { style: { width: 18, height: 18, borderRadius: '50%', background: i < Math.floor(n) ? c : 'transparent', border: '2px solid ' + c, opacity: i < n ? 1 : 0.25, clipPath: i === Math.floor(n) && n % 1 ? 'inset(0 ' + (1 - (n % 1)) * 100 + '% 0 0)' : 'none' } })));
      const mv = h('div', h('div', { style: { display: 'flex', alignItems: 'center', gap: 14, margin: '6px 0' } }, h('span.mono', { text: '서울', style: { width: 90, fontSize: 18, color: '#5C6166' } }), dots(3.6, INK), h('span.big', { text: '약 3.6', style: { fontSize: 26 } })),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 14, margin: '6px 0' } }, h('span.mono', { text: '비수도권', style: { width: 90, fontSize: 18, color: '#5C6166' } }), dots(1.8, '#9A9284'), h('span.big', { text: '1.5~1.8', style: { fontSize: 26 } })));
      const r3 = row(770, '의료', mv, '인구 1,000명당 의사 수<br><span class="mute">대부분의 비수도권 · 원정 진료로 이어짐</span>');
      tl.fromTo(map.querySelectorAll('.pv'), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.02 }, 0.1);
      tl.fromTo(caps, { fill: 'rgba(21,24,27,0)' }, { fill: 'rgba(21,24,27,.92)', duration: 1, stagger: 0.12 }, 0.7);
      R.count(tl, big, 0, 51.1, 0.7, 1.6, v => v.toFixed(1) + '%'); R.in(tl, cap, 1.2); tl.mark();
      tl.to(big, { scale: 0.42, x: -10, y: -128, transformOrigin: '0 0', duration: 1, ease: 'power3.inOut' }); tl.to(cap, { y: -254, scale: 0.8, transformOrigin: '0 0', opacity: 0.7, duration: 1, ease: 'power3.inOut' }, '<');
      R.in(tl, r1, '-=0.4'); R.draw(tl, hv.querySelector('.hp'), '-=0.4', { duration: 1 }); tl.mark();
      tl.to(r1, { opacity: 0.45, duration: 0.5 }); R.in(tl, r2, '<'); tl.mark();
      tl.to(r2, { opacity: 0.45, duration: 0.5 }); R.in(tl, r3, '<'); tl.mark();
    },
  };

  /* =========================================================== S5 rational choice → vicious cycle */
  SC.S5 = {
    theme: 'paper',
    line: ['hide', undefined, { pts: Shape.circle(960, 575, 250, -90, 360), c: INK, o: 0.85, w: 2, dur: 1.6 }, { pts: Shape.circle(960, 575, 250, -90, 360), c: CORAL, o: 0.9, w: 2.5 }],
    build(el, tl) {
      U.kicker(el, 'Ⅰ', '왜 수도권인가 — 개인의 선택과 지역의 악순환');
      const A = at('div', 96, 190, 900);
      const segs = [['일자리', 47.4, INK], ['문화·휴식시설 부족', 20.9, '#8A8478'], ['그 외', 31.7, '#D9D3C7']];
      const barEl = h('div', { style: { display: 'flex', height: 34, marginTop: 34, width: 820 } }, segs.map(s => h('div', { style: { width: s[1] + '%', background: s[2] } })));
      const barLab = h('div', { style: { display: 'flex', width: 820, marginTop: 12, font: '500 19px/1.4 var(--mono)', color: '#5C6166' } }, h('div', { style: { width: '47.4%' }, html: '일자리 <b style="color:#15181B">47.4%</b>' }), h('div', { style: { width: '20.9%' }, html: '문화·휴식 <b style="color:#15181B">20.9%</b>' }));
      A.append(h('div.lab', '비수도권 거주자 중 수도권 이주를 원한 비율'), h('div.big', { text: '41.1%', style: { fontSize: 190, marginTop: 24 } }), h('div.body-s', { text: '이주를 원한 이유', style: { marginTop: 34, color: '#5C6166' } }), barEl, barLab);
      const B = at('div', 1150, 190, 670);
      const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(20,1fr)', gap: 7, marginTop: 34, width: 600 } }, Array.from({ length: 100 }, (_, i) => h('span', { style: { aspectRatio: '1', borderRadius: '50%', background: i < 63 ? INK : 'transparent', border: '1.5px solid ' + (i < 63 ? INK : '#B3AB9C') } })));
      B.append(h('div.lab', '전국 공연 중 수도권 개최'), h('div.big', { text: '62.7%', style: { fontSize: 120, marginTop: 24 } }), grid);
      const C = at('div', 96, 700, 1728, { style: { display: 'grid', gridTemplateColumns: '560px 1fr', alignItems: 'end', gap: 60, borderTop: '1px solid #CFC8BB', paddingTop: 30 } },
        h('div', h('div.lab', '전북 20~39세 상용근로자 월평균 임금 (2024 하반기)'), h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 18 } }, h('span.big', { text: '−47만 원', style: { fontSize: 104, color: CORAL } }), h('span.body-s', { text: '수도권 대비' }))),
        h('div', { html: words('정착 지원이 이 차이보다 작다면\n청년에게 수도권행은 *합리적인* 선택이다.'), class: 'h-s' }));
      el.append(A, B, C); gsap.set([C], { autoAlpha: 0 });
      // cycle
      const node = (x, y, t, al) => { const n = at('div', x, y, 360, { style: { textAlign: al || 'center', font: '600 34px/1.3 var(--sans)', letterSpacing: '-.02em', wordBreak: 'keep-all' } }, t); el.appendChild(n); return n; };
      const n1 = node(780, 240, '일자리·임금 격차'), n2 = node(1240, 540, '청년이 수도권으로', 'left'), n3 = node(780, 860, '지역의 일손·소비 감소'), n4 = node(320, 540, '일자리·생활 서비스 축소', 'right');
      const arrows = sv('svg', { width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;overflow:visible' });
      [45, 135, 225, 315].forEach(a => { const r = a * Math.PI / 180, x = 960 + 250 * Math.cos(r), y = 575 + 250 * Math.sin(r); arrows.appendChild(sv('path', { d: 'M-10 -12 L4 0 L-10 12', fill: 'none', stroke: INK, 'stroke-width': 2.5, transform: 'translate(' + x + ' ' + y + ') rotate(' + (a + 90) + ')' })); });
      el.appendChild(arrows);
      const mid = at('div', 760, 520, 400, { style: { textAlign: 'center' } }, h('div', { text: '악순환', class: 'h-m' }), h('div.src', { text: '보고서 [그림 5-1]', style: { marginTop: 10 } }));
      el.appendChild(mid);
      const victim = at('div', 610, 470, 700, { style: { textAlign: 'center' } }, h('div.lab', { text: '가장 큰 피해', style: { color: CORAL } }), h('div', { class: 'h-s', html: words('이동이 어려운\n고령층과 취약계층'), style: { marginTop: 14 } }));
      el.appendChild(victim);
      const cyc = [n1, n2, n3, n4, arrows, mid]; gsap.set(cyc.concat(victim), { autoAlpha: 0 });
      R.in(tl, A, 0.2); R.in(tl, B, 0.5); tl.mark();
      tl.to([A, B], { opacity: 0.35, duration: 0.6 }); R.in(tl, C, '<'); R.words(tl, C.lastChild, '-=0.5'); tl.mark();
      R.out(tl, [A, B, C]); R.in(tl, [n1, n2, n3, n4], '+=0.6', { stagger: 0.3 }); R.fadeIn(tl, [arrows, mid], '-=0.6'); tl.mark();
      R.out(tl, mid); tl.to([n1, n2, n3, n4, arrows], { opacity: 0.35, duration: 0.6 }, '<'); R.in(tl, victim, '-=0.2'); R.words(tl, victim.lastChild, '<'); tl.mark();
    },
  };

  /* =========================================================== S6 policy & limits */
  SC.S6 = {
    theme: 'paper',
    line: ['hide', { pts: Shape.v(960, 260, 860), c: INK, o: 0.25, w: 1.5, draw: true }, { pts: Shape.h(360, 1560, 640), c: CORAL, o: 1, w: 3 }],
    build(el, tl) {
      U.kicker(el, 'Ⅰ', '왜 수도권인가 — 정부·민간의 대응과 한계');
      const L = at('div', 96, 190, 1000);
      const rows = [['2019', '국가균형발전 프로젝트', '비수도권 23개 사업 예타 면제'], ['', '지역활성화 투자펀드', ''], ['매년', '지방소멸대응기금', '1조 원'], ['2023', '고향사랑기부제', ''], ['', '지역사랑상품권', ''], ['최근', '5극 3특 국가균형성장전략', '']];
      L.appendChild(h('div.lab', { text: '정부 · 지자체', style: { marginBottom: 18 } }));
      rows.forEach(r => L.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '110px 1fr 360px', alignItems: 'center', height: 74, borderTop: '1px solid #CFC8BB', fontSize: 29, letterSpacing: '-.02em' } }, h('span.mono', { text: r[0], style: { fontSize: 20, color: '#5C6166' } }), h('span', { text: r[1], style: { fontWeight: 600 } }), h('span', { text: r[2], style: { color: '#5C6166', fontSize: 23 } }))));
      const Rr = at('div', 1200, 190, 624);
      const dots = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 9, width: 520, marginTop: 24 } }, Array.from({ length: 60 }, (_, i) => h('span', { style: { aspectRatio: '1', borderRadius: '50%', background: i < 23 ? GINKGO : 'transparent', border: '1.5px solid ' + (i < 23 ? GINKGO : '#B3AB9C') } })));
      Rr.append(h('div.lab', '민간 · 시민사회'), h('div', { text: '목포 괜찮아마을', style: { font: '600 34px/1.3 var(--sans)', marginTop: 18 } }), dots,
        h('div.body-s', { html: '첫 참가자 <b>60명</b> 중 <b class="gk" style="color:#B07F1E">23명</b>이 남았고,<br>그중 가게를 연 사람도 있다.', style: { marginTop: 22 } }),
        h('div', { text: '공주 제민천 퍼즐랩', style: { font: '600 30px/1.3 var(--sans)', marginTop: 40 } }), h('div.body-s', { text: '빈집 → 한옥 게스트하우스·창업 공간\n방문 → 재방문 → 정착', style: { whiteSpace: 'pre-line', color: '#5C6166', marginTop: 8 } }));
      el.append(L, Rr);
      // comparison: 있다 vs 쓰인다
      const cmp = at('div', 96, 200, 1728);
      const bar = (lab, a, b, max, unit, worse) => h('div', { style: { marginBottom: 34 } },
        h('div', { text: lab, style: { font: '600 30px/1.3 var(--sans)', marginBottom: 14 } }),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 16, height: 44 } }, h('span.mono', { text: '전북', style: { width: 80, color: '#5C6166', fontSize: 20 } }), h('span', { style: { height: 30, width: (a / max) * 560, background: worse ? CORAL : INK } }), h('span.big', { text: a + unit, style: { fontSize: 40 } })),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 16, height: 44 } }, h('span.mono', { text: '전국', style: { width: 80, color: '#5C6166', fontSize: 20 } }), h('span', { style: { height: 30, width: (b / max) * 560, background: '#B3AB9C' } }), h('span.big', { text: b + unit, style: { fontSize: 40, color: '#5C6166' } })));
      const left = h('div', { style: { position: 'absolute', left: 0, top: 0, width: 820 } }, h('div.lab', { text: '있다 — 시설', style: { marginBottom: 30 } }), bar('인구 10만 명당 문화기반시설', 10.7, 6.4, 10.7, '개'));
      const right = h('div', { style: { position: 'absolute', left: 940, top: 0, width: 800 } }, h('div.lab', { text: '쓰인다 — 이용', style: { marginBottom: 30 } }), bar('문화시설 관람률', 51.8, 57.7, 57.7, '%', true));
      const fund = h('div', { style: { position: 'absolute', left: 0, top: 360, width: 1728, display: 'grid', gridTemplateColumns: '820px 1fr', gap: 120, borderTop: '1px solid #CFC8BB', paddingTop: 30 } },
        h('div', h('div.lab', '지역활성화 투자펀드 목표'), h('div.big', { text: '15조 원', style: { fontSize: 96, marginTop: 16 } })),
        h('div', h('div.lab', '투자 대상 프로젝트'), h('div.big', { text: '10개', style: { fontSize: 96, marginTop: 16, color: CORAL } }), h('div.src', { text: '보고서 8쪽 [그림 6-4] · 매일경제', style: { marginTop: 14 } })));
      cmp.append(left, right, fund); el.appendChild(cmp); gsap.set(cmp, { autoAlpha: 0 });
      const st = U.head('h-xl', 96, 470, 1728, '있는 것 ≠ *쓸 수 있는 것*', { textAlign: 'center' });
      const st2 = at('div.body', 96, 690, 1728, { text: '이 질문을 들고, 군산으로 갔습니다.', style: { textAlign: 'center', color: '#5C6166' } });
      el.append(st, st2); gsap.set([st2], { autoAlpha: 0 });
      R.in(tl, L.children, 0.2, { stagger: 0.06 }); R.in(tl, Rr, 0.6); tl.mark();
      R.out(tl, [L, Rr]); tl.set(cmp, { autoAlpha: 1 }); R.in(tl, [left, right, fund], '+=0.1', { stagger: 0.25 }); tl.mark();
      R.out(tl, cmp); R.words(tl, st, '+=0.2'); R.in(tl, st2, '-=0.3'); tl.mark();
    },
  };

  /* =========================================================== S7 to Gunsan */
  const GS = DATA.korea.gunsan;
  const VB7a = U.vbFit(103.4, -35.89, 1920 / 160, 960, 540);
  const VB7b = U.vbFit(GS[0], GS[1], 1.35, 1250, 560);
  SC.S7 = {
    theme: 'rain', fx: { rain: 0.6 }, line: 'hide', xfade: 1,
    build(el, tl) {
      U.kicker(el, 'Ⅱ', '군산');
      const map = U.kmap(VB7a); map.classList.add('k7'); el.appendChild(map);
      const mk = at('div', 1250 - 9, 560 - 9, 18, { style: { height: 18, borderRadius: '50%', background: CORAL, boxShadow: '0 0 0 8px rgba(228,87,46,.25),0 0 40px rgba(228,87,46,.6)' } });
      el.appendChild(mk);
      const title = U.head('h-xxl', 90, 330, 900, '군산', { color: PAPER });
      const sub = at('div', 100, 570, 900, { style: { color: '#B8BEC2' } }, h('div', { text: '전북특별자치도 군산시', style: { font: '500 34px/1.4 var(--sans)' } }), h('div.lab', { text: '35.97°N  126.74°E', style: { marginTop: 10 } }));
      el.append(title, sub);
      const tags = at('div', 100, 690, 900, { style: { display: 'flex', gap: 14, color: PAPER } }, ['근대문화유산', '축제', '섬 관광'].map(t => h('span.tag', { text: t, style: { color: '#E6E2D8' } })));
      const fact = at('div.body', 100, 770, 860, { html: '2024년, <span class="em">고령인구 비중이 청년인구 비중을 넘어섰다.</span>', style: { color: PAPER } });
      const q = U.head('h-s', 100, 860, 1000, '매력이 있는데도, 청년이 떠나는 도시', { color: GINKGO });
      el.append(tags, fact, q); gsap.set([tags, fact, mk, sub], { autoAlpha: 0 });
      tl.fromTo(map.querySelectorAll('.pv'), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.02 }, 0);
      tl.fromTo(map, { attr: { viewBox: VB7a.join(' ') } }, { attr: { viewBox: VB7b.join(' ') }, duration: 3.2, ease: 'power3.inOut' }, 0.6);
      tl.fromTo(mk, { autoAlpha: 0, scale: 3 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out' }, 3.4);
      R.words(tl, title, 3.0, { duration: 1.2 }); R.in(tl, sub, 3.5); tl.mark();
      R.in(tl, tags.children, 0, { stagger: 0.12 }); tl.set(tags, { autoAlpha: 1 }, '<'); R.in(tl, fact, '-=0.2'); R.words(tl, q, '-=0.2'); tl.mark();
    },
  };

  /* =========================================================== S8 industry & population */
  const POP = DATA.population; // [year, pop, change, src]
  const px = y => 230 + (y - 2015) * 145, py = p => 900 - ((p - 254000) / (280000 - 254000)) * 560;
  const popPts = POP.map(r => [px(r[0]), py(r[1])]);
  SC.S8 = {
    theme: 'rain', fx: { rain: 0.3 },
    line: ['hide', { pts: Shape.poly(popPts), c: GINKGO, o: 1, w: 3, draw: true, dur: 2.2 }],
    build(el, tl) {
      U.kicker(el, 'Ⅱ', '군산 — 산업 충격과 인구');
      const A = at('div', 96, 200, 900, { style: { color: PAPER } });
      const ev = (y, t) => h('div', { style: { display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', height: 96, borderTop: '1px solid rgba(236,231,220,.22)' } }, h('span.big', { text: y, style: { fontSize: 46, color: GINKGO } }), h('span', { text: t, style: { font: '500 32px/1.3 var(--sans)', letterSpacing: '-.02em' } }));
      A.append(ev('2017', '현대중공업 군산조선소 가동 중단'), ev('2018', '한국GM 군산공장 폐쇄'),
        h('div', { style: { borderTop: '1px solid rgba(236,231,220,.22)', paddingTop: 28 } }, h('div.lab', '산업단지 인력'), h('div.big', { text: '약 −1만 명', style: { fontSize: 88, marginTop: 14 } })));
      const B = at('div', 1150, 200, 680, { style: { color: PAPER } });
      const share = h('div', { style: { height: 40, width: 640, background: 'rgba(236,231,220,.14)', marginTop: 34, position: 'relative' } }, h('div.fill', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '74.6%', background: GINKGO } }));
      B.append(h('div.lab', '인구 유출 · 2017 ~ 2020년 3분기'), h('div.big', { text: '8,357명', style: { fontSize: 110, marginTop: 16 } }), share,
        h('div', { style: { display: 'flex', justifyContent: 'space-between', width: 640, marginTop: 12, font: '500 20px/1.4 var(--mono)' } }, h('span', { html: '20~39세 <b style="color:#E2A93B">74.6%</b>' }), h('span.mute', '그 외')));
      el.append(A, B);
      // chart
      const ch = sv('svg', { width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;overflow:visible' });
      const T = (x, y, t, o) => sv('text', Object.assign({ x, y, fill: '#ECE7DC', 'font-family': 'Plex Mono', 'font-size': 20 }, o || {}), t);
      ch.appendChild(sv('line', { x1: 200, y1: py(260000), x2: 1720, y2: py(260000), stroke: '#ECE7DC', 'stroke-opacity': 0.35, 'stroke-dasharray': '6 8' }));
      ch.appendChild(T(1730, py(260000) + 7, '26만', { 'fill-opacity': 0.7 }));
      ch.appendChild(sv('line', { x1: 200, y1: 930, x2: 1720, y2: 930, stroke: '#ECE7DC', 'stroke-opacity': 0.25 }));
      POP.forEach(r => { ch.appendChild(T(px(r[0]) - 26, 965, String(r[0]), { 'fill-opacity': r[0] === 2023 || r[0] === 2025 || r[0] === 2015 ? 0.95 : 0.5, 'font-size': 18 })); });
      const dots = sv('g'); POP.forEach(r => dots.appendChild(sv('circle', { cx: px(r[0]), cy: py(r[1]), r: r[0] === 2023 ? 8 : 5, fill: r[0] === 2023 ? CORAL : '#ECE7DC' }))); ch.appendChild(dots);
      [[2017, '조선소'], [2018, 'GM']].forEach(([y, t]) => { ch.appendChild(sv('line', { x1: px(y), y1: 280, x2: px(y), y2: 930, stroke: '#ECE7DC', 'stroke-opacity': 0.18 })); ch.appendChild(T(px(y) + 8, 296, t, { 'fill-opacity': 0.6, 'font-size': 17 })); });
      ch.appendChild(T(px(2015) - 10, py(278398) - 22, '278,398', { 'font-size': 24 }));
      el.appendChild(ch);
      const c23 = at('div', px(2023) - 120, py(259980) + 30, 300, { style: { color: CORAL, font: '600 26px/1.35 var(--sans)' } }, h('div.big', { text: '−2,487', style: { fontSize: 40 } }), h('div', { text: '2023 · 26만 선 붕괴', style: { fontSize: 21, fontWeight: 500 } }));
      el.appendChild(c23);
      const card = at('div', 1180, 190, 640, { style: { color: PAPER } },
        h('div.lab', '2025년 말 군산시 인구'), h('div.big', { text: '256,291', style: { fontSize: 120, marginTop: 14 } }),
        ...[['전년 대비', '−1,756명'], ['순유출', '574명'], ['자연감소', '약 1,300명']].map(([a, b]) => h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid rgba(236,231,220,.22)', padding: '14px 0', marginTop: 8 } }, h('span', { text: a, style: { font: '500 24px/1.3 var(--sans)', color: '#B8BEC2' } }), h('span.big', { text: b, style: { fontSize: 40 } }))));
      el.appendChild(card);
      const chartEls = [ch, c23]; gsap.set(chartEls.concat(card), { autoAlpha: 0 });
      R.in(tl, A.children, 0.2, { stagger: 0.15 }); R.in(tl, B, 0.8); tl.fromTo(share.firstChild, { width: '0%' }, { width: '74.6%', duration: 1.2, ease: 'expo.out' }, 1.1); tl.mark();
      R.out(tl, [A, B]); R.fadeIn(tl, ch, '+=0.1', { duration: 1 }); tl.fromTo(dots.children, { opacity: 0 }, { opacity: 1, stagger: 0.15, duration: 0.3 }, '<'); R.in(tl, c23, '-=0.4'); tl.mark();
      tl.to(ch, { opacity: 0.55, duration: 0.6 }); R.in(tl, card, '<'); R.in(tl, card.children, '<', { stagger: 0.1 }); tl.mark();
    },
  };

  /* =========================================================== S9 outside the system */
  SC.S9 = {
    theme: 'rain', fx: { rain: 0.18 },
    line: ['hide', undefined, { pts: Shape.h(560, 1360, 720), c: GINKGO, o: 1, w: 2.5, draw: true }],
    build(el, tl) {
      U.kicker(el, 'Ⅱ', '군산 — 소멸위험과 행정 지정');
      const g = at('div', 96, 236, 900, { style: { color: PAPER } });
      const cells = (n, st) => h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(18,1fr)', gap: 8, width: 820, marginTop: 18 } }, Array.from({ length: n }, () => h('span', { style: Object.assign({ aspectRatio: '1', borderRadius: 2 }, st) })));
      const grid = cells(92, { background: 'rgba(236,231,220,.55)' }), grid2 = cells(18, { border: '2px solid rgba(226,169,59,.75)' });
      g.append(h('div.lab', '인구감소지역 92곳'), grid, h('div.lab', { text: '인구감소관심지역 18곳', style: { marginTop: 34 } }), grid2);
      const out = at('div', 1170, 250, 650, { style: { color: PAPER } },
        h('div', { style: { width: 120, height: 120, border: '4px solid ' + CORAL, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', font: '700 30px/1 var(--sans)', color: CORAL } }, '군산'),
        h('div.body', { html: '2022 소멸위험지역 신규 포함<br>2024 도내 소멸위험진입지역 6곳 중 하나', style: { marginTop: 30, fontSize: 28 } }),
        h('div.body', { html: '두 명단 모두 <b style="color:' + CORAL + '">미포함</b>', style: { marginTop: 14, fontSize: 28 } }),
        h('div', { class: 'h-m', html: words('소멸위험과\n*행정 지정*의 차이'), style: { marginTop: 30 } }));
      el.append(g, out);
      const pol = at('div', 96, 200, 1100, { style: { color: PAPER } });
      [['고향사랑기부제', '2024년 약 4억 8,300만 원 모금 (목표의 166%)'], ['청년 정책', '청년뜰 창업 지원 · 월세 지원 · 구직활동수당 · 지역정착수당'], ['전입·정착 지원', '전입자 평생학습 강좌 무료 · 주소 갖기 캠페인'], ['보육·교육', '공공학습 플랫폼 · 중·고등학생 시내버스 무상'], ['지역경제', '군산사랑상품권 + 공공배달앱 연계']].forEach(([a, b]) =>
        pol.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '260px 1fr', alignItems: 'center', minHeight: 78, borderTop: '1px solid rgba(236,231,220,.2)' } }, h('span', { text: a, style: { font: '600 28px/1.3 var(--sans)' } }), h('span', { text: b, style: { font: '400 24px/1.4 var(--sans)', color: '#B8BEC2' } }))));
      const job = at('div', 1290, 200, 540, { style: { color: PAPER } });
      const pbar = (lab, v, n) => h('div', { style: { marginTop: 26 } }, h('div', { style: { display: 'flex', justifyContent: 'space-between', font: '500 22px/1.4 var(--sans)' } }, h('span', lab), h('span.mono', n)), h('div', { style: { height: 26, background: 'rgba(236,231,220,.14)', marginTop: 10, position: 'relative' } }, h('div', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: v + '%', background: CORAL } })), h('div.big', { text: v + '%', style: { fontSize: 54, marginTop: 10 } }));
      job.append(h('div.lab', '군산형 일자리 · 목표 대비'), pbar('고용', 30.9, '530명'), pbar('생산', 1.3, '4,300대'));
      el.append(pol, job); gsap.set([pol, job], { autoAlpha: 0 });
      const q = U.head('h-l', 96, 420, 1728, '그렇다면,\n수도권에 사는 대학생인 _우리는?_', { textAlign: 'center', color: PAPER });
      const qs = at('div.body', 96, 760, 1728, { text: '지자체의 힘만으로는 청년 유출을 되돌리기 어렵다 — 보고서의 결론', style: { textAlign: 'center', color: '#8D99A3', fontSize: 26 } });
      el.append(q, qs); gsap.set(qs, { autoAlpha: 0 });
      R.in(tl, g, 0.2); tl.fromTo(grid.children, { scale: 0 }, { scale: 1, duration: 0.4, stagger: 0.008, ease: 'back.out(2)' }, 0.4); tl.fromTo(grid2.children, { scale: 0 }, { scale: 1, duration: 0.4, stagger: 0.02, ease: 'back.out(2)' }, 1.1); R.in(tl, out, 1.5); tl.mark();
      R.out(tl, [g, out]); tl.set([pol, job], { autoAlpha: 1 }); R.in(tl, pol.children, '+=0.05', { stagger: 0.08 }); R.in(tl, job.children, '-=0.4', { stagger: 0.12 }); tl.mark();
      R.out(tl, [pol, job]); R.words(tl, q, '+=0.1', { duration: 1.2 }); R.in(tl, qs, '-=0.3'); tl.mark();
    },
  };
})();
