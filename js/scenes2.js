/* scenes2.js — Act Ⅲ: relay (S10), field day (S11–S13), SNS (S14), data (S15), site (S16), users (S17), proposals (S18). */
(function () {
  'use strict';
  const { h, sv, at, words, R, fmt, img, Shape } = G;
  const U = G.U, DATA = window.DATA, SC = window.SCENES;
  const PAPER = '#ECE7DC', INK = '#15181B', CORAL = '#E4572E', GINKGO = '#E2A93B', TEALL = '#63AEC2';
  const CITY = '출처: 군산시청 일자리경제과 유통화폐계 「가맹점 조회」 · 공공누리 제4유형(출처표시·비상업적 이용·변경금지)';

  /* =========================================================== S10 relay */
  const SX = [180, 492, 804, 1116, 1428, 1740];
  SC.S10 = {
    theme: 'field',
    line: [{ pts: Shape.h(180, 1740, 540), c: INK, o: 0.8, w: 2, dur: 1.4 }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 다섯 단계와 새 주소 공개');
      const st = [['현장 인터뷰로\n문제 찾기', '11. 14.'], ['직접 소비하며\n확인하기', '11. 14.'], ['해결 도구\n(웹사이트) 만들기', '12. 4. 공개'], ['대학생·주민에게\n배포하고 의견 듣기', '12. 7. · 10명'], ['새 주소 공개 ·\n검색 수록 신청', '12. 7. · 새 주소'], ['정책으로\n제안하기', '12. 8. · 군산 시민광장']];
      const items = st.map(([t, d], i) => {
        const pub = i === 4, col = pub ? '#B07F1E' : i === 5 ? CORAL : INK; // 12. 7. supplementary launch milestone
        const g = at('div', SX[i] - 150, 380, 300, { style: { textAlign: 'center' } });
        g.append(h('div.big', { text: pub ? '+' : '①②③④+⑤'[i], style: { fontSize: 54, color: col } }));
        const dot = at('div', SX[i] - 11, 529, 22, { style: { height: 22, borderRadius: '50%', background: pub ? '#E8E1D3' : col, border: pub ? '3px solid ' + GINKGO : 'none', boxShadow: '0 0 0 6px #E8E1D3' } });
        const tt = at('div', SX[i] - 150, 590, 300, { style: { textAlign: 'center', color: pub ? '#8A6214' : INK } }, h('div', { text: t, style: { font: '600 29px/1.32 var(--sans)', letterSpacing: '-.025em', whiteSpace: 'pre-line', wordBreak: 'keep-all' } }), h('div.lab', { text: d, style: { marginTop: 16, color: pub ? '#8A6214' : undefined } }));
        el.append(g, dot, tt); return [g, dot, tt];
      });
      const arcs = sv('svg', { width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;overflow:visible' });
      const paths = [];
      for (let i = 0; i < 5; i++) { const c = i === 4 ? GINKGO : CORAL; const p = sv('path', { d: 'M' + (SX[i] + 28) + ' 505 Q ' + ((SX[i] + SX[i + 1]) / 2) + ' 425 ' + (SX[i + 1] - 28) + ' 505', fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linecap': 'round' }); arcs.appendChild(p); paths.push(p); arcs.appendChild(sv('path', { d: 'M-9 -9 L3 0 L-9 9', fill: 'none', stroke: c, 'stroke-width': 2.5, transform: 'translate(' + (SX[i + 1] - 28) + ' 505) rotate(28)', class: 'ah' })); }
      el.appendChild(arcs);
      const quote = U.head('h-m', 96, 190, 1728, '앞 활동에서 얻은 결과가\n다음 활동의 *근거*가 되었다.', { textAlign: 'center' });
      const qsrc = at('div.src', 96, 840, 1728, { text: '보고서 9–10쪽 · 새 주소는 보고서 14쪽 · 검색 수록 신청은 팀 기록(12. 7.)', style: { textAlign: 'center' } });
      el.append(quote, qsrc); gsap.set([arcs.querySelectorAll('.ah'), qsrc], { autoAlpha: 0 }); gsap.set(quote.querySelectorAll('.wi'), { yPercent: 112 });
      items.forEach((it, i) => { R.in(tl, it, 0.5 + i * 0.22, { stagger: 0.06 }); });
      tl.mark();
      tl.to(items.map(i => i[0]), { y: 40, opacity: 0.25, duration: 0.6 });
      R.words(tl, quote, '<'); paths.forEach((p, i) => R.draw(tl, p, i ? '-=0.5' : '<+=0.3', { duration: 0.7 }));
      R.fadeIn(tl, arcs.querySelectorAll('.ah'), '-=0.4', { stagger: 0.1 }); R.fadeIn(tl, qsrc, '<'); tl.mark();
    },
  };

  /* =========================================================== S11 field: market, interviews */
  const ARCH = Shape.smooth([[600, 887], [656, 672], [713, 512], [778, 343], [844, 250], [938, 137], [1031, 44], [1172, -69], [1313, -144], [1388, -196], [1463, -144], [1528, 44], [1575, 250], [1613, 419], [1669, 653], [1734, 887], [1781, 1028]]);
  const THEMES11 = [
    ['청년 유출', '10명 중 9명이 일자리 부족을 꼽았다. 50년 차 상인은 기업이 없어 젊은 층이 떠나고, 소비가 줄어 시장도 침체된다고 했다.', '문헌의 원인 분석을 현장에서 확인'],
    ['결제 방식', '비현금 결제가 80% 이상이고 상품권을 거의 매일 쓴다. 다만 가게마다 카드·QR 방식이 달라 지도 앱이나 매장 입구에 표시해 달라고 했다.', '결제수단별 가맹점 찾기 웹사이트 · 시민제안'],
    ['교통', '버스 배차가 1시간~1시간 30분이라 차 없이는 다니기 어렵다.', '축제 귀갓길에 직접 겪음'],
    ['머물 거리', '외지인은 먹기만 하고 금방 돌아가고, 축제 말고는 청년 여가시설이 부족하다.', '불꽃축제 현장 확인 · 연계 관광지 카드뉴스'],
    ['상권·지원사업', '대형마트 증가와 군산역 이전으로 손님이 줄었고, 상인 고령화로 지원사업·컨설팅이 잘 활용되지 않는다.', '현장 발견으로 기록'],
    ['생활 만족', '조용하고 편해서 계속 살고 싶고, 나이가 들수록 더 편하다.', '지역의 매력은 충분'],
  ];
  SC.S11 = {
    theme: ['field', 'field', 'paper'], lb: [true, true, false, false], fx: [{ rain: 0.35, market: 0.8 }, { market: 1 }, {}],
    line: [{ pts: ARCH, c: GINKGO, o: 0.95, w: 3, dur: 2 }, 'hide'],
    build(el, tl) {
      const ph = U.photo(0, 0, 1920, 1080, 'media/img/fig28.jpg', '50% 40%');
      el.appendChild(ph);
      const cap = at('div', 96, 968, 1728, { style: { display: 'flex', justifyContent: 'space-between', color: PAPER, zIndex: 31, font: '500 20px/1 var(--mono)', letterSpacing: '.06em' } }, h('span', '2026. 11. 14. (토) · 비 · 군산공설시장'), h('span', { text: '보고서 10쪽 · 현장 사진', style: { opacity: 0.6 } }));
      const k = at('div', 96, 60, 1728, { style: { color: PAPER, zIndex: 31, font: '500 19px/1 var(--mono)', letterSpacing: '.14em' } }, 'Ⅲ — 현장 · 11월 14일');
      el.append(cap, k);
      // b1: interviews
      const p18 = U.photo(0, 138, 700, 804, 'media/ev/interview.jpg', '50% 50%');
      const iv = at('div', 790, 190, 1040);
      iv.append(h('div.lab', '군산공설시장 · 군산신영시장'),
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 20 } }, h('span.big', { text: '10명', style: { fontSize: 150 } }), h('span', { text: '+ 군산 거주 청년 2명', style: { font: '600 36px/1.3 var(--sans)', color: '#B07F1E' } })),
        h('div.body', { text: '상인 · 자영업자 · 장기 거주 주민을 한 명씩, 답변에 따라 추가 질문', style: { marginTop: 22, fontSize: 27 } }));
      const qs = at('div', 790, 560, 620);
      qs.appendChild(h('div.lab', '사전 질문지'));
      [['상인', 7], ['주민', 6], ['청년', 12]].forEach(([a, n]) => qs.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '90px 1fr 60px', alignItems: 'center', gap: 16, marginTop: 18 } }, h('span', { text: a, style: { font: '600 26px/1 var(--sans)' } }), h('span', { style: { display: 'flex', gap: 6 } }, Array.from({ length: n }, () => h('span', { style: { width: 26, height: 26, border: '2px solid #15181B', borderRadius: 3 } }))), h('span.big', { text: n, style: { fontSize: 34 } }))));
      const q17 = at('div.doccard', 1460, 560, 360, { style: { padding: 12 } }, img('media/doc/fig17.webp'), h('div.cap', '[사전 제작한 인터뷰 질문 리스트] 일부'));
      el.append(p18, iv, qs, q17);
      // b2: matrix
      const mx = at('div', 96, 140, 1728);
      mx.appendChild(h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 26 } }, h('div', { class: 'h-s', html: '10명 중 <b class="em">9명</b>이 일자리 부족을 꼽았다' }), h('div.lab', '주제 · 상인·주민의 답변 · 우리 조의 직접행동')));
      this.rows = THEMES11.map((r, i) => { const row = h('div.mx.hit', { onclick: () => this.focus(i) }, h('div.t', r[0]), h('div.a', r[1]), h('div.d', r[2])); mx.appendChild(row); return row; });
      mx.appendChild(h('div.src', { text: '보고서 11쪽 [인터뷰 결과 정리] · 간접 인용', style: { marginTop: 14 } }));
      el.appendChild(mx);
      const pay = at('div', 96, 900, 1728, { style: { font: '600 26px/1.3 var(--sans)', color: CORAL } }, '→ 이 한마디가 웹사이트와 시민제안의 출발점이 되었다');
      el.appendChild(pay);
      gsap.set([p18, iv, qs, q17, mx, pay], { autoAlpha: 0 });
      tl.fromTo(ph.firstChild, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0);
      U.develop(tl, ph, 0, 1.8); R.in(tl, [k, cap], 1, { stagger: 0.1 }); tl.mark();
      tl.to(ph, { autoAlpha: 0, duration: 0.8 }); U.develop(tl, p18, '-=0.3', 1.2); R.in(tl, [iv, qs, q17], '-=0.6', { stagger: 0.15 }); tl.mark();
      R.out(tl, [p18, iv, qs, q17, k, cap]); tl.set(mx, { autoAlpha: 1 }); R.in(tl, mx.children, '+=0.1', { stagger: 0.07 }); tl.mark();
      tl.to(this.rows.filter((_, i) => i !== 1), { opacity: 0.22, duration: 0.5 }); tl.to(this.rows[1], { backgroundColor: 'rgba(228,87,46,.07)', duration: 0.5 }, '<'); R.in(tl, pay, '<');
      tl.mark();
    },
    focus(i) {
      if (this.focusTween) this.focusTween.kill();
      this.focusTween = gsap.to(this.rows, { opacity: j => j === i ? 1 : 0.22,
        backgroundColor: j => j === i ? 'rgba(228,87,46,.07)' : 'rgba(228,87,46,0)', duration: 0.35 });
    },
    on(k, inst, dir) {
      if (this.focusTween) {
        this.focusTween.kill(); this.focusTween = null;
        gsap.set(this.rows, { clearProps: 'opacity,backgroundColor' });
        if (k === 3 && (inst || dir < 0)) this.focus(1);
      }
    },
  };

  /* =========================================================== S12 16:11 */
  SC.S12 = {
    theme: 'field', lb: [true, true, false], fx: [{ market: 1 }, { market: 0.8 }, { market: 0.5 }],
    line: ['hide', { pts: Shape.h(96, 1100, 330), c: CORAL, o: 0.9, w: 2, draw: true }, { pts: Shape.h(1474, 1616, 560), c: CORAL, o: 1, w: 4, dur: 0.4 }],
    build(el, tl) {
      const k = at('div', 96, 60, 1728, { style: { color: PAPER, zIndex: 31, font: '500 19px/1 var(--mono)', letterSpacing: '.14em' } }, 'Ⅲ — 현장 · 상품권 쓰기');
      el.appendChild(k);
      const ph27 = U.photo(1180, 160, 560, 760, 'media/img/fig27.jpg', '50% 45%');
      const A = at('div', 96, 250, 1000);
      A.append(h('div.lab', '11. 14. · 모바일 앱으로 구매'), h('div.big', { text: '100,000원', style: { fontSize: 150, marginTop: 26 } }), h('div.body', { text: '군산사랑상품권 구매·충전 화면', style: { marginTop: 30 } }), h('div.src', { text: '보고서 11쪽 (왼쪽) 구매·충전 화면', style: { marginTop: 18 } }));
      el.append(ph27, A);
      // receipt
      const strip = at('div.photo.tone', 96, 200, 1728, { style: { height: 577 } }, img('media/img/fig13.jpg', { style: 'object-fit:contain' }));
      const crop = at('div.photo.tone', 1180, 160, 560, { style: { height: 748 } }, img('media/img/fig13.jpg', { style: 'position:absolute;width:2240px;height:748px;max-width:none;left:-1120px;top:0;object-fit:fill' }));
      const B = at('div', 96, 180, 1000);
      B.append(h('div.lab', '가족에게주는김 · 군산공설시장'), h('div.big', { text: '16:11', style: { fontSize: 190, marginTop: 20, color: INK } }));
      const facts = at('div', 96, 370, 1000);
      [['결제 금액', '10,000원'], ['결제 일시', '2026-11-14 16:11'], ['결제 후 잔액', '90,000원']].forEach(([a, b]) => facts.appendChild(h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid #CFC8BB', padding: '18px 0', width: 1000 } }, h('span', { text: a, style: { font: '500 27px/1 var(--sans)', color: '#5C6166' } }), h('span.big', { text: b, style: { fontSize: 46 } }))));
      const three = at('div.body', 96, 690, 1000, { html: '이렇게 <b>가맹점 3곳</b>(공설시장 · 카페 · 식당)에서 <b>QR 결제</b>' });
      const bsrc = at('div.src', 96, 760, 1000, { text: '보고서 11쪽 (오른쪽) QR 결제 화면 · 사진 원본' });
      el.append(strip, crop, B, facts, three, bsrc);
      // back to 이성당
      const row = at('div', 96, 470, 1728);
      row.append(h('div.ledger.head', { style: { gridTemplateColumns: '360px 360px 1fr 360px' } }, h('div', '상호'), h('div', '업종'), h('div', '주소'), h('div', '상품권')),
        h('div.ledger', { style: { gridTemplateColumns: '360px 360px 1fr 360px' } }, h('div', { style: { fontWeight: 700 }, text: '㈜이성당' }), h('div', '음식점 및 주점업'), h('div', '군산시 중앙로 177'), h('div', { style: { color: '#9A9284', fontWeight: 600 }, text: '사용 가능' })),
        h('div.stamp', { style: { left: 1160, top: -130 } }, h('small', '현장 확인 2026. 11. 14.'), '사용 불가'));
      const head = U.head('h-m', 96, 700, 1728, '직접 써 보지 않았다면 알기 어려웠을\n‘가맹점 정보 *불일치*’');
      const sub = at('div.body', 96, 900, 1728, { text: '— 답사의 가장 큰 수확', style: { color: '#5C6166' } });
      el.append(row, head, sub);
      gsap.set([strip, crop, B, facts, three, bsrc, row, sub], { autoAlpha: 0 });
      U.develop(tl, ph27, 0.1, 1.4); R.in(tl, A.children, 0.4, { stagger: 0.12 }); R.in(tl, k, 0.4); tl.mark();
      R.out(tl, [ph27, A]); U.develop(tl, strip, '+=0.05', 1); tl.to(strip, { autoAlpha: 0, duration: 0.6 }, '+=1.2');
      U.develop(tl, crop, '-=0.3', 1.1); R.in(tl, [B, facts.children, three, bsrc], '-=0.8', { stagger: 0.1 }); tl.set(facts, { autoAlpha: 1 }, '<'); tl.mark();
      R.out(tl, [crop, B, facts, three, bsrc, k]); R.in(tl, row, '+=0.2');
      tl.fromTo(row.querySelector('.stamp'), { autoAlpha: 0, scale: 2.2 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power4.in' }, '+=0.2');
      tl.call(U.sfx('stamp'), null, '>-0.02');
      R.words(tl, head, '+=0.2'); R.in(tl, sub, '-=0.4'); tl.mark();
      gsap.set(head.querySelectorAll('.wi'), { yPercent: 112 });
    },
  };

  /* =========================================================== S13 fireworks */
  SC.S13 = {
    theme: 'dusk', lb: true, fx: [{ fw: true }, { fw: true }], line: 'hide',
    build(el, tl) {
      const k = at('div', 96, 60, 1728, { style: { color: PAPER, zIndex: 31, font: '500 19px/1 var(--mono)', letterSpacing: '.14em' } }, 'Ⅲ — 현장 · 20:00 군산 불꽃 축제');
      const p20 = U.photo(96, 160, 1000, 760, 'media/img/fig20.jpg', '50% 50%');
      const p16 = U.photo(1130, 160, 694, 390, 'media/img/fig16.jpg', '50% 50%');
      const t = at('div', 1130, 590, 694, { style: { color: PAPER } }, h('div.lab', '현장 분위기'),
        h('div', { style: { font: '500 30px/1.55 var(--sans)', marginTop: 16, letterSpacing: '-.02em' }, html: '관람객이 매우 많았고<br>주변 식당이 붐볐으며<br>외지에서 온 사람도 적지 않았다' }), h('div.src', { text: '보고서 12쪽', style: { marginTop: 18 } }));
      el.append(k, p20, p16, t);
      const p14 = U.photo(960, 160, 864, 760, 'media/img/fig14.jpg', '50% 50%');
      const B = at('div', 96, 250, 820, { style: { color: PAPER } });
      B.append(h('div', { class: 'h-m', html: words('축제는 사람을 모았지만,\n끝난 뒤 *머물 곳*은 부족했다.') }),
        h('div', { style: { marginTop: 50, borderTop: '1px solid rgba(236,231,220,.22)', paddingTop: 26 } }, h('div.lab', '귀갓길'), h('div', { text: '시내버스를 타기 어려웠다', style: { font: '600 34px/1.4 var(--sans)', marginTop: 12 } }), h('div.body-s', { text: '인터뷰: “버스 배차가 1시간~1시간 30분”', style: { color: '#B8BEC2', marginTop: 10 } })),
        h('div.src', { text: '보고서 12쪽 · 군산 불꽃 축제에서 불꽃놀이를 구경하는 조원들', style: { marginTop: 30 } }));
      el.append(p14, B); gsap.set([p14, B], { autoAlpha: 0 });
      R.in(tl, k, 0.2); U.develop(tl, p20, 0.2, 1.6); U.develop(tl, p16, 0.7, 1.4); R.in(tl, t, 1.2); tl.mark();
      tl.to([p20, p16, t], { autoAlpha: 0.0, duration: 0.8 }); U.develop(tl, p14, '-=0.3', 1.4); tl.set(B, { autoAlpha: 1 }, '<'); R.words(tl, B.firstChild, '<'); R.in(tl, [B.children[1], B.children[2]], '-=0.4', { stagger: 0.15 }); tl.mark();
    },
  };

  /* =========================================================== S14 @gunsan_sp */
  // daily views 11. 7. – 12. 6., traced from the insights graph on report p.13 (sum ≈ 2,580 vs the reported 2,554):
  // the shape is evidence, single-day values are approximate — so no per-day numbers are printed.
  const VIEWS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 775, 400, 20, 21, 23, 12, 18, 17, 26, 8, 14, 5, 20, 720, 75, 134, 52, 20, 172, 18, 10];
  const VX0 = 1070, VX1 = 1800, VY0 = 700, VH = 250, VMAX = 775;
  const vpt = (v, i) => [VX0 + (VX1 - VX0) * i / (VIEWS.length - 1), VY0 - VH * v / VMAX];
  SC.S14 = {
    theme: 'harbor',
    line: ['hide', () => {
      if (G.D.dir > 0 && window.Sound) Sound.cue('plot', { dur: 2.4, vals: VIEWS });
      return { pts: Shape.poly(VIEWS.map(vpt)), c: GINKGO, w: 2.5, o: 1, draw: true, quiet: true, dur: 2.4, ease: 'power1.inOut' };
    }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 알리기');
      const A = at('div', 96, 200, 860, { style: { color: PAPER } });
      A.append(h('div.lab', '인스타그램 @gunsan_sp · 수도권 청년에게'), h('div', { class: 'h-m', html: words('“군산에 기부하면\n뭐가 좋을까?”'), style: { marginTop: 26 } }),
        h('div.body', { text: '고향사랑기부제의 세액공제와 답례품을 소개 — 군산에 살지 않아도 기부로 지역에 힘을 보탤 수 있다', style: { marginTop: 30, color: '#C9CDD0', fontSize: 28 } }), h('div.src', { text: '보고서 13쪽 · 게시물(1)', style: { marginTop: 20 } }));
      const ph = (x, y, w, hh, src, rot) => { const p = at('div.phone', x, y, w, { style: { height: hh, transform: 'rotate(' + rot + 'deg)' } }, img(src)); el.appendChild(p); return p; };
      const a1 = ph(1060, 170, 360, 640, 'media/doc/fig1.webp', -4), a2 = ph(1440, 230, 360, 640, 'media/doc/fig4.webp', 3);
      el.appendChild(A);
      // b1 — the views curve: the 한 줄 itself draws the data (and is faintly heard, pitch = views)
      const num = h('span.big', { text: '0', style: { fontSize: 104, letterSpacing: '-.03em' } });
      const b1 = at('div', VX0, 196, VX1 - VX0, { style: { color: PAPER } },
        h('div.lab', '인스타그램 인사이트 · 조회수 · 2026. 11. 7. – 12. 6. (30일)'),
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 10 } }, num, h('span', { text: '회', style: { font: '600 34px/1 var(--sans)' } })));
      const base = at('div', VX0, VY0, VX1 - VX0, { style: { height: 1, background: 'rgba(236,231,220,.35)', transformOrigin: '0 50%' } });
      const axis = at('div', VX0, VY0 + 14, VX1 - VX0, { style: { display: 'flex', justifyContent: 'space-between', font: '500 19px/1 var(--mono)', color: '#8D99A3' } }, h('span', '11. 7.'), h('span', '12. 6.'));
      const peaks = [9, 22].map(i => { const [x, y] = vpt(VIEWS[i], i); return at('div', x - 7, y - 7, 14, { style: { height: 14, borderRadius: '50%', background: GINKGO, boxShadow: '0 0 0 6px rgba(226,169,59,.18)' } }); });
      const bar = at('div', VX0, 772, VX1 - VX0, { style: { height: 12, display: 'flex', gap: 4 } },
        h('div', { style: { flex: '0 0 52%', background: 'rgba(236,231,220,.55)', transformOrigin: '0 50%' } }), h('div', { style: { flex: '1 1 auto', background: GINKGO, transformOrigin: '0 50%' } }));
      const leg = at('div', VX0, 798, VX1 - VX0, { style: { display: 'flex', justifyContent: 'space-between', font: '600 24px/1.3 var(--sans)', color: PAPER } },
        h('span', '팔로워 1,327회 · 52%'), h('span', { text: '비팔로워 1,227회 · 48%', style: { color: GINKGO } }));
      const orig = at('div', VX0, 862, VX1 - VX0, { style: { display: 'flex', alignItems: 'center', gap: 14 } },
        ...['ig-summary', 'ig-views'].map(n => h('div.hit', { style: { pointerEvents: 'auto', cursor: 'zoom-in' }, onclick: () => G.Viewer.openImg('media/ev/' + n + '.webp', '보고서 13쪽 · 인스타그램 인사이트 화면') },
          img('media/ev/' + n + '.webp', { style: 'height:96px;display:block;border-radius:6px;opacity:.9' }))),
        h('div.src', { text: '곡선은 보고서 13쪽 인사이트 그래프를 따라 그린 것 · 일별 값은 근사 · 원본 화면 클릭', style: { flex: 1 } }));
      const b2 = [base, axis, ...peaks, bar, leg, orig];
      el.append(b1, ...b2);
      const B = at('div', 96, 200, 900, { style: { color: PAPER } });
      B.append(h('div.lab', '@gunsan_sp · 운영 11. 16. – 12. 7. · 팔로워 47명'),
        ...['고향사랑기부제 — 군산에 기부하면 뭐가 좋을까?', '군산 불꽃 축제', '수도권 쏠림 현상', '군산 소상공인 · 지역주민 · 청년 인터뷰', '군산의 과거와 현재', '군산사랑상품권 가맹점 찾기 웹사이트'].map((t, i) => h('div', { style: { display: 'grid', gridTemplateColumns: '50px 1fr', borderTop: '1px solid rgba(236,231,220,.2)', padding: '16px 0', font: '500 27px/1.35 var(--sans)', letterSpacing: '-.02em' } }, h('span.mono', { text: String(i + 1).padStart(2, '0'), style: { color: '#8D99A3', fontSize: 20 } }), h('span', t))),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 22, marginTop: 34 } }, h('span', { html: '카드뉴스 <b class="big" style="font-size:64px">6</b>건', style: { font: '600 34px/1 var(--sans)' } }), U.tag('done', '운영 기간과 통계 기간은 다름'), U.tag('wait', '조회수 ≠ 사람 수')),
        h('div.src', { text: '보고서 12–13쪽 · 조회수는 방문자 수나 지역 소비를 뜻하지 않음', style: { marginTop: 22 } }));
      el.appendChild(B);
      gsap.set([b1, ...b2, B], { autoAlpha: 0 });
      R.in(tl, A.children, 0.2, { stagger: 0.12 }); tl.fromTo([a1, a2], { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.15 }, 0.4); tl.mark();
      const t1 = tl.duration();
      R.out(tl, A, t1); tl.to([a1, a2], { autoAlpha: 0, y: -40, duration: 0.5, ease: 'power2.in', stagger: 0.06 }, t1);
      tl.set(B, { autoAlpha: 1 }, t1 + 0.3); R.in(tl, B.children, t1 + 0.3, { stagger: 0.06 });
      R.fadeIn(tl, [b1, axis], t1 + 0.1); tl.fromTo(base, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, t1 + 0.1);
      tl.fromTo(peaks, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out', stagger: 0.9 }, t1 + 1.0);
      R.count(tl, num, 0, 2554, t1 + 2.35, 1.3);
      tl.set(bar, { autoAlpha: 1 }, t1 + 2.6); tl.fromTo(bar.children, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, t1 + 2.6);
      R.fadeIn(tl, [leg, orig], t1 + 3.0, { stagger: 0.2 }); tl.mark();
    },
  };

  /* =========================================================== S15 data: 25,176 → 19,035 */
  SC.S15 = {
    theme: 'harbor', line: ['hide', undefined, undefined, { pts: Shape.h(160, 1760, 540), c: PAPER, o: 0.9, w: 2, dur: 0.6 }, 'hide'],
    world: [undefined, undefined, undefined, { layout: 'map', from: 'line', dur: 3 }, { layout: 'bars', dur: 2.4 }, { layout: 'map', ring: true, dim: 0.55, dur: 2.4 }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 만들기 · 데이터');
      // b0 two inconveniences
      const card = (x, n, t, s) => at('div', x, 300, 780, { style: { color: PAPER, borderTop: '2px solid ' + PAPER, paddingTop: 26 } }, h('div.big', { text: n, style: { fontSize: 60, color: GINKGO } }), h('div', { class: 'h-s', text: t, style: { marginTop: 22 } }), h('div.body-s', { text: s, style: { color: '#B8BEC2', marginTop: 16 } }));
      const c1 = card(96, '①', '가게마다 결제 방식이 다르다', '상인 인터뷰 — “지도 앱이나 매장 입구에 표시해 달라”');
      const c2 = card(1000, '②', '온라인 정보가 현장과 다를 수 있다', '이성당 — 목록에는 있었지만 계산대에서는 쓸 수 없었다');
      const c3 = U.head('h-m', 96, 760, 1728, '이 두 가지 불편을 *우리 손으로* 줄여 보기', { color: PAPER });
      el.append(c1, c2, c3);
      // b1 collect
      const shot = at('div.shot', 96, 190, 880, {}, img('media/doc/C1.png'));
      const shotA = at('div.attrib', 96, 846, 880, { text: CITY + ' · 첫 화면(2026. 12. 6. 조회) 원본' });
      const cnt = at('div', 1060, 210, 760, { style: { color: PAPER } });
      const num = h('div.big', { text: '0', style: { fontSize: 170, marginTop: 20 } });
      cnt.append(h('div.lab', '수집 · 2026. 12. 4.'), num, h('div', { text: '건 — 군산시청 가맹점 조회 자료 전체', style: { font: '500 32px/1.4 var(--sans)', marginTop: 16 } }), h('div.body-s', { text: '첫 번호 25176 · 마지막 2,518쪽까지', style: { color: '#8D99A3', marginTop: 12 } }));
      el.append(shot, shotA, cnt);
      // b2 merge example (markers sit outside the screenshot; the image itself stays untouched)
      const mk = (y, t) => at('div', 18, y - 16, 70, { style: { color: CORAL, font: '600 18px/32px var(--mono)', textAlign: 'right' } }, t + ' ▸');
      const m1 = mk(190 + 143 * 880 / 1930, '①'), m2 = mk(190 + 803 * 880 / 1930, '②');
      const rows = at('div', 1060, 470, 764, { style: { color: PAPER } });
      const r = (n, t, m) => h('div', { style: { display: 'grid', gridTemplateColumns: '56px 1fr', alignItems: 'center', borderTop: '1px solid rgba(236,231,220,.22)', padding: '14px 0' } }, h('span', { text: n, style: { color: CORAL, font: '600 22px/1 var(--mono)' } }), h('div', h('div', { html: t, style: { font: '500 25px/1.4 var(--sans)' } }), h('div', { style: { marginTop: 10 } }, U.chips(m))));
      const ra = r('①', '<span class="mono" style="color:#8D99A3">25176</span> 골목통닭 · 칠성4길 146(산북동)', 3), rb = r('②', '<span class="mono" style="color:#8D99A3">25171</span> 골목통닭 · 칠성4길 146(산북동)', 4);
      rows.append(ra, rb);
      const merged = at('div', 1060, 760, 764, { style: { color: PAPER, border: '1.5px solid ' + PAPER, borderRadius: 6, padding: '18px 22px' } }, h('div.lab', '→ 한 가게로 정리'), h('div', { text: '골목통닭 · 칠성4길 146(산북동)', style: { font: '600 28px/1.4 var(--sans)', marginTop: 10 } }), h('div', { style: { marginTop: 12 } }, U.chips(7)));
      el.append(m1, m2, rows, merged);
      // b3 map of dots
      const big = at('div', 96, 150, 900, { style: { color: PAPER } }, h('div.lab', '정리된 가맹점 정보'), h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 10 } }, h('span.big', { text: '19,035', style: { fontSize: 120 } }), h('span', { text: '건', style: { font: '500 40px/1 var(--sans)' } })));
      const note = at('div.src.nolabel', 96, 948, 1728, { text: '점 1개 = 1건 · 동 중심점 기준 배치 · 개별 가게 위치 아님 · 2026. 12. 4. 수집 스냅샷 기반 발표용 시각화 · ' + CITY.replace('출처: ', '원자료: ') });
      const labs = at('div', 0, 0, 1920, { style: { height: 1080, pointerEvents: 'none' } });
      const counts = {}; for (let i = 0; i < World.N; i++) counts[DATA.stores.dongs[World.mask && DATA.stores.dong.charCodeAt(i) - 48]] = (counts[DATA.stores.dongs[DATA.stores.dong.charCodeAt(i) - 48]] || 0) + 1;
      // callouts: centroids sit within ~150px of each other, so labels go outward on leader lines
      const lead = sv('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: 'position:absolute;left:0;top:0;overflow:visible' });
      labs.appendChild(lead);
      [['소룡동', 770, 318, 'r'], ['산북동', 730, 520, 'r'], ['나운동', 900, 700, 'r'], ['수송동', 1270, 690, 'l'], ['조촌동', 1350, 480, 'l'], ['중앙로1가', 1290, 300, 'l']].forEach(([n, lx, ly, side]) => {
        const d = DATA.stores.dongs.indexOf(n); if (d < 0) return; const p = World.dongXY(d);
        lead.appendChild(sv('polyline', { points: p[0] + ',' + p[1] + ' ' + lx + ',' + ly + ' ' + (lx + (side === 'l' ? 14 : -14)) + ',' + ly, fill: 'none', stroke: PAPER, 'stroke-opacity': 0.45, 'stroke-width': 1 }));
        lead.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 3.5, fill: 'none', stroke: PAPER, 'stroke-width': 1.2 }));
        const x = side === 'l' ? lx + 22 : lx - 22 - 220;
        labs.appendChild(at('div', x, ly - 22, 220, { style: { color: PAPER, font: '500 17px/1.3 var(--mono)', opacity: 0.9, textAlign: side === 'l' ? 'left' : 'right' } }, h('div', { text: n, style: { font: '600 20px/1.3 var(--sans)' } }), h('div', { text: fmt(counts[n]) + '건', style: { opacity: 0.7 } })));
      });
      labs.appendChild(at('div', World.dongXY(63)[0] - 110, World.dongXY(63)[1] + 70, 260, { style: { color: '#8D99A3', font: '500 16px/1.35 var(--mono)', textAlign: 'center' } }, '기타 447건\n(동 정보 없음)'));
      labs.lastChild.style.whiteSpace = 'pre-line';
      // faint coastline from the province outlines
      const MAP = World.MAP, gx0 = Math.min(...DATA.stores.geo.filter(Boolean).map(g => g[0])), gy0 = Math.min(...DATA.stores.geo.filter(Boolean).map(g => g[1]));
      const coast = U.kmap([gx0 - MAP.x / MAP.k, gy0 - MAP.y / MAP.k, 1920 / MAP.k, 1080 / MAP.k]); coast.classList.add('k15');
      el.insertBefore(coast, el.firstChild);
      el.append(big, labs, note);
      // b4 bars
      const B = World.BARS;
      const segLab = [['세 가지 모두', '#F3EFE5'], ['모바일 · 카드', TEALL], ['지류만', GINKGO], ['그 외 조합', '#8A949B']];
      const bars = at('div', 0, 0, 1920, { style: { height: 1080, pointerEvents: 'none', color: PAPER } });
      B.segs.forEach((s, i) => bars.appendChild(at('div', s.x, B.y - 128, Math.max(s.w, 200), {}, h('div.big', { text: Math.round(s.pct) + '%', style: { fontSize: 72, color: segLab[i][1] } }), h('div', { text: segLab[i][0] + ' · ' + fmt(s.count) + '건', style: { font: '500 22px/1.4 var(--sans)', marginTop: 8 } }))));
      bars.appendChild(at('div', 160, B.y + B.h + 40, 1600, { style: { font: '400 24px/1.5 var(--sans)', color: '#B8BEC2' } }, '보고서: 세 가지를 모두 받는 곳 약 31% · 종이 상품권만 받는 곳도 약 31%'));
      bars.appendChild(at('div.lab', 160, 170, 900, { text: '결제 방식별 구성 · 19,035건' }));
      el.appendChild(bars);
      // b5 the one record + live filter
      const ex = at('div', 1240, 160, 600, { style: { color: PAPER } });
      ex.append(h('div.lab', { text: '결제 방식이 모두 꺼진 1건', style: { color: CORAL } }), h('div', { text: '㈜이성당', style: { font: '700 54px/1.2 var(--sans)', marginTop: 12, letterSpacing: '-.03em' } }),
        h('div.body-s', { text: '“' + DATA.stores.note + '”', style: { marginTop: 18, color: '#C9CDD0', fontSize: 23 } }), h('div.src', { text: '11.14 현장 확인: 사용 불가 · 12.6 시청 목록: 2건 등록', style: { marginTop: 14 } }));
      const ctl = at('div', 1240, 600, 600, { style: { color: PAPER, pointerEvents: 'auto' } });
      const cnum = h('span.big', { text: fmt(World.N), style: { fontSize: 64 } });
      const bits = { qr: 1, card: 2, paper: 4 }; let on = 0;
      const btns = [['qr', '모바일(QR)'], ['card', '카드'], ['paper', '지류']].map(([k, t]) => h('span.btn.hit', { text: t, onclick: e => { on ^= bits[k]; e.currentTarget.classList.toggle('on', !!(on & bits[k])); const n = World.filter(on); cnum.textContent = fmt(n); } }));
      ctl.append(h('div.lab', '결제 방식 골라 보기'), h('div', { style: { display: 'flex', gap: 12, marginTop: 16 } }, btns), h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 22 } }, cnum, h('span', { text: '건', style: { font: '500 26px/1 var(--sans)' } })));
      this.resetFilter = () => { on = 0; btns.forEach(b => b.classList.remove('on')); cnum.textContent = fmt(World.N); };
      el.append(ex, ctl);
      const all = [shot, shotA, cnt, m1, m2, rows, merged, big, labs, note, bars, ex, ctl, coast];
      gsap.set(all, { autoAlpha: 0 }); gsap.set(c3.querySelectorAll('.wi'), { yPercent: 112 });
      R.in(tl, [c1, c2], 0.2, { stagger: 0.2 }); R.words(tl, c3, 0.9); tl.mark();
      R.out(tl, [c1, c2, c3]); R.in(tl, [shot, shotA], '+=0.05', { y: 60 }); R.in(tl, cnt, '-=0.5'); R.count(tl, num, 0, 25176, '-=0.4', 1.8); tl.mark();
      tl.to(cnt, { autoAlpha: 0, duration: 0.4 }); R.in(tl, [m1, m2], '<', { stagger: 0.15 }); R.in(tl, rows.children, '-=0.3', { stagger: 0.15 }); tl.set(rows, { autoAlpha: 1 }, '<');
      tl.to(rb, { y: -64, autoAlpha: 0, duration: 0.7, ease: 'power3.inOut' }, '+=0.4'); tl.to(ra, { opacity: 0.45, duration: 0.7 }, '<'); R.in(tl, merged, '-=0.2'); tl.mark();
      R.out(tl, [shot, shotA, m1, m2, rows, merged]); R.fadeIn(tl, coast, '+=0.6', { duration: 1.6 }); R.in(tl, big, '-=1.2'); R.fadeIn(tl, [labs, note], '-=0.6', { duration: 1 }); tl.mark();
      R.out(tl, [labs, coast, big]); R.fadeIn(tl, bars, '+=1.4', { duration: 0.9 }); tl.mark();
      R.out(tl, bars); R.fadeIn(tl, coast, '+=1.2', { duration: 1 }); R.in(tl, [ex, ctl], '-=0.4', { stagger: 0.15 }); tl.mark();
    },
    on(k, inst) {
      if (k !== 5 && this.resetFilter) { this.resetFilter(); }
      if (k === 3 && !inst) gsap.delayedCall(0.55, () => { if (G.D.sc === this && G.D.beat === 3) G.Line.to('hide'); });
      if (k === 3 && inst) G.Line.to('hide', true);
    },
    leave() { if (this.resetFilter) this.resetFilter(); },
  };

  /* =========================================================== S16 the site (recorded) */
  const STEPS = DATA.steps.filter(s => s.t != null);
  SC.S16 = {
    theme: 'harbor', line: [{ pts: Shape.h(110, 1322, 912), c: PAPER, o: 0.4, w: 1.5, draw: true }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 만들기 · 사이트 시연 (녹화본)');
      const mon = at('div.monitor', 96, 170, 1240, { style: { height: 710 } });
      const v = h('video', { src: 'media/video/demo.mp4', muted: '', playsinline: '', preload: 'auto' }); v.muted = true;
      mon.appendChild(v); el.appendChild(mon); this.v = v;
      // fallback: if the video cannot be decoded on the venue PC, show the 18 recorded step screenshots instead
      v.addEventListener('error', () => { if (this.fb) return; this.fb = img('media/ui/' + STEPS[0].id + '.webp'); mon.replaceChild(this.fb, v); G.toast('영상 대신 단계별 화면으로 표시합니다', 2400); if (G.D.sc === this) this.on(G.D.beat, false); });
      const ticks = at('div', 110, 895, 1212, { style: { height: 34, pointerEvents: 'auto' } });
      STEPS.forEach((s, i) => {
        const t = h('span.hit', { title: s.id + ' · ' + s.count, style: { position: 'absolute', left: (s.t / 60) * 1212 - 9 + 'px', top: '8px', width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #ECE7DC', background: '#0E1C26' },
          onclick: () => { this.stopSeg(); if (this.fb) this.fb.src = 'media/ui/' + s.id + '.webp'; else { v.currentTime = s.t; v.pause(); } this.mark(i); } });
        ticks.appendChild(t);
      });
      this.ticks = [...ticks.children];
      const tlab = at('div.src.nolabel', 110, 940, 1212, { text: '● 실측 단계 18개 — 클릭하면 해당 화면으로 · 녹화: 2026. 12. 6. 22:01 · 1920×1080 · 무음' });
      el.append(ticks, tlab);
      const col = at('div', 1400, 170, 424, { style: { color: PAPER } });
      const A = h('div');
      A.append(h('div.lab', '이성당 검색'), ...[['검색', '1곳'], ['지도 핀', '현장 확인 메모'], ['정보가 달라요', '오류 알리기'], ['+ 모바일(QR)', '0곳']].map(([a, b], i) =>
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid rgba(236,231,220,.2)', padding: '18px 0', marginTop: i ? 0 : 18 } }, h('span', { text: a, style: { font: '500 26px/1.3 var(--sans)' } }), h('span', { text: b, style: { font: '600 26px/1.3 var(--sans)', color: i === 3 ? CORAL : PAPER } }))));
      const Bf = h('div', { style: { position: 'absolute', left: 0, top: 0, width: 424 } });
      const fun = [['짬뽕', 39], ['+ 장미동 · 음식점', 5], ['+ 모바일(QR)', 4], ['+ 카드', 4], ['+ 지류(종이)', 3]];
      Bf.append(h('div.lab', '‘짬뽕’ 검색 → 조건 더하기'));
      this.fun = fun.map(([a, n], i) => { const r = h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid rgba(236,231,220,.2)', padding: '12px 0', marginTop: i ? 0 : 18 } }, h('span', { text: a, style: { font: '500 25px/1.3 var(--sans)' } }), h('span.big', { text: n, style: { fontSize: 58, color: i === 4 ? GINKGO : PAPER } })); Bf.appendChild(r); return r; });
      Bf.appendChild(h('div.src', { text: '사이트 실측 · 12. 4. 스냅샷으로 다시 계산해도 같은 결과', style: { marginTop: 18 } }));
      const C = h('div', { style: { position: 'absolute', left: 0, top: 0, width: 424 } });
      C.append(h('div.lab', '전화 확인 · 12. 7.'), h('div', { html: '이성당 외<br><span class="big" style="font-size:120px">29</span>곳', style: { font: '600 40px/1.1 var(--sans)', marginTop: 22 } }),
        h('div.body-s', { text: '보고서에 따르면 이성당 외 29곳은 기존 정보와 일치했다.', style: { marginTop: 24, color: '#C9CDD0' } }), h('div', { style: { marginTop: 22 } }, U.tag('rep', '보고서 기재')),
        h('div', { style: { marginTop: 60, borderTop: '1px solid rgba(236,231,220,.2)', paddingTop: 20 } }, h('div.lab', '사이트 주소 · 12. 7.부터'), h('div.mono', { text: 'gunsan-46f6e.web.app', style: { fontSize: 24, marginTop: 10, color: GINKGO } }), h('div.src.nolabel', { text: '녹화는 새 주소 공개 전(12. 6.) · 새 주소도 기능·자료 같음 (12. 7. 확인)', style: { marginTop: 8, lineHeight: 1.45 } })));
      col.append(A, Bf, C); el.appendChild(col);
      const calls = at('div.hit', 980, 300, 330, { style: { pointerEvents: 'auto', cursor: 'zoom-in', background: '#fff', borderRadius: 18, padding: 8, boxShadow: '0 30px 60px rgba(0,0,0,.45)' },
        onclick: () => G.Viewer.openImg('media/ev/calls.webp', '보고서 14쪽 · 12. 7. 전화 확인 통화 기록 · 전화번호 가림') },
        img('media/ev/calls.webp', { style: 'display:block;width:100%;border-radius:12px' }),
        h('div', { text: '통화 기록 · 12. 7. · 번호 가림', style: { position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 12, font: '500 18px/1 var(--sans)', color: '#C9CDD0', textAlign: 'center' } }));
      el.appendChild(calls);
      gsap.set([Bf, C, calls, ...this.fun], { autoAlpha: 0 });
      R.in(tl, mon, 0.2, { y: 40 }); R.in(tl, A.children, 0.5, { stagger: 0.1 }); tl.mark();
      R.out(tl, A); tl.set(Bf, { autoAlpha: 1 }, '<');
      [0, 4.4, 7.4, 8.6, 11.2].forEach((d, i) => { R.in(tl, this.fun[i], i === 0 ? '<+=0.2' : '<+=' + (d - [0, 4.4, 7.4, 8.6, 11.2][i - 1]), { duration: 0.6 }); tl.call(U.sfx('click'), null, '<'); }); // each filter in the site demo is a click (same start, so the next '<' is unchanged)
      tl.mark();
      R.out(tl, Bf); R.in(tl, C, '<+=0.2'); R.in(tl, C.children, '<', { stagger: 0.1 });
      tl.fromTo(calls, { autoAlpha: 0, y: 70, rotation: 5 }, { autoAlpha: 1, y: 0, rotation: 2, duration: 1.0, ease: 'expo.out' }, '<+=0.3'); tl.call(G.Sound_at('paper', { level: 0.7 }), null, '<'); tl.mark();
    },
    mark(i) { this.ticks.forEach((t, j) => { t.style.background = j === i ? '#E2A93B' : '#0E1C26'; t.style.borderColor = j === i ? '#E2A93B' : '#ECE7DC'; }); },
    stopSeg() { if (this.pending) { this.v.removeEventListener('loadedmetadata', this.pending); this.pending = null; } if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; (this.fbT || []).forEach(clearTimeout); this.fbT = []; },
    seg(a, b, inst) {
      const v = this.v; this.stopSeg();
      if (this.fb) { // still-image fallback, paced like the recording
        const show = s => { this.fb.src = 'media/ui/' + s.id + '.webp'; this.mark(STEPS.indexOf(s)); };
        const inSeg = STEPS.filter(s => s.t >= a - 0.6 && s.t <= b + 0.6);
        if (inst || !inSeg.length) { show(inSeg[inSeg.length - 1] || STEPS.reduce((m, s) => Math.abs(s.t - b) < Math.abs(m.t - b) ? s : m)); return; }
        inSeg.forEach(s => this.fbT.push(setTimeout(() => show(s), Math.max(0, s.t - a) * 1000)));
        return;
      }
      const go = () => {
        if (inst) { v.currentTime = b; v.pause(); return; }
        v.currentTime = a; const p = v.play(); if (p && p.catch) p.catch(() => {});
        const loop = () => { if (v.currentTime >= b - 0.04) { v.pause(); this.raf = 0; return; } this.raf = requestAnimationFrame(loop); };
        this.raf = requestAnimationFrame(loop);
      };
      if (v.readyState >= 1) go(); else { this.pending = go; v.addEventListener('loadedmetadata', go, { once: true }); }
      const idx = STEPS.findIndex(s => Math.abs(s.t - b) < 0.6); this.mark(idx);
    },
    on(k, inst) {
      if (k === 0) this.seg(4.9, 19.6, inst);
      else if (k === 1) this.seg(19.7, 34.9, inst);
      else if (k === 2) this.seg(57.8, 57.8, true);
    },
    leave() { this.stopSeg(); if (this.v) this.v.pause(); },
  };

  /* =========================================================== S17 ten users */
  SC.S17 = {
    theme: 'paper',
    line: ['hide', undefined, { pts: Shape.circle(1480, 560, 190, -90, 360), c: INK, o: 0.8, w: 2, draw: true }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 써 보게 하고 듣기');
      const people = at('div', 96, 250, 1728, { style: { display: 'flex', gap: 26, alignItems: 'flex-end' } });
      for (let i = 0; i < 10; i++) people.appendChild(h('div', { style: { width: 128, height: 128, borderRadius: '50%', background: i < 8 ? GINKGO : '#2E6E82', opacity: 0.92 } }));
      const pl = at('div', 96, 410, 1728, { style: { display: 'flex', gap: 26 } }, h('div', { style: { width: 128 * 8 + 26 * 7, borderTop: '2px solid #B07F1E', paddingTop: 14, font: '600 28px/1.3 var(--sans)', color: '#8A6214' } }, '수도권 대학생 8명'), h('div', { style: { width: 128 * 2 + 26, borderTop: '2px solid #2E6E82', paddingTop: 14, font: '600 28px/1.3 var(--sans)', color: '#2E6E82' } }, '군산 주민 2명'));
      const tot = at('div', 96, 560, 1728, {}, h('div', { class: 'h-m', html: words('사이트를 직접 써 보게 한 뒤 인터뷰') }), h('div.body-s', { text: '편리한 점 · 아쉬운 점 · 앞으로의 이용 의향', style: { color: '#5C6166', marginTop: 14 } }));
      const trial = U.photo(1370, 530, 390, 370, 'media/ev/trial.jpg', '50% 42%');
      tot.appendChild(h('div.src', { text: '12. 7. · 보고서 10쪽, 14쪽 · 사용자 10명', style: { marginTop: 28 } }));
      el.append(people, pl, tot, trial);
      const cols = at('div', 96, 210, 1728, { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 50 } });
      [['편리했던 점', ['가게마다 다른 상품권 종류를 미리 조사할 수 있다', '실제 가게 정보를 토대로 수정해 믿을 만하다']], ['아쉬웠던 점', ['지속적인 업데이트가 어렵다 → 이용자가 직접 정보를 수정할 수 있으면']], ['이용 의향', ['낯선 가게에 갈 때 많이 쓸 것 같다', '방문객들의 꾸준한 수요가 있을 것 같다']]].forEach(([t, xs], i) =>
        cols.appendChild(h('div', { style: { borderTop: '2px solid ' + (i === 1 ? CORAL : INK), paddingTop: 22 } }, h('div', { text: t, style: { font: '700 32px/1.3 var(--sans)', color: i === 1 ? CORAL : INK } }), ...xs.map(x => h('div.body-s', { text: x, style: { marginTop: 22, fontSize: 27 } })))));
      const ctag = at('div', 96, 892, 1728, { style: { display: 'flex', gap: 16, alignItems: 'center' } }, U.tag('rep', '정성 응답 · 10명'), h('span.src', '보고서 14–15쪽 · 응답 빈도와 점수는 기록되지 않음'));
      const feedback = at('div', 96, 556, 1728, { style: { display: 'flex', gap: 24, alignItems: 'center' } },
        ...['chat1','chat2'].map(n => h('div.hit', { style: { pointerEvents: 'auto' }, onclick: () => G.Viewer.openImg('media/ev/'+n+'.webp', '보고서 14쪽 · 온라인 인터뷰 일부') },img('media/ev/'+n+'.webp',{style:'height:306px;display:block'}))),
        h('div.body-s', '군산 청년과의 온라인 인터뷰 · 클릭하면 확대'));
      el.append(cols, ctag, feedback);
      const req = at('div', 96, 220, 700);
      req.append(h('div.lab', '직접 수정 요청'), h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 18 } }, h('span.big', { text: '5', style: { fontSize: 150, color: CORAL } }), h('span', { text: '건', style: { font: '600 40px/1 var(--sans)' } })),
        h('div.body', { text: '“이용자가 직접 정보를 고칠 수 있으면 좋겠다”', style: { marginTop: 20 } }), h('div', { class: 'h-s', html: words('→ ‘정보가 달라요’로 제보'), style: { marginTop: 40 } }));
      const ph = at('div.phone', 860, 230, 290, { style: { height: 628 } }, img('media/ui/M3-dialog.webp'));
      const loopL = [['이용자가 알리면', 1480, 318], ['운영자가 확인하고', 1790, 730], ['반영합니다', 1250, 730]].map(([t, x, y]) => at('div', x - 150, y, 300, { style: { textAlign: 'center', font: '600 28px/1.3 var(--sans)', letterSpacing: '-.02em' } }, t));
      const lsrc = at('div.src', 96, 920, 900, { text: '보고서 15쪽 · 사이트 화면(휴대폰)' });
      el.append(req, ph, ...loopL, lsrc);
      gsap.set([feedback, trial, cols, ctag, req, ph, lsrc, ...loopL], { autoAlpha: 0 });
      tl.fromTo(people.children, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.08 }, 0.2); R.in(tl, pl, 1); R.words(tl, tot.firstChild, 1.2); R.in(tl, [tot.children[1], tot.lastChild], 1.5); U.develop(tl, trial, 0.6, 1.1); tl.mark();
      tl.to([people, pl, tot, trial], { autoAlpha: 0, y: -30, duration: 0.5 }); tl.set(cols, { autoAlpha: 1 }); R.in(tl, cols.children, '<', { stagger: 0.15 }); R.in(tl, ctag, '-=0.3');
      { const t = tl.duration(); tl.set(feedback, { autoAlpha: 1 }, t - 0.2);
        [...feedback.children].forEach((c, i) => { const p = t + 0.15 + i * 0.45; tl.fromTo(c, { autoAlpha: 0, y: 26, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' }, p); if (i < 2) tl.call(G.Sound_at('pop', { pitch: 1 + i * 0.12 }), null, p); }); }
      tl.mark();
      R.out(tl, [cols, ctag, feedback]); R.in(tl, req, '+=0.1'); R.words(tl, req.lastChild, '-=0.3'); R.in(tl, ph, '-=0.6', { y: 60 }); R.in(tl, loopL, '-=0.2', { stagger: 0.3 }); R.fadeIn(tl, lsrc, '<'); tl.mark();
    },
  };

  /* =========================================================== S18 three proposals */
  const PROP = ['POL-01', 'POL-02', 'POL-03'].map(id => DATA.facts[id].ko_source.replace(/\n/g, ' '));
  SC.S18 = {
    theme: 'day',
    line: [{ pts: Shape.circle(960, 600, 260, -90, 360), c: INK, o: 0.85, w: 2.5, dur: 1.6 }, { pts: Shape.circle(250, 560, 110, -90, 360), c: INK, o: 0.7, w: 2 },
      { pts: Shape.rrect(508, 180, 1328, 694, 18), c: INK, o: 0.55, w: 1.5, dur: 1.5 }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 시민제안');
      const top = at('div', 96, 170, 1728, { style: { textAlign: 'center' } }, h('div', { class: 'h-s', html: words('학생 몇 명이 약 2만 개 가맹점을 계속 관리하기는 어렵다 → *제도로*') }));
      const nodes = [['이용자가 제보', 960, 290], ['담당 부서가 확인', 1400, 770], ['반영', 640, 770]].map(([t, x, y]) => at('div', x - 170, y, 340, { style: { textAlign: 'center', font: '600 32px/1.3 var(--sans)' } }, t));
      const scale = at('div', 760, 570, 400, { style: { textAlign: 'center' } }, h('div.lab', '사이트의 고리를'), h('div', { text: '군산시의 고리로', style: { font: '700 34px/1.3 var(--serif)', marginTop: 8 } }));
      el.append(top, ...nodes, scale);
      const loopMini = at('div', 140, 520, 220, { style: { textAlign: 'center', font: '600 20px/1.35 var(--sans)' } }, '제보 → 확인 → 반영');
      const docs = at('div', 520, 190, 1304);
      const ev = ['근거: 상인 인터뷰 — 결제 방식 표시 요청', '근거: 이성당 현장 확인 · 3주 뒤 시청 목록', '근거: 사용자 요청 5건 → 정보가 달라요'];
      const titles = ['결제수단별 가맹점 정보 제공 개선', '가맹점 정보의 주기적인 갱신', '이용자 참여형 정보 오류 제보 기능 도입'];
      this.docs = PROP.map((p, i) => {
        const body = p.replace(/^[^:]+:\s*/, '');
        const d = h('div', { style: { display: 'grid', gridTemplateColumns: '90px 1fr', borderTop: '1.5px solid #15181B', padding: '24px 0 26px' } },
          h('div', { text: String(i + 1), style: { font: '600 64px/1 var(--serif)' } }),
          h('div', h('div', { text: titles[i], style: { font: '700 34px/1.3 var(--sans)', letterSpacing: '-.025em' } }), h('div.body-s', { text: body, style: { marginTop: 10, color: '#3A3F44' } }), h('div.lab', { text: ev[i], style: { marginTop: 12, textTransform: 'none', letterSpacing: '.02em', color: '#2E6E82' } })));
        docs.appendChild(d); return d;
      });
      docs.appendChild(h('div.src', { text: '보고서 15쪽 〈제안 내용〉 원문', style: { borderTop: '1.5px solid #15181B', paddingTop: 12 } }));
      const status = at('div', 520, 930, 1304, { style: { display: 'flex', gap: 16, alignItems: 'center' } }, U.tag('done', '제출 · 2026. 12. 8. · 군산 시민광장'), h('span', '·'), U.tag('wait', '공식 접수·답변 확인 전'), h('span.src.nolabel', { text: '보고서 16쪽 ‘내 제안보기’ 화면 · 접수 회신 아님', style: { marginLeft: 8 } }));
      const proof = at('div.hit', 520, 192, 1304, { style: { pointerEvents: 'auto', cursor: 'zoom-in', filter: 'drop-shadow(0 22px 36px rgba(21,24,27,.16))' },
        onclick: () => G.Viewer.openImg('media/ev/proposal.webp', '군산 시민광장 · 내 제안보기 · 보고서 16쪽') },
        img('media/ev/proposal.webp', { style: 'display:block;width:100%;height:670px;object-fit:contain' }));
      el.append(loopMini, docs, status, proof);
      gsap.set([proof, loopMini, docs, status, ...this.docs], { autoAlpha: 0 });
      R.words(tl, top.firstChild, 0.3); R.in(tl, nodes, 0.9, { stagger: 0.25 }); R.in(tl, scale, 1.6); tl.mark();
      R.out(tl, [top, ...nodes, scale]); R.fadeIn(tl, loopMini, '+=0.6'); tl.set(docs, { autoAlpha: 1 }, '<'); R.in(tl, this.docs, '<', { stagger: 0.35 }); R.fadeIn(tl, docs.lastChild, '>'); tl.mark();
      R.out(tl, docs);
      { const t = tl.duration(); tl.fromTo(proof, { autoAlpha: 0, y: 90, rotation: -1.6 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.1, ease: 'expo.out' }, t); tl.call(G.Sound_at('paper'), null, t);
        tl.set(status, { autoAlpha: 1 }, t + 1.0); R.in(tl, status.children, t + 1.0, { stagger: 0.12 }); tl.call(G.Sound_at('send'), null, t + 1.05); }
      tl.mark();
    },
  };

  /* =========================================================== S18B public launch (12. 7.): new address · SEO · Search Console
     Facts only: the team reports a Google Search Console submission. Indexing, ranking and traffic are NOT claimed.
     Verified 12. 7.: both addresses open, no redirect from the old one, same 19,035-store data file. */
  const URL_OLD = 'gunsan-giftcard.onrender.com', URL_NEW = 'gunsan-46f6e.web.app';
  const PX = [240, 600, 960, 1320, 1680], PY = 640;
  SC.S18B = {
    theme: 'harbor',
    line: ['hide', undefined, { pts: Shape.h(PX[0], PX[2], PY), c: PAPER, o: 0.9, w: 2.5, draw: true, dur: 1.1 }],
    build(el, tl) {
      U.kicker(el, 'Ⅲ', '직접행동 — 공개 · 더 많은 시민에게');
      /* left column: where we are in the arc, the claim, the two addresses */
      const arcL = at('div', 96, 172, 600, { style: { display: 'flex', alignItems: 'center', gap: 12, font: '500 18px/1 var(--mono)', letterSpacing: '.04em', color: '#8D99A3', whiteSpace: 'nowrap' } },
        ['발견', '개발', '의견·개선', '공개'].map((t, i) => [i ? h('i', { style: { width: 26, height: 1, background: 'currentColor', opacity: 0.5 } }) : null, h('span', { text: t, style: i === 3 ? { color: GINKGO, fontWeight: 600 } : {} })]));
      const head = U.head('h-m', 96, 236, 600, '더 많은 시민이\n_검색으로_\n찾을 수 있게', { color: PAPER });
      const addr = at('div', 96, 520, 560, { style: { color: PAPER } },
        h('div.lab', '새 주소 · 2026. 12. 7.'), h('div.mono', { text: URL_NEW, style: { fontSize: 30, color: GINKGO, marginTop: 10 } }),
        h('div.lab', { text: '이전 주소', style: { marginTop: 26 } }), h('div.mono', { text: URL_OLD, style: { fontSize: 22, color: '#8D99A3', marginTop: 8 } }),
        h('div', { style: { marginTop: 30 } }, U.tag('done', '두 주소 모두 열림 · 자료 같음')),
        h('div.src.nolabel', { text: '12. 7. 직접 접속 확인 · 이전 주소는 새 주소로 자동 연결되지 않음', style: { marginTop: 14 } }));
      const seo = at('div', 96, 520, 560, { style: { color: PAPER } },
        h('div.lab', '검색 최적화 (SEO)'),
        ...[['페이지 제목', '질문형 → 검색어형'], ['검색 설명문', '첫 화면 소개 문장'], ['공유 미리보기', 'og 5개 · 구조화 데이터']].map(([a, b], i) =>
          h('div', { style: { display: 'grid', gridTemplateColumns: '36px 200px 1fr', alignItems: 'baseline', borderTop: '1px solid rgba(236,231,220,.2)', padding: '16px 0', marginTop: i ? 0 : 14 } }, h('span', { text: '✓', style: { color: TEALL, font: '700 22px/1 var(--sans)' } }), h('span', { text: a, style: { font: '600 26px/1.3 var(--sans)' } }), h('span', { text: b, style: { font: '400 21px/1.3 var(--sans)', color: '#C9CDD0' } }))),
        h('div.src.nolabel', { text: '검색 · 지도 · ‘정보가 달라요’ 기능과 가맹점 자료는 그대로', style: { borderTop: '1px solid rgba(236,231,220,.2)', paddingTop: 14 } }));
      el.append(arcL, head, addr, seo);

      /* right: a browser window that turns over to show its page source */
      const fr = at('div', 700, 170, 1124, { style: { height: 720, perspective: '2600px' } });
      const card = h('div', { style: { position: 'absolute', inset: 0, transformStyle: 'preserve-3d' } });
      const face = back => h('div.bface', { style: back ? { transform: 'rotateY(180deg)' } : {} });
      const front = face(false), rear = face(true);
      const urlTxt = h('span', { text: URL_OLD });
      front.append(h('div.bbar', h('i'), h('i'), h('i'), h('div.burl', h('span', { text: 'https://', style: { color: '#6B7780' } }), urlTxt)));
      const vp = h('div.bvp');
      const crop = s => img(s, { style: 'position:absolute;left:-226px;top:0;width:1547px;height:auto' }); // site column, 4K capture
      const shotOld = crop('media/ui/N0-old.webp'), shotNew = h('div', { style: { position: 'absolute', inset: 0 } }, crop('media/ui/N1-new.webp'));
      const edge = h('div', { style: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 3, background: GINKGO, boxShadow: '0 0 18px rgba(226,169,59,.8)' } });
      vp.append(shotOld, shotNew, edge); front.appendChild(vp);
      const cap = h('div.bcap', { text: '12. 7. 접속 화면 · 이전 주소 → 새 주소' });
      front.appendChild(cap);
      /* page source (abridged from the live page, 12. 7.) */
      const M = t => '<span class="mk">' + t + '</span>';
      const T = t => '<span class="ct">' + t + '</span>';
      const src = [
        T('&lt;title&gt;') + '군산사랑상품권 ' + M('가맹점·사용처 찾기') + ' | 군산 ' + M('지역화폐 검색') + T('&lt;/title&gt;'),
        T('&lt;meta name="description"') + ' content="군산사랑상품권 ' + M('가맹점과 사용처') + '를 한눈에 찾아보세요. …"' + T('&gt;'),
        T('&lt;meta name="robots"') + ' content="' + M('index,follow') + ',max-image-preview:large"' + T('&gt;'),
        T('&lt;meta property="og:title"') + ' content="군산사랑상품권 가맹점·사용처 찾기"' + T('&gt;') + ' <span class="cm">+ og 4개</span>',
        T('&lt;script type="application/ld+json"&gt;') + ' "@type": "WebSite", "inLanguage": "ko-KR",',
        '&nbsp;&nbsp;"keywords": [' + ['군산사랑상품권', '군산사랑상품권 가맹점', '군산사랑상품권 사용처', '군산 지역화폐', '군산 상품권 사용처'].map(k => '"' + M(k) + '"').join(', ') + ']',
        '<span class="cm">&lt;!-- 기존: &lt;title&gt;군산사랑상품권 가맹점 찾기&lt;/title&gt; · 설명문·og·구조화 데이터 없음 --&gt;</span>',
      ].map(s => h('div.cl', { html: s }));
      rear.append(h('div.bbar', h('i'), h('i'), h('i'), h('div.burl', h('span', { text: 'view-source:', style: { color: '#6B7780' } }), URL_NEW)), h('div.bsrc', src), h('div.bcap', { text: '페이지 소스 일부 · 2026. 12. 7. 확인' }));
      card.append(front, rear); fr.appendChild(card); el.appendChild(fr);

      /* beat 3: submitted ≠ indexed — five stations on the line, the last two still open */
      const top = U.head('h-m', 96, 196, 1728, '제출까지 했습니다.\n_수록 여부는 확인 전입니다._', { textAlign: 'center', color: PAPER });
      const dash = at('div', PX[2], PY - 1, PX[4] - PX[2], { style: { height: 0, borderTop: '2.5px dashed rgba(236,231,220,.55)' } });
      const ST = [['새 주소 공개', 'done', '완료 · 12. 7.', URL_NEW], ['검색 최적화', 'done', '완료', '제목 · 설명 · 구조화 데이터'], ['Google Search\nConsole 제출', 'rep', '제출 · 팀 보고', '2026. 12. 7.'], ['Google 검색\n수록', 'wait', '대기 · 확인 전', 'Google 처리 결과를 기다리는 중'], ['검색 노출 ·\n방문 효과', 'none', '측정 전', '순위 · 방문 수 자료 없음']];
      const nodes = ST.map(([t, k, tg, sub], i) => {
        const open = i >= 3;
        // the waiting station's dashed ring turns slowly (CSS, on a child so GSAP can still scale the dot)
        const dot = at('div', PX[i] - 13, PY - 13, 26, { style: { height: 26, borderRadius: '50%', background: open ? '#0E1C26' : (i === 2 ? GINKGO : PAPER), border: i === 4 ? '2.5px dashed rgba(236,231,220,.45)' : 'none', boxShadow: '0 0 0 8px #0E1C26' } }, i === 3 ? h('i.spinring') : null);
        const tt = at('div', PX[i] - 170, PY - 138, 340, { style: { textAlign: 'center', color: open ? '#C9CDD0' : PAPER, height: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' } }, h('div', { text: t, style: { font: '600 30px/1.28 var(--sans)', letterSpacing: '-.025em', whiteSpace: 'pre-line' } }));
        const bt = at('div', PX[i] - 170, PY + 44, 340, { style: { textAlign: 'center', color: PAPER } }, U.tag(k, tg), h('div', { text: sub, class: i === 0 ? 'mono' : '', style: { font: i === 0 ? '400 18px/1.4 var(--mono)' : '400 19px/1.45 var(--sans)', color: '#8D99A3', marginTop: 14, wordBreak: 'keep-all' } }));
        el.append(dot, tt, bt); return [dot, tt, bt];
      });
      const foot = at('div.src.nolabel', 96, 930, 1728, { text: '팀 보고(2026. 12. 7.) · Search Console 제출은 Google 검색 수록·검색 순위·방문 증가를 뜻하지 않음 · 접속 확인 2026. 12. 7.', style: { textAlign: 'center' } });
      el.append(top, dash, foot);

      gsap.set([seo, ...seo.children, rear.querySelectorAll('.cl'), dash, foot, ...nodes.flat()], { autoAlpha: 0 });
      gsap.set(top.querySelectorAll('.wi'), { yPercent: 112 });
      gsap.set(shotNew, { clipPath: 'inset(0 100% 0 0)' }); gsap.set(edge, { autoAlpha: 0 });
      gsap.set(rear.querySelectorAll('.mk'), { backgroundSize: '0% 100%' });

      /* b0 — address change: the URL is retyped while the new page wipes over the old one */
      R.fadeIn(tl, arcL, 0.2); R.words(tl, head, 0.3); R.in(tl, fr, 0.4, { y: 40 });
      const del = [URL_OLD, 'gunsan-giftcard.onrender', 'gunsan-giftcard', 'gunsan-'];
      const typ = Array.from({ length: URL_NEW.length - 7 }, (_, k) => URL_NEW.slice(0, 8 + k));
      R.seq(tl, urlTxt, del.concat(typ), 1.5, 1.4);
      tl.set(edge, { autoAlpha: 1 }, 2.2);
      tl.to(shotNew, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut' }, 2.2);
      tl.fromTo(edge, { left: 0 }, { left: 1093, duration: 1.3, ease: 'power2.inOut' }, 2.2);
      tl.to(edge, { autoAlpha: 0, duration: 0.3 }, 3.5);
      R.in(tl, addr.children, 2.6, { stagger: 0.09 });
      tl.mark();
      /* b1 — SEO: the window turns over to its page source; the search words light up */
      R.out(tl, addr); tl.set(seo, { autoAlpha: 1 }, '<');
      tl.call(U.sfx('flip'), null, '<+=0.1');
      tl.to(card, { rotationY: 180, duration: 1.15, ease: 'power3.inOut' }, '<+=0.1');
      R.in(tl, seo.children, '<+=0.3', { stagger: 0.12 });
      R.in(tl, rear.querySelectorAll('.cl'), '<+=0.5', { stagger: 0.1, y: 14, duration: 0.6 });
      tl.to(rear.querySelectorAll('.mk'), { backgroundSize: '100% 100%', duration: 0.5, ease: 'power2.out', stagger: 0.08 }, '>-0.1');
      tl.mark();
      /* b2 — the status line: three solid stations, then a dashed stretch still waiting */
      tl.to([arcL, head, seo, fr], { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power2.in' });
      R.words(tl, top, '>-0.05');
      const n0 = tl.recent().startTime() + 0.35;
      nodes.forEach((nd, i) => {
        const at0 = n0 + [0, 0.26, 0.64, 0.96, 1.28, 1.6, 1.92][i] + (i >= 3 ? 0.55 : 0); // three stations in a quickening run, then the wait
        tl.fromTo(nd[0], { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, at0);
        R.in(tl, [nd[1], nd[2]], at0 + 0.05, { stagger: 0.08, y: 16 });
        if (i < 4) tl.call(U.sfx('step', { i, muted: i === 3 }), null, at0 + 0.04);
      });
      tl.fromTo(dash, { autoAlpha: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.inOut' }, n0 + 0.85);
      R.fadeIn(tl, foot, n0 + 1.9);
      tl.mark();
    },
  };
})();
