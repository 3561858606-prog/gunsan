/* world.js — 19,035 data points (WebGL, 2D fallback) + rain / fireworks layer (canvas 2D).
   No textures are loaded, so file:// cross-origin rules never apply. */
(function () {
  'use strict';
  const W = 1920, H = 1080;
  const S = window.DATA.stores;
  const N = S.n;
  const mask = new Uint8Array(N), dong = new Uint8Array(N);
  for (let i = 0; i < N; i++) { mask[i] = S.mask.charCodeAt(i) - 48; dong[i] = S.dong.charCodeAt(i) - 48; }
  const NOTE = S.noteIdx;

  /* ---------- colours: more ways to pay = brighter ---------- */
  const COL = {
    7: [0.96, 0.94, 0.89], 3: [0.40, 0.70, 0.79], 4: [0.90, 0.66, 0.23],
    1: [0.47, 0.52, 0.56], 2: [0.47, 0.52, 0.56], 6: [0.47, 0.52, 0.56], 5: [0.47, 0.52, 0.56], 0: [0.89, 0.34, 0.18],
  };
  const groupOf = m => (m === 7 ? 0 : m === 3 ? 1 : m === 4 ? 2 : 3);

  /* ---------- layouts (stage coordinates) ---------- */
  const rnd = (function () { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const jitter = new Float32Array(N * 2); for (let i = 0; i < N * 2; i++) jitter[i] = rnd();
  const geo = S.geo;
  let gx0 = 1e9, gx1 = -1e9, gy0 = 1e9, gy1 = -1e9;
  geo.forEach(g => { if (!g) return; gx0 = Math.min(gx0, g[0]); gx1 = Math.max(gx1, g[0]); gy0 = Math.min(gy0, g[1]); gy1 = Math.max(gy1, g[1]); });
  const MAP = { x: 250, y: 205, w: 1280, h: 0 };
  MAP.k = MAP.w / (gx1 - gx0); MAP.h = (gy1 - gy0) * MAP.k;
  MAP.y = 560 - MAP.h / 2 - 10;
  const ETC = { x: 1650, y: 820 }; // '기타' cluster (no centroid)
  function dongXY(d) {
    const g = geo[d]; if (!g) return [ETC.x, ETC.y];
    return [MAP.x + (g[0] - gx0) * MAP.k, MAP.y + (g[1] - gy0) * MAP.k];
  }
  const GOLD = Math.PI * (3 - Math.sqrt(5));
  const L = {};
  L.ledger = (function () {
    const a = new Float32Array(N * 2), cols = 190, x0 = 150, x1 = 1770, y0 = 236, sx = (x1 - x0) / (cols - 1), sy = 7.2;
    for (let i = 0; i < N; i++) { a[i * 2] = x0 + (i % cols) * sx; a[i * 2 + 1] = y0 + Math.floor(i / cols) * sy; }
    return a;
  })();
  L.line = (function () {
    const a = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { a[i * 2] = 160 + (i / (N - 1)) * 1600; a[i * 2 + 1] = 540 + (jitter[i * 2] - 0.5) * 1.5; }
    return a;
  })();
  L.map = (function () {
    const a = new Float32Array(N * 2), seen = new Uint16Array(80);
    for (let i = 0; i < N; i++) {
      const d = dong[i], k = seen[d]++; const c = dongXY(d);
      const r = 2.05 * Math.sqrt(k + 0.5), th = k * GOLD;
      a[i * 2] = c[0] + r * Math.cos(th); a[i * 2 + 1] = c[1] + r * Math.sin(th) * 0.92;
    }
    return a;
  })();
  const BARS = { x: 160, y: 440, w: 1600, h: 200, segs: [] };
  L.bars = (function () {
    const a = new Float32Array(N * 2), cnt = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) cnt[groupOf(mask[i])]++;
    let x = BARS.x; const gap = 14, usable = BARS.w - gap * 3;
    const segs = cnt.map((c, g) => { const w = (c / N) * usable; const s = { g, count: c, x, w, pct: (c / N) * 100 }; x += w + gap; return s; });
    BARS.segs = segs;
    const idx = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const g = groupOf(mask[i]), s = segs[g], k = idx[g]++;
      const sp = Math.sqrt((s.w * BARS.h) / s.count), rows = Math.max(1, Math.floor(BARS.h / sp));
      const col = Math.floor(k / rows), row = k % rows;
      a[i * 2] = s.x + sp * (col + 0.5) + (jitter[i * 2] - 0.5) * 0.8;
      a[i * 2 + 1] = BARS.y + (BARS.h / rows) * (row + 0.5) + (jitter[i * 2 + 1] - 0.5) * 0.8;
    }
    return a;
  })();
  L.scatter = (function () {
    const a = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { a[i * 2] = 60 + jitter[i * 2] * 1800; a[i * 2 + 1] = 140 + jitter[i * 2 + 1] * 800; }
    return a;
  })();

  /* ---------- state ---------- */
  const pos = new Float32Array(N * 2), from = new Float32Array(N * 2);
  let to = L.line; pos.set(L.line); from.set(L.line);
  const delay = new Float32Array(N);
  const col = new Float32Array(N * 4), size = new Float32Array(N);
  const alpha = new Float32Array(N), alphaT = new Float32Array(N);
  let layout = 'off', tStart = 0, tDur = 2.4, tSpread = 0.9, moving = false;
  let gAlpha = 0, gAlphaT = 0, filterBits = 0, ringOn = false, dim = 1;
  for (let i = 0; i < N; i++) {
    const c = COL[mask[i]] || COL[1];
    col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = 1;
    size[i] = mask[i] === 7 ? 3.4 : 3.0; alpha[i] = alphaT[i] = 0.9;
  }
  function matches(i) { return (mask[i] & filterBits) === filterBits && (filterBits === 0 || mask[i] !== 0); }
  function refreshAlpha() {
    let n = 0;
    for (let i = 0; i < N; i++) { const m = matches(i); if (m && filterBits) n++; alphaT[i] = (m ? 0.92 : 0.06) * dim; }
    if (ringOn) { alphaT[NOTE] = 1; }
    return filterBits ? n : N;
  }

  /* ---------- renderer ---------- */
  let canvas, gl = null, ctx2 = null, prog, buf = {}, loc = {}, kpx = 1, raf = 0, quality = 'high';
  const VS = 'attribute vec2 p;attribute vec4 c;attribute float s;attribute float a;uniform vec2 res;uniform float k;uniform float ga;varying vec4 vc;varying float vr;' +
    'void main(){vec2 q=p/res*2.0-1.0;gl_Position=vec4(q.x,-q.y,0.0,1.0);gl_PointSize=s*k;vc=vec4(c.rgb,c.a*a*ga);vr=s;}';
  const FS = 'precision mediump float;varying vec4 vc;varying float vr;' +
    'void main(){vec2 d=gl_PointCoord*2.0-1.0;float r=length(d);float m;' +
    'if(vr>12.0){m=smoothstep(1.0,0.9,r)*smoothstep(0.72,0.82,r);}else{m=smoothstep(1.0,0.2,r);}' +
    'float A=vc.a*m;gl_FragColor=vec4(vc.rgb*A,A);}';
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function initGL() {
    try {
      gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    } catch (e) { gl = null; }
    if (!gl) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    ['p', 'c', 's', 'a'].forEach(n => { loc[n] = gl.getAttribLocation(prog, n); buf[n] = gl.createBuffer(); gl.enableVertexAttribArray(loc[n]); });
    loc.res = gl.getUniformLocation(prog, 'res'); loc.k = gl.getUniformLocation(prog, 'k'); loc.ga = gl.getUniformLocation(prog, 'ga');
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.c); gl.bufferData(gl.ARRAY_BUFFER, col, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.s); gl.bufferData(gl.ARRAY_BUFFER, size, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.a); gl.bufferData(gl.ARRAY_BUFFER, alpha, gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; fallback2D(); });
    return true;
  }
  function fallback2D() {
    const c2 = document.createElement('canvas'); c2.id = 'gl2'; c2.style.cssText = canvas.style.cssText; c2.className = canvas.className;
    c2.style.position = 'absolute'; c2.style.left = '0'; c2.style.top = '0'; c2.style.width = '1920px'; c2.style.height = '1080px'; c2.style.pointerEvents = 'none';
    canvas.parentNode.insertBefore(c2, canvas.nextSibling); canvas.style.display = 'none'; canvas = c2; ctx2 = c2.getContext('2d'); resize();
  }
  function resize() {
    const dpr = window.devicePixelRatio || 1, sc = (window.G && G.scale) || 1;
    const cap = G.phone ? 0.55 : quality === 'high' ? 2 : 1.25;
    kpx = Math.max(0.5, Math.min(cap, dpr * sc));
    const bw = Math.round(W * kpx), bh = Math.round(H * kpx);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    if (gl) gl.viewport(0, 0, bw, bh);
  }
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let lastT = 0;
  function frame(now) {
    raf = 0; now = now / 1000; const dt = Math.min(0.05, lastT ? now - lastT : 0.016); lastT = now;
    let active = false;
    if (moving) {
      const t = (now - tStart) / tDur; let done = true;
      for (let i = 0; i < N; i++) {
        let u = (t * (1 + tSpread) - delay[i] * tSpread); u = u <= 0 ? 0 : u >= 1 ? 1 : u; if (u < 1) done = false;
        const e = ease(u); pos[i * 2] = from[i * 2] + (to[i * 2] - from[i * 2]) * e; pos[i * 2 + 1] = from[i * 2 + 1] + (to[i * 2 + 1] - from[i * 2 + 1]) * e;
      }
      if (done) moving = false; active = true;
    }
    const k = 1 - Math.pow(0.0008, dt);
    for (let i = 0; i < N; i++) { const d = alphaT[i] - alpha[i]; if (d > 0.002 || d < -0.002) { alpha[i] += d * k; active = true; } else alpha[i] = alphaT[i]; }
    const dg = gAlphaT - gAlpha; if (Math.abs(dg) > 0.003) { gAlpha += dg * Math.min(1, dt * 3.2); active = true; } else gAlpha = gAlphaT;
    // pulse the exception ring
    if (ringOn) { size[NOTE] = 30 + Math.sin(now * 2.4) * 4; active = true; } else size[NOTE] = 3;
    draw();
    if (active) schedule();
  }
  function draw() {
    resize();
    if (gl) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (gAlpha < 0.002) return;
      gl.uniform2f(loc.res, W, H); gl.uniform1f(loc.k, kpx); gl.uniform1f(loc.ga, gAlpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.a); gl.bufferSubData(gl.ARRAY_BUFFER, 0, alpha); gl.vertexAttribPointer(loc.a, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.s); gl.bufferSubData(gl.ARRAY_BUFFER, 0, size); gl.vertexAttribPointer(loc.s, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.c); gl.vertexAttribPointer(loc.c, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, N);
    } else if (ctx2) {
      ctx2.setTransform(kpx, 0, 0, kpx, 0, 0); ctx2.clearRect(0, 0, W, H);
      if (gAlpha < 0.002) return;
      ctx2.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N; i++) {
        const a = alpha[i] * gAlpha; if (a < 0.01) continue;
        ctx2.fillStyle = 'rgba(' + (col[i * 4] * 255 | 0) + ',' + (col[i * 4 + 1] * 255 | 0) + ',' + (col[i * 4 + 2] * 255 | 0) + ',' + a.toFixed(3) + ')';
        if (i === NOTE && ringOn) { ctx2.strokeStyle = ctx2.fillStyle; ctx2.lineWidth = 3; ctx2.beginPath(); ctx2.arc(pos[i * 2], pos[i * 2 + 1], size[i] / 2 - 2, 0, 6.283); ctx2.stroke(); }
        else ctx2.fillRect(pos[i * 2] - 1.2, pos[i * 2 + 1] - 1.2, 2.4, 2.4);
      }
      ctx2.globalCompositeOperation = 'source-over';
    }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ---------- public API ---------- */
  const World = {
    gl: null, N, MAP, BARS, dongXY, mask, NOTE,
    init(c) {
      canvas = c;
      if (!initGL()) fallback2D();
      World.gl = !!gl;
      resize(); schedule();
      window.addEventListener('resize', () => setTimeout(schedule, 50));
    },
    quality(q) { quality = q; resize(); schedule(); },
    /** spec: {layout:'off'|'line'|'ledger'|'map'|'bars'|'scatter', filter, ring, dim, dur} */
    set(spec, instant) {
      spec = spec || { layout: 'off' };
      const lay = spec.layout || 'off';
      if (lay === 'off') { ringOn = false; gAlphaT = 0; if (instant) gAlpha = 0; layout = 'off'; schedule(); return; }
      gAlphaT = spec.alpha != null ? spec.alpha : 1;
      filterBits = spec.filter || 0; ringOn = !!spec.ring; dim = spec.dim != null ? spec.dim : 1;
      refreshAlpha();
      if (lay !== layout || instant) {
        const target = L[lay];
        if (!instant && layout === 'off' && spec.from && L[spec.from]) {
          pos.set(L[spec.from]); from.set(L[spec.from]); to = target; tDur = spec.dur || 2.6; tSpread = spec.spread != null ? spec.spread : 0.9;
          for (let i = 0; i < N; i++) delay[i] = Math.min(1, Math.max(0, (target[i * 2] - 140) / 1660 * 0.8 + jitter[i * 2 + 1] * 0.2));
          tStart = performance.now() / 1000 + 0.15; moving = true; if (window.Sound && G.D.dir > 0) Sound.cue('shimmer', { dur: tDur });
        } else if (instant || layout === 'off') {
          from.set(target); pos.set(target); to = target; moving = false;
          if (instant) { gAlpha = gAlphaT; alpha.set(alphaT); }
        } else {
          from.set(pos); to = target; tDur = spec.dur || 2.6; tSpread = spec.spread != null ? spec.spread : 0.9;
          // stagger: sweep left→right so the flow reads as one gesture
          for (let i = 0; i < N; i++) delay[i] = Math.min(1, Math.max(0, (target[i * 2] - 140) / 1660 * 0.8 + jitter[i * 2 + 1] * 0.2));
          tStart = performance.now() / 1000; moving = true; if (window.Sound && G.D.dir > 0) Sound.cue('shimmer', { dur: tDur });
        }
        layout = lay;
      }
      schedule();
    },
    filter(bits) { filterBits = bits; const n = refreshAlpha(); schedule(); return n; },
    count(bits) { let n = 0; for (let i = 0; i < N; i++) if ((mask[i] & bits) === bits && mask[i] !== 0) n++; return n; },
    get layout() { return layout; },
  };
  window.World = World;

  /* =================== FX: rain + fireworks (canvas 2D) =================== */
  const FX = (function () {
    let c, x, k = 1, rain = 0, rainT = 0, fw = false, raf2 = 0, last = 0, nextBurst = 0;
    const drops = [], parts = [];
    for (let i = 0; i < 520; i++) drops.push({ x: Math.random() * 2100 - 90, y: Math.random() * H, l: 14 + Math.random() * 26, v: 900 + Math.random() * 700, a: 0.08 + Math.random() * 0.22 });
    const PAL = [[236, 231, 220], [228, 87, 46], [226, 169, 59], [99, 174, 194], [255, 214, 170]];
    function burst() {
      if (window.Sound && G.D.sc && G.D.sc.el && G.D.sc.el.style.visibility !== 'hidden') Sound.cue('boom', { level: 0.6 + Math.random() * 0.4 });
      const cx = 260 + Math.random() * 1400, cy = 170 + Math.random() * 300, colr = PAL[(Math.random() * PAL.length) | 0], n = 90;
      const sp = 260 + Math.random() * 180;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.08, s = sp * (0.6 + Math.random() * 0.45); parts.push({ x: cx, y: cy, px: cx, py: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, d: 0.42 + Math.random() * 0.35, c: colr }); }
    }
    function loop(now) {
      raf2 = 0; now /= 1000; const dt = Math.min(0.04, last ? now - last : 0.016); last = now;
      const sc = (window.G && G.scale) || 1; const cap = G.phone ? 0.5 : G.q === 'high' ? 1.5 : 1;
      k = Math.max(0.5, Math.min(cap, (window.devicePixelRatio || 1) * sc));
      const bw = Math.round(W * k), bh = Math.round(H * k); if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      rain += (rainT - rain) * Math.min(1, dt * 1.5);
      if (rain > 0.01 && G.q !== 'safe') {
        const n = Math.floor(drops.length * rain * (G.q === 'high' ? 1 : 0.45));
        x.lineWidth = 1.1; x.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const d = drops[i]; d.y += d.v * dt; d.x += d.v * dt * 0.12; if (d.y > H + 40) { d.y = -40 - Math.random() * 200; d.x = Math.random() * 2100 - 160; }
          x.strokeStyle = 'rgba(206,220,228,' + (d.a * Math.min(1, rain * 1.4)).toFixed(3) + ')';
          x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * 0.12, d.y - d.l); x.stroke();
        }
      }
      if (fw && G.q !== 'safe' && now > nextBurst) { burst(); nextBurst = now + 0.7 + Math.random() * 1.3; }
      if (parts.length) {
        x.globalCompositeOperation = 'lighter'; x.lineWidth = 2.2;
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.px = p.x; p.py = p.y; p.vx *= 1 - dt * 1.6; p.vy = p.vy * (1 - dt * 1.6) + 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * p.d;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          x.strokeStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + Math.max(0, p.life * p.life).toFixed(3) + ')';
          x.beginPath(); x.moveTo(p.px, p.py); x.lineTo(p.x, p.y); x.stroke();
        }
        x.globalCompositeOperation = 'source-over';
      }
      if (rain > 0.01 || rainT > 0 || fw || parts.length) raf2 = requestAnimationFrame(loop); else { x.clearRect(0, 0, W, H); last = 0; }
    }
    return {
      init(cv) { c = cv; x = c.getContext('2d'); },
      set(spec, instant) {
        rainT = spec.rain || 0; if (instant) rain = rainT; if (window.Sound) { Sound.ambience('rain', rainT, instant); Sound.ambience('market', spec.market || 0, instant); }
        fw = !!spec.fw; if (fw && !parts.length) nextBurst = 0;
        if (!raf2 && (rainT > 0 || fw || rain > 0.01)) raf2 = requestAnimationFrame(loop);
      },
    };
  })();
  window.FX = FX;
  const _init = World.init;
  World.init = function (c, fxc) { _init(c); FX.init(fxc); };
})();
