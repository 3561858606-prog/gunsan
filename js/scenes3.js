/* scenes3.js — Act Ⅳ (S19–S22), finale (S23), Q&A archive (APX). */
(function () {
  'use strict';
  const { h, sv, at, words, R, fmt, img, Shape } = G;
  const U = G.U, DATA = window.DATA, SC = window.SCENES;
  const PAPER = '#ECE7DC', CORAL = '#E4572E', GINKGO = '#E2A93B', TEALL = '#63AEC2';

  /* =========================================================== S19 evidence ladder */
  const ST = [0, 1, 2, 3, 4].map(i => ({ x: 860 + i * 192, y: 900 - (i + 1) * 118 }));
  const stairs = (() => { const p = [[820, 900]]; ST.forEach((s, i) => { p.push([s.x, 900 - i * 118]); p.push([s.x, s.y]); p.push([s.x + 192, s.y]); }); return p; })();
  SC.S19 = {
    theme: 'dawn',
    line: ['hide', { pts: Shape.poly(stairs), c: PAPER, o: 0.85, w: 2, draw: true, dur: 2 }],
    build(el, tl) {
      U.kicker(el, 'Ⅳ', '성찰 — 무엇을 남겼나');
      const list = at('div', 96, 190, 760, { style: { color: PAPER } });
      const items = [['시장 인터뷰', '상인·주민 10명 + 청년 2명'], ['상품권 결제', '10만 원 구매 · 가맹점 3곳'], ['카드뉴스', '6건 · 조회 2,554회'], ['검색 사이트', '정리된 가맹점 정보 19,035건'], ['사용자 인터뷰', '10명 · 수정 요청 5건'], ['‘정보가 달라요’', '오류 제보 기능'], ['새 주소 공개', '12. 7. · 검색 최적화 · Google 수록 신청'], ['시민제안', '세 가지 제안 · 12. 8. 군산 시민광장 제출']];
      list.appendChild(h('div.lab', { text: '만든 것', style: { marginBottom: 14 } }));
      items.forEach(([a, b]) => list.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '44px 260px 1fr', alignItems: 'center', minHeight: 76, borderTop: '1px solid rgba(236,231,220,.2)' } }, h('span', { text: '✓', style: { color: TEALL, font: '700 26px/1 var(--sans)' } }), h('span', { text: a, style: { font: '600 29px/1.3 var(--sans)' } }), h('span', { text: b, style: { font: '400 24px/1.35 var(--sans)', color: '#C9CDD0' } }))));
      el.appendChild(list);
      const lv = [['산출물', '있음', 'done'], ['이용자 반응', '10명 · 정성', 'done'], ['제도 제안', '제출 · 12. 8.', 'done'], ['공공기관 답변', '확인 전', 'wait'], ['장기 효과', '측정하지 못함', 'none']];
      const steps = lv.map((l, i) => { const s = ST[i]; const e = at('div', s.x + 12, s.y - 104, 176, { style: { color: PAPER } }, h('div', { text: l[0], style: { font: '600 25px/1.25 var(--sans)', letterSpacing: '-.02em', wordBreak: 'keep-all' } }), h('div', { style: { marginTop: 12 } }, U.tag(l[2], l[1]))); e.querySelector('.tag').style.cssText += ';font-size:16px;height:34px;padding:0 10px;white-space:normal'; el.appendChild(e); return e; });
      const q = at('div', 860, 170, 960, { style: { color: PAPER } }, h('div.lab', '어디까지 말할 수 있나'), h('div.body-s', { text: '증거가 있는 곳까지만 불을 켭니다.', style: { color: '#C9CDD0', marginTop: 10 } }));
      el.appendChild(q);
      gsap.set([...steps, q], { autoAlpha: 0 });
      R.in(tl, list.children, 0.2, { stagger: 0.09 }); tl.mark();
      tl.to(list, { opacity: 0.4, duration: 0.6 }); R.in(tl, q, '<');
      { // the lights come on quickly while there is evidence, then the last step waits a moment longer
        const s0 = tl.recent().startTime() + 0.6, OFF = [0, 0.3, 0.64, 1.02, 1.62];
        steps.forEach((st, i) => { R.in(tl, st, s0 + OFF[i]); tl.call(U.sfx('step', { i, muted: i === steps.length - 1 }), null, s0 + OFF[i] + 0.08); });
      }
      tl.mark();
    },
  };

  /* =========================================================== S20 limits */
  SC.S20 = {
    theme: 'dawn', line: [{ pts: Shape.v(560, 260, 880), c: PAPER, o: 0.3, w: 1.5 }],
    build(el, tl) {
      U.kicker(el, 'Ⅳ', '성찰 — 한계');
      const t = U.head('h-l', 96, 380, 440, '한계', { color: PAPER });
      el.appendChild(t);
      const L = [['인터뷰 규모가 작아', '일반화하기 어렵다.'], ['기간이 짧아', 'SNS와 웹사이트의 효과를 오래 지켜보지 못했다.'], ['웹사이트는 시청 자료를 기준으로 해', '실제와 다를 수 있다.']];
      const rows = L.map(([a, b], i) => { const r = at('div', 640, 250 + i * 215, 1180, { style: { color: PAPER, display: 'grid', gridTemplateColumns: '90px 1fr', borderTop: '1px solid rgba(236,231,220,.22)', paddingTop: 26 } }, h('span.big', { text: '0' + (i + 1), style: { fontSize: 40, color: GINKGO } }), h('div', h('div', { text: a, style: { font: '600 40px/1.3 var(--sans)', letterSpacing: '-.025em' } }), h('div', { text: b, style: { font: '400 32px/1.4 var(--sans)', color: '#C9CDD0', marginTop: 8 } }))); el.appendChild(r); return r; });
      R.words(tl, t, 0.2); R.in(tl, rows, 0.5, { stagger: 0.3 }); tl.mark();
    },
  };

  /* =========================================================== S21 reflection */
  SC.S21 = {
    theme: 'dawn', line: ['hide', { pts: Shape.h(96, 1824, 760), c: GINKGO, o: 0.9, w: 2, draw: true, dur: 2.2 }],
    build(el, tl) {
      U.kicker(el, 'Ⅳ', '성찰');
      const lead = at('div', 96, 230, 1728, { style: { color: PAPER } }, h('div.body', { text: '문헌으로만 보던 지방소멸은, 군산에서 만난 주민들에게', style: { color: '#C9CDD0' } }));
      const ws = at('div', 96, 360, 1728, { style: { display: 'flex', gap: 60, color: PAPER } }, ['일자리', '버스 배차 간격', '시장 손님 수'].map(t => h('div', { text: t, class: 'h-l' })));
      const lead2 = at('div.body', 96, 560, 1728, { text: '같은 일상의 문제였다.', style: { color: '#C9CDD0' } });
      el.append(lead, ws, lead2);
      const quote = U.head('h-l', 96, 300, 1728, '부족한 것은 매력이 아니라\n청년이 머물고 다시 찾을 이유,\n그리고 _정확한 정보_였다.', { color: PAPER, fontWeight: 500 });
      const qs = at('div.src', 96, 690, 1000, { text: '보고서 17쪽 「활동 소감」 원문' });
      const rel = at('div', 96, 800, 1728, { style: { color: PAPER } }, h('div', { html: '지방의 문제만이 아니었다 — 수도권에 사는 <b style="color:#E2A93B">우리의 선택과 인식</b>도 이 구조의 일부였다.', style: { font: '500 34px/1.5 var(--sans)', letterSpacing: '-.02em' } }), h('div.src', { text: '요약문 5. 시민적 성찰', style: { marginTop: 10 } }));
      el.append(quote, qs, rel);
      gsap.set([qs, rel], { autoAlpha: 0 }); gsap.set(quote.querySelectorAll('.wi'), { yPercent: 112 });
      R.in(tl, lead, 0.2); R.in(tl, ws.children, 0.6, { stagger: 0.25 }); R.in(tl, lead2, 1.4); tl.mark();
      R.out(tl, [lead, ws, lead2]); R.words(tl, quote, '+=0.2', { duration: 1.3, stagger: 0.09 }); R.fadeIn(tl, qs, '-=0.3'); R.in(tl, rel, '+=0.3'); tl.mark();
    },
  };

  /* =========================================================== S22 next */
  SC.S22 = {
    theme: 'dawn', line: 'hide',
    build(el, tl) {
      U.kicker(el, 'Ⅳ', '성찰 — 후속 활동');
      const F = [['가맹점 정보 갱신', '웹사이트 자료를 주기적으로 다시 모으고, 사용 불가 매장 제보를 받는다'], ['SNS · 검색으로 알리기', '답사 후기 · 사용법 · 주민 인터뷰를 이어 올리고, Google 검색 수록 여부와 반응을 확인한다'], ['머무는 방문 제안', '축제와 연계한 1박 일정, 군산 살아보기 프로그램을 수도권 청년에게 알린다'], ['시민제안 후속 확인', '제안에 대한 답변을 확인하고, 필요하면 보완해 다시 제안한다']];
      const cells = F.map(([a, b], i) => { const c = at('div', 96 + (i % 2) * 884, 220 + Math.floor(i / 2) * 330, 844, { style: { color: PAPER, borderTop: '2px solid ' + (i === 3 ? GINKGO : 'rgba(236,231,220,.5)'), paddingTop: 26 } }, h('div.big', { text: '0' + (i + 1), style: { fontSize: 44, color: GINKGO } }), h('div', { text: a, style: { font: '600 44px/1.25 var(--sans)', letterSpacing: '-.03em', marginTop: 18 } }), h('div', { text: b, style: { font: '400 28px/1.5 var(--sans)', color: '#C9CDD0', marginTop: 14, wordBreak: 'keep-all' } })); el.appendChild(c); return c; });
      R.in(tl, cells, 0.2, { stagger: 0.2 }); tl.mark();
    },
  };

  /* =========================================================== S23 finale */
  const VB23 = U.vbFit(103.4, -35.9, 1920 / 150, 1300, 540);
  const toS = p => [(p[0] - VB23[0]) / VB23[2] * 1920, (p[1] - VB23[1]) / VB23[3] * 1080];
  const SEO = toS(DATA.korea.seoul), GUN = toS(DATA.korea.gunsan);
  const arc = (() => { const c = [Math.min(SEO[0], GUN[0]) - 240, (SEO[1] + GUN[1]) / 2]; const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([(1 - t) * (1 - t) * SEO[0] + 2 * (1 - t) * t * c[0] + t * t * GUN[0], (1 - t) * (1 - t) * SEO[1] + 2 * (1 - t) * t * c[1] + t * t * GUN[1]]); } return p; })();
  SC.S23 = {
    theme: 'night', nohud: true, terminal: true,
    line: [{ pts: arc, c: GINKGO, o: 1, w: 3.5, draw: true, dur: 2.6 }, { pts: Shape.h(96, 900, 640), c: GINKGO, o: 0.9, w: 2.5, dur: 1.6 }],
    build(el, tl) {
      const map = U.kmap(VB23); map.classList.add('k23'); el.appendChild(map);
      const dot = (p, t, al) => at('div', p[0] - 8, p[1] - 8, 16, { style: { height: 16, borderRadius: '50%', background: al ? GINKGO : PAPER } }, h('span', { text: t, style: { position: 'absolute', left: '28px', top: '-8px', font: '600 26px/1 var(--sans)', color: PAPER, whiteSpace: 'nowrap' } }));
      const d1 = dot(SEO, '서울'), d2 = dot(GUN, '군산', true);
      el.append(d1, d2);
      const t = U.head('h-xl', 96, 330, 900, '한 줄로 잇다', { color: PAPER });
      const s = at('div.body', 100, 520, 820, { html: '꼭 이사하지 않아도 —<br>다시 찾고, 쓰고, 알리고, 제안하는 관계로.', style: { color: '#C9CDD0' } });
      el.append(t, s);
      const ph = U.photo(1000, 150, 824, 618, 'media/img/fig28.jpg', '50% 55%');
      const thanks = U.head('h-xxl', 90, 410, 900, '감사합니다', { color: PAPER, fontSize: 150 });
      const team = at('div', 100, 680, 860, { style: { color: PAPER } }, h('div', { text: '비수도권 서포터즈 · 세계와 시민 G22분반', style: { font: '600 28px/1.4 var(--sans)' } }), h('div', { text: '수도권 대학생 6명', style: { font: '400 24px/1.6 var(--sans)', color: '#C9CDD0', marginTop: 8 } }), h('div.mono', { text: 'Instagram @gunsan_sp', style: { fontSize: 22, marginTop: 22, color: GINKGO } }));
      const qr = at('div', 1000, 800, 824, { style: { display: 'flex', alignItems: 'center', gap: 22, color: PAPER } }, img('media/qr.svg', { style: 'width:116px;height:116px;background:#fff;padding:8px;border-radius:4px' }), h('div', h('div.lab', '가맹점 찾기 사이트 (온라인 · 새 주소)'), h('div.mono', { text: 'gunsan-46f6e.web.app', style: { fontSize: 24, marginTop: 8, color: GINKGO } }), h('div.src.nolabel', { text: 'QR 코드로 가맹점 찾기 사이트 열기', style: { marginTop: 6 } })));
      el.append(ph, thanks, team, qr);
      gsap.set([ph, team, qr, d1, d2, s], { autoAlpha: 0 }); gsap.set(thanks.querySelectorAll('.wi'), { yPercent: 112 });
      tl.fromTo(map.querySelectorAll('.pv'), { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.02 }, 0.1);
      R.in(tl, d1, 0.6); R.in(tl, d2, 2.6); R.words(tl, t, 1.2); R.in(tl, s, 2.0); tl.mark();
      tl.to([map, d1, d2, t, s], { autoAlpha: 0, duration: 0.8 }); U.develop(tl, ph, '-=0.2', 1.8); R.words(tl, thanks, '-=1.2', { duration: 1.3 }); tl.call(U.sfx('bloom'), null, tl.recent().startTime()); R.in(tl, [team, qr], '-=0.5', { stagger: 0.2 }); tl.mark();
    },
  };

  /* =========================================================== APX Q&A archive */
  SC.APX = {
    theme: 'harbor', nohud: true, line: 'hide',
    build(el) {
      el.appendChild(h('div.kicker', { html: '<b>Q&amp;A</b><i></i>자료실 — 클릭해서 열기 · ESC 닫기 · ← 끝 장면으로' }));
      const tabs = at('div', 96, 140, 1728, { style: { display: 'flex', gap: 12, pointerEvents: 'auto' } });
      const body = at('div', 96, 220, 1728, { style: { height: 800, overflow: 'auto', color: PAPER, pointerEvents: 'auto' } });
      const panes = {
        '보고서 원문': () => h('div', { style: { maxWidth: 1100 } }, h('div.body', { text: '최종 보고서(2026. 12. 8.) 원문에는 개인정보가 있어 공개본에는 싣지 않았습니다.' }), h('div.body-s', { text: '각 장면 아래의 출처 표시를 누르면 그 내용의 요약과 보고서 쪽수를 볼 수 있습니다. 활동 증거 이미지는 ‘현장 증거’ 탭에 있습니다(이름·번호 가림).', style: { marginTop: 24, color: '#C9CDD0' } })),
        '활동 영역 · 방법': () => {
          const SUM = [['경제정의·노동', '일자리 격차와 청년 유출 · 상권 침체'], ['주거·공간', '수도권 과밀과 비수도권 쇠퇴 · 교통과 정주 여건'], ['지역·자치·공동체', '관계인구 · 지역 소비 · 시민제안']];
          const M = [['1범주', '문헌조사', '국내외 현황 · 원인 · 정부와 민간 정책', 'Ⅰ–Ⅱ'], ['1범주', '심층인터뷰', '시장 상인·주민 10명 · 군산 청년 2명 · 사이트 사용자 10명', 'S11 · S17'], ['1범주', '참여관찰', '시장 답사 · 불꽃축제와 귀갓길', 'S11 · S13'],
            ['2범주', '체험 활동', '상품권 10만 원 구매 · 가맹점 3곳 결제', 'S12'], ['2범주', '입법·정책 제안', '군산 시민광장 시민제안 3가지 (12. 8. 제출)', 'S18'], ['2범주', '미디어 제작', '카드뉴스 6건 · 가맹점 찾기 웹사이트', 'S14 – S16']];
          const top = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22, marginBottom: 40 } }, SUM.map(([a, b]) => h('div', { style: { borderTop: '2px solid #E2A93B', paddingTop: 16 } }, h('div', { text: a, style: { font: '600 34px/1.3 var(--sans)' } }), h('div', { text: b, style: { font: '400 21px/1.5 var(--sans)', color: '#C9CDD0', marginTop: 8 } }))));
          const t = h('div');
          M.forEach(([c, a, b, sc]) => t.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '120px 260px 1fr 180px', alignItems: 'center', minHeight: 64, borderTop: '1px solid rgba(236,231,220,.18)' } }, h('span.mono', { text: c, style: { color: '#8D99A3', fontSize: 18 } }), h('span', { text: a, style: { font: '600 28px/1.3 var(--sans)' } }), h('span', { text: b, style: { font: '400 22px/1.4 var(--sans)', color: '#C9CDD0' } }), h('span.mono', { text: sc, style: { color: '#E2A93B', fontSize: 18 } }))));
          return h('div', h('div.lab', { text: '활동 영역 3', style: { marginBottom: 14 } }), top, h('div.lab', { text: '활동 방법 6 — 1범주 탐색 · 2범주 실천', style: { marginBottom: 6 } }), t, h('div.src', { text: '요약문(GCP 최종보고서 요약문) 체크 항목 · 설문조사는 선택하지 않음 · 오른쪽은 해당 장면', style: { marginTop: 18 } }));
        },
        '행정 지정 현황': () => {
          const row = (a, b, c, hl) => h('div', { style: { display: 'grid', gridTemplateColumns: '420px 280px 1fr', alignItems: 'center', minHeight: 66, borderTop: '1px solid rgba(236,231,220,.18)', color: hl ? PAPER : '#C9CDD0' } }, h('span', { text: a, style: { font: '600 26px/1.3 var(--sans)' } }), h('span.big', { text: b, style: { fontSize: 30 } }), h('span', { text: c, style: { font: '500 24px/1.4 var(--sans)', color: hl ? CORAL : '#C9CDD0' } }));
          const t = h('div', { style: { maxWidth: 1300 } },
            h('div', { style: { display: 'grid', gridTemplateColumns: '420px 280px 1fr', font: '500 16px/2.6 var(--mono)', color: '#8D99A3' } }, h('span', '구분'), h('span', '지정 수'), h('span', '군산')),
            row('인구감소지역 (행정안전부)', '92곳', '포함되지 않음', true), row('인구감소관심지역 (행정안전부)', '18곳', '포함되지 않음', true),
            row('보고서 8쪽 기재 (이전 기준)', '89곳', '포함되지 않음'), row('지방소멸위험지수', '—', '2022년 소멸위험지역 신규 포함 (보고서 8쪽)'));
          return h('div', t,
            h('div.body-s', { text: '두 명단에 없다는 것은 이 두 가지 지정에 들지 않았다는 뜻입니다. 다른 공식 지원이 전혀 없다는 뜻은 아닙니다. 소멸위험지수와 행정 지정은 판단 기준이 다릅니다.', style: { marginTop: 26, maxWidth: 1300, color: '#D7D3CB' } }),
            h('div.src', { text: '행정안전부 「인구감소지역 지정」 2026. 10. 20. 시행 · 2026. 12. 8. 누리집 확인 · 행정구역명은 2024. 1. 18.부터 전북특별자치도 군산시', style: { marginTop: 18 } }));
        },
        '현장 증거': () => {
          const EV = [['interview', 'jpg', '11. 14. 현장 인터뷰', '보고서 10쪽'], ['trial', 'jpg', '12. 7. 사용자 인터뷰', '보고서 14쪽'], ['calls', 'webp', '12. 7. 전화 확인 · 번호 가림', '보고서 14쪽'],
            ['chat1', 'webp', '온라인 인터뷰 ① · 이름 가림', '보고서 14쪽'], ['chat2', 'webp', '온라인 인터뷰 ② · 이름 가림', '보고서 14쪽'], ['ig-profile', 'webp', '@gunsan_sp 계정 화면', '보고서 12쪽'],
            ['ig-summary', 'webp', '인사이트 요약 · 11. 7.–12. 6.', '보고서 13쪽'], ['ig-views', 'webp', '인사이트 조회수 그래프', '보고서 13쪽'], ['proposal', 'webp', '군산 시민광장 · 내 제안보기 · 12. 8.', '보고서 16쪽']];
          const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 18 } });
          EV.forEach(([n, x, c, pg]) => g.appendChild(h('div.hit', { onclick: () => G.Viewer.openImg('media/ev/' + n + '.' + x, c + ' · ' + pg) },
            img('media/ev/' + n + '.' + x, { style: 'width:100%;display:block;aspect-ratio:4/3;object-fit:cover;object-position:top;background:#fff;border-radius:6px' }),
            h('div', { text: c, style: { font: '500 17px/1.4 var(--sans)', marginTop: 8 } }), h('div.src.nolabel', pg))));
          return h('div', g, h('div.src', { text: '최종 보고서(2026. 12. 8.)에 실린 활동 증거 · 개인 연락처와 대화 상대 이름은 가림 · 클릭하면 크게', style: { marginTop: 18 } }));
        },
        '시청 원본 화면': () => {
          const caps = { C1: '첫 화면 · 번호 25176부터', C2: '㈜이성당 검색 · 2건', C3: '가족에게주는김 검색', C4: '마지막 2,518쪽' };
          const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 26 } });
          Object.keys(caps).forEach(c => g.appendChild(h('div.hit', { onclick: () => G.Viewer.openImg('media/doc/' + c + '.png', caps[c] + ' · 2026. 12. 6. · 군산시청 일자리경제과 유통화폐계 「가맹점 조회」 · 공공누리 제4유형(출처표시·비상업적 이용·변경금지)') }, h('div', { style: { background: '#fff', height: 290 } }, img('media/doc/' + c + '.png', { style: 'width:100%;height:100%;object-fit:contain;display:block' })), h('div', { text: c + ' · ' + caps[c], style: { font: '500 18px/1.8 var(--sans)' } }))));
          return h('div', g, h('div.attrib', { text: '출처: 군산시청 일자리경제과 유통화폐계 「가맹점 조회」 · 공공누리 제4유형(출처표시·비상업적 이용·변경금지) · 원본 그대로', style: { marginTop: 16, color: '#8D99A3' } }));
        },
        '결제 조합 8가지': () => {
          const st = DATA.stats; const nm = { 0: '현장 메모로 모두 꺼짐', 1: '모바일만', 2: '카드만', 3: '모바일 + 카드', 4: '지류만', 5: '모바일 + 지류', 6: '카드 + 지류', 7: '모바일 + 카드 + 지류' };
          const t = h('div', { style: { maxWidth: 1100 } });
          t.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '120px 1fr 200px 160px', font: '500 16px/2.6 var(--mono)', color: '#8D99A3' } }, h('span', '마스크'), h('span', '결제 조합'), h('span', '건수'), h('span', '비율')));
          st.payment_masks.slice().sort((a, b) => b.mask - a.mask).forEach(m => t.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '120px 1fr 200px 160px', alignItems: 'center', minHeight: 62, borderTop: '1px solid rgba(236,231,220,.18)', fontSize: 26 } }, h('span.mono', { text: m.mask, style: { color: '#8D99A3' } }), h('span', { style: { display: 'flex', gap: 10, alignItems: 'center' } }, U.chips(m.mask), h('span', { text: nm[m.mask], style: { fontSize: 20, color: '#C9CDD0' } })), h('span.big', { text: fmt(m.count), style: { fontSize: 30 } }), h('span.mono', { text: m.percent.toFixed(2) + '%', style: { fontSize: 22 } }))));
          t.appendChild(h('div.src', { text: '12. 4. 수집 스냅샷 재계산 · 모바일 ' + fmt(st.payment_counts.qr) + ' · 카드 ' + fmt(st.payment_counts.card) + ' · 지류 ' + fmt(st.payment_counts.paper) + ' (중복 포함)', style: { marginTop: 16 } }));
          return t;
        },
        '군산 인구': () => {
          const t = h('div', { style: { maxWidth: 900 } });
          t.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '160px 260px 200px 1fr', font: '500 16px/2.6 var(--mono)', color: '#8D99A3' } }, h('span', '연도(연말)'), h('span', '인구'), h('span', '전년 대비'), h('span', '근거')));
          DATA.population.forEach(r => t.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '160px 260px 200px 1fr', alignItems: 'center', minHeight: 56, borderTop: '1px solid rgba(236,231,220,.18)', fontSize: 24 } }, h('span.mono', String(r[0])), h('span.big', { text: fmt(r[1]), style: { fontSize: 28 } }), h('span.mono', { text: (r[2] > 0 ? '+' : '') + fmt(r[2]), style: { color: r[2] < 0 ? CORAL : PAPER } }), h('span.src.nolabel', r[3] === 'B14:2' ? '군산시 인구 통계' : '중간 보고서 [그림 7-1] 기반'))));
          t.appendChild(h('div.src', { text: '2025: 출생 1,073 · 전입 12,710 · 전출 13,284 · 사망은 자료마다 2,372 / 2,328 (보고서: 자연감소 약 1,300명)', style: { marginTop: 16 } }));
          return t;
        },
        '참고문헌 44': () => h('div', { style: { columns: 2, columnGap: 50, font: '400 18px/1.55 var(--sans)', color: '#D7D3CB' } }, DATA.refs.map(r => h('div', { style: { breakInside: 'avoid', marginBottom: 12 } }, h('span.mono', { text: r[0] + '-' + r[1] + '  ', style: { color: '#8D99A3', fontSize: 14 } }), r[3].replace(/\n/g, ' ')))),
        '사이트 화면': () => {
          const NEW = [['N1-new', '새 주소 첫 화면 · gunsan-46f6e.web.app'], ['N3-new-search', '새 주소 · 이성당 검색 · 1곳'], ['N2-new-m', '새 주소 · 휴대폰 화면'], ['N0-old', '이전 주소 첫 화면 · gunsan-giftcard.onrender.com']];
          const g0 = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 26 } });
          NEW.forEach(([id, c]) => g0.appendChild(h('div.hit', { onclick: () => G.Viewer.openImg('media/ui/' + id + '.webp', c + ' · 2026. 12. 7. 접속 확인') }, img('media/ui/' + id + '.webp', { style: 'width:100%;display:block;aspect-ratio:16/9;object-fit:cover;object-position:top;background:#fff' }), h('div', { text: c, style: { font: '500 15px/1.8 var(--mono)', color: id === 'N0-old' ? '#8D99A3' : '#E2A93B' } }))));
          const lab = t => h('div.lab', { text: t, style: { margin: '0 0 12px' } });
          const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 } });
          DATA.steps.forEach(s => g.appendChild(h('div.hit', { onclick: () => G.Viewer.openImg('media/ui/' + s.id + '.webp', s.id + ' · ' + s.count + ' · 2026. 12. 6. 실측') }, img('media/ui/' + s.id + '.webp', { style: 'width:100%;display:block;aspect-ratio:16/9;object-fit:cover;object-position:top' }), h('div', { text: s.id + ' · ' + s.count, style: { font: '500 15px/1.8 var(--mono)', color: '#C9CDD0' } }))));
          return h('div', lab('새 주소 공개 · 2026. 12. 7. 접속 확인 — 두 주소 모두 열림 · 자동 연결 없음 · 자료 같음'), g0, lab('녹화 단계 18개 · 2026. 12. 6. 실측'), g);
        },
      };
      const keys = Object.keys(panes); const cache = {};
      const show = k => { [...tabs.children].forEach(b => b.classList.toggle('on', b.textContent === k)); body.innerHTML = ''; body.appendChild(cache[k] || (cache[k] = panes[k]())); body.scrollTop = 0; };
      keys.forEach(k => tabs.appendChild(h('span.btn.hit', { text: k, onclick: () => show(k) })));
      el.append(tabs, body);
      show(keys[0]);
    },
  };
})();
