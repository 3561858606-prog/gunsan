(function () {
  let start;
  window.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('.hit,.btn,button,a,.ov.on,#hudSrc') ? e.touches[0] : null;
  }, { passive: true });
  window.addEventListener('touchcancel', () => { start = null; });
  window.addEventListener('touchend', e => {
    if (!start || !G.ready) return;
    const t = e.changedTouches[0], dx = t.clientX - start.clientX, dy = t.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.7)) dx < 0 ? G.next() : G.prev();
  }, { passive: true });
})();
