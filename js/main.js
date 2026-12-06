/* main.js — boot after fonts are ready (fonts are local; this only waits for decode). */
(function () {
  'use strict';
  function start() { G.boot(window.SCENES || {}); }
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  // warm the variable fonts so the first scene never swaps
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('600 40px Hahmlet', '한 줄의 간격 목록엔 있었고'),
      document.fonts.load('500 40px Pretendard', '가맹점 검색 이성당'),
      document.fonts.load('500 40px "Plex Mono"', '0123456789'),
    ]).catch(() => {}).then(() => ready).then(start, start);
  } else ready.then(start, start);
})();
