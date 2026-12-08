(function () {
  if (!navigator.maxTouchPoints && !matchMedia('(pointer: coarse)').matches) return;
  let start;
  const excluded = '.hit,.btn,button,a,.ov.on,#hudSrc,input,video,[role=button]';
  window.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest(excluded) ? e.touches[0] : null;
  }, { passive: true });
  window.addEventListener('touchcancel', () => { start = null; });
  window.addEventListener('touchend', e => {
    const a = start; start = null;
    if (!a || !G.ready || e.touches.length || document.querySelector('.ov.on')) return;
    const t = e.changedTouches[0], dx = t.clientX - a.clientX, dy = t.clientY - a.clientY;
    const swipe = Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.4);
    if (!swipe && (!G.phone || Math.hypot(dx, dy) > 12)) return;
    if (e.cancelable) e.preventDefault();
    (swipe ? dx > 0 : t.clientX < innerWidth * .25) ? G.prev() : G.next();
  }, { passive: false });
  function setup() {
    if (!G.phone) return;
    const nav = document.createElement('nav'); nav.id = 'phoneNav';
    function button(label, fn) {
      const el = document.createElement('button'); el.textContent = label;
      el.onclick = fn; nav.append(el); return el;
    }
    button('←', G.prev);
    const audio = button('소리 켜기', async () => {
      if (audio.textContent === "소리 끄기" && Sound.ready && Sound.on) Sound.toggle(false);
      else { Sound.toggle(true); await Sound.whenLoaded(); if (Sound.ready) Sound.cue('turn'); }
      sync();
    });
    function sync() { audio.textContent = Sound.on && Sound.ready ? '소리 끄기' : '소리 켜기'; }
    button('→', G.next);
    document.body.append(nav);
    for (const type of ['click','touchend','pageshow','visibilitychange']) addEventListener(type, () => setTimeout(sync, 250), true);
    sync();
  }
  if (G.ready) setup();
  else { const o = new MutationObserver(() => { if (G.ready) { o.disconnect(); setup(); } }); o.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']}); }
})();
