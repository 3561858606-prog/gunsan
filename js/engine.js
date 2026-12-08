/* engine.js — stage, director, the persistent line, input, presenter link, overlays.
   Classic script (no modules) so the show runs from file:// with no server. */
(function () {
  'use strict';
  const W = 1920, H = 1080;
  const G = (window.G = { W, H, q: 'high' });
  const $ = (s, r) => (r || document).querySelector(s);

  /* ---------------- DOM helpers ---------------- */
  const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'order', 'scale']);
  function setStyle(el, st) {
    if (typeof st === 'string') { el.style.cssText += ';' + st; return; }
    for (const k in st) { const v = st[k]; el.style[k] = typeof v === 'number' && !UNITLESS.has(k) ? v + 'px' : v; }
  }
  function add(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  function mk(ns, sel, attrs, kids) {
    const m = sel.match(/^([a-zA-Z0-9]+)?((?:[.#][\w-]+)*)$/);
    const el = ns ? document.createElementNS(ns, m[1] || 'g') : document.createElement(m[1] || 'div');
    (m[2].match(/[.#][\w-]+/g) || []).forEach(t => (t[0] === '.' ? el.classList.add(t.slice(1)) : (el.id = t.slice(1))));
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const k in attrs || {}) {
      const v = attrs[k]; if (v == null) continue;
      if (k === 'style') setStyle(el, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    return add(el, kids);
  }
  const h = (sel, attrs, ...kids) => mk(null, sel, attrs, kids);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (sel, attrs, ...kids) => mk(SVGNS, sel, attrs, kids);
  /** absolutely positioned element */
  const at = (sel, x, y, w, attrs, ...kids) => {
    const el = h(sel, attrs, ...kids); el.classList.add('abs');
    setStyle(el, { left: x, top: y }); if (w != null) setStyle(el, { width: w }); return el;
  };
  /** split text into word-masks. "*word*" = coral emphasis, "_word_" = ginkgo, "\n" = line break */
  function words(text) {
    // emphasis may span several words ("*쓸 수 있는 것*") or sit inside one ("*근거*가");
    // "_" only opens at a word start, so handles like gunsan_sp stay literal.
    let em = false, gk = false;
    return String(text).split('\n').map(line => line.split(' ').filter(Boolean).map(w => {
      let out = '', buf = '', cur = '';
      const cls = () => (em ? 'em' : gk ? 'gk' : '');
      const flush = () => { if (buf) out += cur ? '<span class="' + cur + '">' + buf + '</span>' : buf; buf = ''; };
      cur = cls();
      for (let i = 0; i < w.length; i++) {
        const c = w[i];
        if (c === '*') { flush(); em = !em; cur = cls(); continue; }
        if (c === '_' && (gk || i === 0)) { flush(); gk = !gk; cur = cls(); continue; }
        buf += c;
      }
      flush();
      return '<span class="w"><span class="wi">' + out + '</span></span>';
    }).join(' ')).join('<br>');
  }
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const img = (src, attrs) => h('img', Object.assign({ src, alt: '', draggable: 'false', decoding: 'async' }, attrs || {}));

  /* ---------------- sound (js/sound.js; optional) ---------------- */
  const snd = (n, o) => { if (window.Sound) Sound.cue(n, o); };
  const sndTl = (n, o) => { if (window.Sound) Sound.tl(n, o); };
  const sfxFn = (n, o) => { const f = () => sndTl(n, o); f.__sfx = n; return f; };
  G.Sound_at = sfxFn; // timeline-safe cue (sounds only while playing forward); marked so autoFoley leaves room for it
  G.sfxFn = sfxFn;

  /* ---------------- timeline reveal helpers ---------------- */
  const R = {
    words(tl, el, pos, o) {
      const ws = (el.querySelectorAll ? el : el[0]).querySelectorAll('.wi');
      tl.fromTo(ws, { yPercent: 112 }, Object.assign({ yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.05 }, o || {}), pos);
      return tl;
    },
    in(tl, els, pos, o) {
      tl.fromTo(els, { autoAlpha: 0, y: (o && o.y != null) ? o.y : 26 }, Object.assign({ autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, o || {}, { y: 0 }), pos);
      return tl;
    },
    fadeIn(tl, els, pos, o) { tl.fromTo(els, { autoAlpha: 0 }, Object.assign({ autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, o || {}), pos); return tl; },
    out(tl, els, pos, o) { tl.to(els, Object.assign({ autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, o || {}), pos); return tl; },
    // a number counting up: one rolling sound that slows with the number, and one click when it settles
    count(tl, el, from, to, pos, dur, f) {
      const o = { v: from }; f = f || fmt; el.textContent = f(from); dur = dur || 1.4;
      tl.fromTo(o, { v: from }, { v: to, duration: dur, ease: 'expo.out', onUpdate: () => { el.textContent = f(o.v); } }, pos);
      const settle = +(dur * 0.62).toFixed(2); // expo.out is within 1.5 % of its value here: the digits stop moving
      tl.call(sfxFn('roll', { dur: settle }), null, '<'); tl.call(sfxFn('count'), null, '<+=' + settle);
      return tl;
    },
    /** step through discrete strings (IME typing, ticking labels) — seek-safe */
    seq(tl, el, list, pos, dur, ease) {
      const o = { i: 0 }; el.textContent = list[0];
      let at = 0; const N = list.length - 1;
      if (!ease && N > 2) { // a typist's rhythm: uneven gaps between keys (fixed per string, so seeking is safe), not a metronome
        const R8 = [1.3, 0.6, 0.85, 1.5, 0.7, 1.0, 0.55, 1.2, 0.9, 1.4, 0.65, 1.1], w = Array.from({ length: N }, (_, j) => R8[(j + N) % R8.length]), cum = [0]; // no three gaps alike
        w.forEach(x => cum.push(cum[cum.length - 1] + x));
        ease = u => { const t = u * cum[N]; let j = 0; while (j < N - 1 && cum[j + 1] <= t) j++; return (j + Math.min(1, (t - cum[j]) / w[j])) / N; };
      }
      tl.fromTo(o, { i: 0 }, { i: list.length - 1, duration: dur, ease: ease || 'none', onUpdate: () => { const j = Math.min(N, Math.floor(o.i + 1e-4)); if (j !== at) { if (j > at) sndTl('key'); at = j; } el.textContent = list[j]; } }, pos);
      return tl;
    },
    draw(tl, path, pos, o) {
      const L = path.getTotalLength ? path.getTotalLength() : 1000;
      tl.fromTo(path, { strokeDasharray: L + ' ' + (L + 6), strokeDashoffset: L }, Object.assign({ strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, o || {}), pos); // gap > L: no stray round-cap dot at the path end before drawing
      return tl;
    },
  };

  /* ---------------- the line (한 줄) ---------------- */
  const N = 240;
  function resample(pts, n) {
    n = n || N;
    if (pts.length === 1) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = d[d.length - 1] || 1, out = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const t = (k / (n - 1)) * total;
      while (j < d.length - 2 && d[j + 1] < t) j++;
      const seg = d[j + 1] - d[j] || 1, u = Math.min(1, Math.max(0, (t - d[j]) / seg));
      out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]);
    }
    return out;
  }
  function catmull(pts, seg) {
    seg = seg || 16; const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(a => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  const Shape = {
    h: (x0, x1, y) => [[x0, y], [x1, y]],
    v: (x, y0, y1) => [[x, y0], [x, y1]],
    poly: pts => pts,
    smooth: pts => catmull(pts, 18),
    circle(cx, cy, r, a0, sweep) {
      a0 = a0 == null ? -90 : a0; sweep = sweep == null ? 360 : sweep; const out = [];
      for (let i = 0; i <= 120; i++) { const a = (a0 + (sweep * i) / 120) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      return out;
    },
    rrect(x, y, w, hh, r) {
      const o = []; const c = (cx, cy, a0) => { for (let i = 0; i <= 10; i++) { const a = (a0 + 9 * i) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
      c(x + w - r, y + r, -90); c(x + w - r, y + hh - r, 0); c(x + r, y + hh - r, 90); c(x + r, y + r, 180); o.push([x + w - r, y]);
      return o;
    },
    point: (x, y) => [[x, y], [x + 0.01, y]],
  };
  const Line = (function () {
    let el, svg, cur = resample(Shape.point(960, 540)), tw = null, opac = 0;
    const st = { stroke: '#ECE7DC', w: 2, o: 0 };
    function render() {
      let s = ''; for (const p of cur) s += p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ';
      el.setAttribute('points', s);
    }
    function init(svgEl) {
      svg = svgEl;
      el = sv('polyline', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      svg.appendChild(el); el.style.stroke = st.stroke; el.style.strokeWidth = st.w; el.style.opacity = 0; render();
    }
    /** spec: {pts, c, w, o, dur, draw, ease} or 'hide' */
    function to(spec, instant) {
      if (!el) return;
      if (tw) tw.progress(1); // completion clears tw
      gsap.killTweensOf(el);
      if (!spec || spec === 'hide') {
        if (instant) { el.style.opacity = 0; opac = 0; } else gsap.to(el, { opacity: 0, duration: 0.6, onComplete: () => { opac = 0; } });
        return;
      }
      const target = resample(spec.pts);
      const dur = spec.dur != null ? spec.dur : 1.3;
      const o = spec.o != null ? spec.o : 0.9;
      const look = { stroke: spec.c || st.stroke, strokeWidth: spec.w || 2 };
      if (instant) {
        cur = target; render(); el.style.strokeDasharray = 'none'; Object.assign(el.style, { stroke: look.stroke, strokeWidth: look.strokeWidth, opacity: o }); opac = o; return;
      }
      if (spec.draw || opac < 0.05) {
        if (D.dir > 0 && !spec.quiet) snd('pen', { dur });
        cur = target; render();
        let L = 0; for (let i = 1; i < cur.length; i++) L += Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1]);
        L = Math.max(L, 1);
        Object.assign(el.style, { stroke: look.stroke, strokeWidth: look.strokeWidth });
        gsap.fromTo(el, { strokeDasharray: L + ' ' + L, strokeDashoffset: L, opacity: o }, {
          strokeDashoffset: 0, duration: spec.dur || 1.6, ease: spec.ease || 'power2.inOut',
          onComplete: () => { el.style.strokeDasharray = 'none'; },
        });
        opac = o; return;
      }
      el.style.strokeDasharray = 'none';
      const from = cur.map(p => p.slice()); const k = { t: 0 };
      tw = gsap.to(k, {
        t: 1, duration: dur, ease: spec.ease || 'power3.inOut',
        onUpdate: () => { const e = k.t; for (let i = 0; i < N; i++) { cur[i][0] = from[i][0] + (target[i][0] - from[i][0]) * e; cur[i][1] = from[i][1] + (target[i][1] - from[i][1]) * e; } render(); },
        onComplete: () => { tw = null; },
      });
      gsap.to(el, { stroke: look.stroke, strokeWidth: look.strokeWidth, opacity: o, duration: Math.min(dur, 0.9) });
      opac = o;
    }
    function finish() {
      if (tw) tw.progress(1);
      gsap.getTweensOf(el).forEach(t => t.progress(1));
    }
    return { init, to, finish, Shape, get points() { return cur; } };
  })();

  /* ---------------- themes ---------------- */
  const THEMES = {
    night: { bg: '#0A1117', tone: 'dark', glow: 0 },
    harbor: { bg: '#0E1C26', tone: 'dark', glow: 0 },
    paper: { bg: '#EEEAE2', tone: 'light', glow: 0 },
    rain: { bg: '#1B262D', tone: 'dark', glow: 0 },
    field: { bg: '#E8E1D3', tone: 'light', glow: 0 },
    dusk: { bg: '#0C0E15', tone: 'dark', glow: 0 },
    day: { bg: '#F4F1EA', tone: 'light', glow: 0 },
    dawn: { bg: '#18202A', tone: 'dark', glow: 1 },
  };
  G.THEMES = THEMES;
  function theme(name, instant) {
    const t = THEMES[name] || THEMES.night; const d = instant ? 0 : 1.4;
    $('#app').dataset.tone = t.tone;
    gsap.to('#backdrop', { backgroundColor: t.bg, duration: d, ease: 'power2.inOut', overwrite: true });
    gsap.to('#glow', { opacity: t.glow, duration: d * 1.4, overwrite: true });
    G.curTheme = name;
  }
  const LB = 138; // 2.39:1 inside 1920×1080
  function letterbox(on, instant) {
    gsap.to('.lb', { height: on ? LB : 0, duration: instant ? 0 : 1.2, ease: 'power3.inOut', overwrite: true });
  }

  /* ---------------- stage fit ---------------- */
  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    G.scale = s;
    $('#backdrop').style.clipPath = 'inset(' + (innerHeight - H * s) / 2 + 'px ' + (innerWidth - W * s) / 2 + 'px)';
    $('#stage').style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - H * s) / 2 + 'px) scale(' + s + ')';
  }

  /* ---------------- toast ---------------- */
  let toastT = 0;
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 1800);
  }

  /* ---------------- director ---------------- */
  const D = {
    list: [], i: 0, beat: 0, tw: null, busy: null,
    get sc() { return this.list[this.i]; },
  };
  G.D = D;
  function resolve(arr, k) {
    if (!Array.isArray(arr)) return arr;
    for (let j = Math.min(k, arr.length - 1); j >= 0; j--) if (arr[j] !== undefined) return arr[j];
    return undefined;
  }
  function build(sc) {
    if (sc.el) return;
    sc.el = h('section.scene.th-' + (THEMES[resolve(sc.theme, 0)] || THEMES.night).tone, { 'data-id': sc.id });
    $('#scenes').appendChild(sc.el);
    const tl = gsap.timeline({ paused: true });
    // a 20 ms spacer after each label keeps the next beat's zero-length sets from firing on this beat
    let n = 0; tl.mark = () => { tl.addLabel('b' + n++); tl.to({}, { duration: 0.02 }); return tl; };
    try { sc.build && sc.build.call(sc, sc.el, tl, G.ctx); }
    catch (err) { console.error('[scene build]', sc.id, err); }
    while (n < sc.beats.length) tl.mark();
    if (n > sc.beats.length) console.warn('[scene]', sc.id, 'has', n, 'labels but', sc.beats.length, 'beats');
    sc.tl = tl;
    try { autoFoley(sc); } catch (err) { console.error('[foley]', sc.id, err); }
  }
  /* ---------------- auto foley ----------------
     Every motion in a scene timeline gets a matching recorded sound, chosen from what moves and how (see js/sound.js):
     headline words → pencil writing · cards and notes rising in → a sheet slid onto the table · a photo developing →
     a print slid across wood · phone / monitor / screenshot → set down · map → unfolded · highlight or wipe → highlighter ·
     bars → marker stroke · chart lines → pencil line · card turning → card flip · many small marks → pencil dots.
     Sounds go in as timeline calls, so they only play while a beat plays forward (never on seeks, back-steps,
     jumps or fast-forward). Hand-placed cues (stamp, check steps, chat, proposal…) win: nothing is added within 0.3 s
     of one, and two motion sounds never start within 0.35 s of each other (the more telling one is kept).
     Fit: each cue carries where its motion visibly settles (o.land, from the tween's ease: 90 % of the way), and
     sound.js lands the recording's loudest moment there. A group of cards dealt one after another is one paper
     gesture (spread) instead of a sound per card.
     Rhythm, per beat: the first motion is the accent, the next ones step down (×0.82 each, not below half);
     the same kind again within 0.9 s is dropped, and an evenly spaced run of three keeps only its ends.
     A beat whose first 0.7 s has no sound at all gets the quiet pencil tick on → (sc.quiet). */
  const FOLEY_PRI = { photo: 9, device: 8, map: 8, flip: 8, write: 7, mark: 6, chart: 6, bar: 5, dots: 4, spread: 4, place: 3 };
  // where a tween visibly lands, as a fraction of its duration: the first point its ease passes 90 %
  function landFrac(tw) {
    const e = tw.vars.ease, f = typeof e === 'function' ? e : gsap.parseEase(e || 'power1.out');
    if (typeof f !== 'function') return 0.5;
    for (let i = 1; i <= 50; i++) { const u = i / 50; if (f(u) >= 0.9) return u; }
    return 1;
  }
  function foleyKind(tw) {
    const tg = tw.targets(), el = tg[0], v = tw.vars, from = v.startAt || {};
    if (!el || !el.nodeType || tw.duration() < 0.2) return null;
    const has = k => v[k] !== undefined, cls = c => !!(el.classList && el.classList.contains(c));
    if (v.autoAlpha === 0 && has('y') && tw.duration() >= 0.6) return 'place';           // a card sliding away into another (S15 merge)
    if (v.autoAlpha === 0 || (has('opacity') && v.opacity < 0.6)) return null;        // other exits and dims are silent
    if (has('repeat') || has('yoyo')) return null;                                     // shakes, blinks
    if (has('strokeDashoffset')) return 'chart';
    if (has('backgroundSize') || has('clipPath')) return 'mark';
    if (has('rotationY')) return 'flip';
    if (has('yPercent') && cls('wi')) return 'write';
    if (has('filter') && (cls('photo') || (el.closest && el.closest('.photo')))) return 'photo';
    if (has('width') || has('scaleX')) return 'bar';
    if (el.matches && el.matches('svg.kmap')) return (has('autoAlpha') || has('attr')) ? 'map' : null;
    if (tg.length >= 6 && has('scale') && from.scale === 0) return 'dots';                 // grids of marks popping in (S9)
    const entering = (has('autoAlpha') && (from.autoAlpha === 0 || from.opacity === 0)) || (has('opacity') && from.opacity === 0);
    if (!entering) return null;
    if (el.matches && el.matches('.phone, .monitor, .shot')) return 'device';
    if (tg.length >= 6 && /^(circle|rect|span|div)$/i.test(el.tagName) && (has('scale') || !has('y'))) return 'dots'; // grids of marks, chart points
    if (has('y') || has('scale')) return 'place';
    return null;
  }
  function autoFoley(sc) {
    const tl = sc.tl, labs = Object.keys(tl.labels).map(k => tl.labels[k]).sort((a, b) => a - b);
    const abs = t => { let a = t.startTime(), q = t.parent; while (q && q !== tl) { a += q.startTime(); q = q.parent; } return a; };
    const fixed = [], cand = [];
    tl.getChildren(true, true, false).forEach(tw => {
      const a = abs(tw), fn = tw.vars.onComplete;
      if (fn && fn.__sfx) { fixed.push(a); return; }
      const kind = foleyKind(tw); if (!kind) return;
      const n = tw.targets().length, st = typeof tw.vars.stagger === 'number' ? tw.vars.stagger : (tw.vars.stagger && tw.vars.stagger.each) || 0;
      const one = typeof tw.vars.duration === 'number' ? tw.vars.duration : tw.duration(), land = +(landFrac(tw) * one).toFixed(3);
      if (kind === 'write') cand.push({ a, kind, o: { dur: +(one + st * (n - 1)).toFixed(2) } });
      else if (kind === 'place' && n > 1 && st >= 0.12) cand.push({ a, kind: 'spread', o: { span: +(st * (n - 1) + land).toFixed(2), land } });
      else cand.push({ a, kind, o: { dur: +(kind === 'dots' ? tw.totalDuration() : one).toFixed(2), n, land } });
    });
    cand.sort((x, y) => x.a - y.a || FOLEY_PRI[y.kind] - FOLEY_PRI[x.kind]);
    const keep = [];
    cand.forEach(c => {
      if (fixed.some(f => Math.abs(f - c.a) < 0.3)) return;
      const near = keep.find(k => Math.abs(k.a - c.a) < 0.35);
      if (near) { if (FOLEY_PRI[c.kind] > FOLEY_PRI[near.kind]) keep.splice(keep.indexOf(near), 1, c); return; }
      keep.push(c);
    });
    // phrase each beat: accent, step down, no quick repeats of one kind, no even rattles
    const beatOf = t => labs.filter(x => x <= t + 1e-6).length, byBeat = {};
    keep.sort((x, y) => x.a - y.a).forEach(c => (byBeat[beatOf(c.a)] = byBeat[beatOf(c.a)] || []).push(c));
    const final = [];
    Object.keys(byBeat).forEach(b => {
      // cards brought in one by one in quick succession (3+, under 0.45 s apart) are one gesture too
      const src = [];
      byBeat[b].forEach(c => {
        const run = src[src.length - 1];
        if (c.kind === 'place' && run && run.run && c.a - run.run[run.run.length - 1].a < 0.45) { run.run.push(c); return; }
        src.push(c.kind === 'place' ? { run: [c] } : c);
      });
      const items = src.map(x => !x.run ? x : x.run.length < 3 ? x.run : [{ a: x.run[0].a, kind: 'spread', o: { span: +(x.run[x.run.length - 1].a - x.run[0].a + (x.run[0].o.land || 0.2)).toFixed(2), land: x.run[0].o.land || 0.2 } }]).flat();
      let list = [];
      items.forEach(c => { const p = list[list.length - 1]; if (p && p.kind === c.kind && c.a - p.a < 0.9) return; list.push(c); });
      for (let again = true; again;) {
        again = false;
        for (let i = 0; i + 2 < list.length; i++) {
          const d1 = list[i + 1].a - list[i].a, d2 = list[i + 2].a - list[i + 1].a;
          if (Math.max(d1, d2) < 0.8 && Math.abs(d1 - d2) < 0.18 * Math.max(d1, d2)) { list.splice(i + 1, 1); again = true; break; }
        }
      }
      list.forEach((c, i) => { c.o.level = (c.o.level || 1) * (i === 0 ? 1 : Math.max(0.5, Math.pow(0.82, i))); });
      if (list.length >= 3) { const z = list[list.length - 1]; z.o.level = Math.max(z.o.level, 0.72); } // the last one settles the beat
      final.push(...list);
    });
    // beats with nothing audible in their first 0.7 s get the pencil tick when → is pressed
    const heard = fixed.concat(final.map(c => c.a));
    sc.quiet = Array.from({ length: sc.beats.length }, (_, k) => { const s0 = k ? tl.labels['b' + (k - 1)] : 0; return k === 0 || s0 == null || !heard.some(t => t >= s0 - 0.02 && t < s0 + 0.7); });
    final.forEach(c => {
      // a beat's first motions start right on its label; keep the call just past the label so it belongs to this beat
      const lab = labs.filter(x => x <= c.a + 1e-6).pop(), at = lab != null && c.a - lab < 0.025 ? lab + 0.025 : c.a;
      tl.call(sfxFn(c.kind, c.o), null, at);
    });
    sc.foley = final.map(c => [Math.round(c.a * 100) / 100, c.kind, c.o.land != null ? c.o.land : null, +(c.o.level || 1).toFixed(2)]);
  }
  function labelTime(sc, k) { return sc.tl.labels['b' + k] != null ? sc.tl.labels['b' + k] : sc.tl.duration(); }
  function applyLW(sc, k, instant) {
    const ln = resolve(sc.line, k); if (ln !== undefined && (ln !== D.lastLine || instant)) { Line.to(typeof ln === 'function' ? ln() : ln, instant); D.lastLine = ln; }
    if (window.World) {
      const wd = resolve(sc.world, k); World.set(wd || { layout: 'off' }, instant);
      const fx = resolve(sc.fx, k); FX.set(fx || {}, instant);
    }
  }
  function applyBeat(sc, k, instant, dir, defer) {
    D.dir = instant ? 0 : dir;
    const th = resolve(sc.theme, k); if (th && th !== G.curTheme) theme(th, instant);
    const lb = !!resolve(sc.lb, k); if (lb !== G.curLB) { letterbox(lb, instant); G.curLB = lb; }
    if (defer) defer.call(() => { const d = D.dir; D.dir = dir; applyLW(sc, k, false); D.dir = d; }, null, CARD_HOLD - 0.15);
    else applyLW(sc, k, instant);
    try { sc.on && sc.on.call(sc, k, instant, dir); } catch (e) { console.error('[scene on]', sc.id, e); }
    hud(sc, k);
    if (G.ready) { $('#resume').classList.remove('on'); save(); }
    Presenter.send();
  }
  function playTo(sc, k) {
    if (D.tw) { D.tw.kill(); D.tw = null; } D.live = false;
    const from = sc.tl.time(), to = labelTime(sc, k);
    if (to > from + 0.001) {
      D.tw = sc.tl.tweenFromTo(from, to, { ease: 'none', onStart: () => { D.live = true; }, onComplete: () => { D.tw = null; D.live = false; } });
    } else sc.tl.seek(to, false);
  }
  function finishMotion() {
    let did = false; D.ffwd = true;
    if (D.busy && D.busy.progress() < 1) { D.busy.progress(1); D.busy = null; did = true; }
    if (D.tw && D.tw.progress() < 1) { D.tw.progress(1); D.tw = null; did = true; }
    if (did) {
      Line.finish();
      gsap.getTweensOf([D.sc.el, $('#backdrop'), $('#glow'), ...document.querySelectorAll('.lb')]).forEach(t => t.progress(1));
      if (window.World) World.set(resolve(D.sc.world, D.beat) || { layout: 'off' }, true);
    }
    D.ffwd = false; D.live = false;
    return did;
  }
  /* ---------------- transitions ----------------
     One family only — a focus pull: the outgoing scene settles back and softens (scale .985, blur 6),
     the incoming one arrives from slightly near and sharpens (scale 1.012, blur 8 → 0, power3.out).
     Blur only on q-high; no scale on q-safe or with prefers-reduced-motion (then: a plain crossfade).
     Act boundaries (Ⅰ–Ⅳ, walking forward) get a card: the numeral, the act name and the 한 줄 drawn
     between them; the same line then travels into the new scene. */
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  G.rm = RM;
  const CARD_HOLD = 2.05;
  const ACTS = { 'Ⅰ': ['왜 수도권인가', '문헌으로 본 수도권 집중'], 'Ⅱ': ['군산', '산업 충격 이후의 도시'], 'Ⅲ': ['직접행동', '2026. 11. 14. — 12. 8.'], 'Ⅳ': ['성찰', '어디까지 말할 수 있나'] };
  function actOf(sc) { const m = /^([ⅠⅡⅢⅣ])/.exec((sc && sc.act) || ''); return m ? m[1] : null; }
  function actCard(num) {
    const el = $('#actcard'), a = ACTS[num];
    el.replaceChildren(h('div.num', num), h('div.name', a[0]), h('div.sub', a[1]));
    const y = RM ? 0 : 16, tl = gsap.timeline();
    tl.set(el, { autoAlpha: 1 });
    tl.fromTo(el.children, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.14 }, 0.45);
    tl.call(() => Line.to({ pts: Shape.h(900, 1020, 566), draw: true, quiet: true, dur: 0.7, ease: 'power3.out', o: 0.9, c: $('#app').dataset.tone === 'light' ? '#15181B' : '#ECE7DC' }), null, 0.62);
    tl.to(el.children, { autoAlpha: 0, y: RM ? 0 : -8, duration: 0.45, ease: 'power2.in', stagger: 0.04 }, CARD_HOLD - 0.55);
    tl.set(el, { autoAlpha: 0 });
    return tl;
  }
  function go(i, beat, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(D.list.length - 1, i));
    const prev = D.sc, sc = D.list[i];
    build(sc);
    const k = beat === 'last' ? sc.beats.length - 1 : Math.max(0, Math.min(sc.beats.length - 1, beat || 0));
    if (D.tw) { D.tw.kill(); D.tw = null; } D.live = false;
    if (D.busy) { D.busy.progress(1); D.busy = null; }
    const change = prev && prev !== sc;
    const num = change && opts.seq && !opts.instant && !opts.back ? actOf(sc) : null;
    const card = num && num !== actOf(prev) ? num : null;
    const blur = G.q === 'high' && !RM, depth = G.q !== 'safe' && !RM;
    const xf = sc.xfade != null ? sc.xfade : 0.75;
    if (change && !opts.instant) {
      if (card) snd('act', { n: 'ⅠⅡⅢⅣ'.indexOf(card) });
      else snd('turn', { back: !!opts.back, dark: (THEMES[resolve(sc.theme, k)] || THEMES.night).tone === 'dark' }); // a page turn, flap on the crossfade
    }
    const bt = change && !opts.instant ? gsap.timeline() : null;
    if (change) {
      try { prev.leave && prev.leave.call(prev); } catch (e) { console.error(e); }
      const pel = prev.el, ptl = prev.tl;
      gsap.killTweensOf(pel);
      if (opts.instant) { gsap.set(pel, { autoAlpha: 0, clearProps: 'transform,filter' }); ptl.pause(); }
      else bt.fromTo(pel, { scale: 1, filter: 'blur(0px)' }, { autoAlpha: 0, scale: depth ? 0.985 : 1, filter: blur ? 'blur(6px)' : 'blur(0px)', duration: opts.back ? xf * 0.75 : xf, ease: 'power2.in',
        onComplete: () => { ptl.pause(); gsap.set(pel, { clearProps: 'transform,filter' }); } }, 0);
      if (card) bt.add(actCard(card), 0);
    }
    if (bt) D.busy = bt;
    D.i = i; D.beat = k;
    const instant = !!opts.instant || opts.back || k > 0;
    if (instant) sc.tl.seek(labelTime(sc, k), false);
    else sc.tl.seek(0, true);
    gsap.killTweensOf(sc.el);
    const delay = card ? CARD_HOLD - 0.25 : (sc.xdelay != null ? sc.xdelay : 0.25);
    if (opts.instant) gsap.set(sc.el, { autoAlpha: 1, clearProps: 'transform,filter' });
    else if (!change) gsap.fromTo(sc.el, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 });
    else gsap.fromTo(sc.el, { autoAlpha: 0, scale: depth ? (opts.back ? 0.99 : 1.012) : 1, filter: blur ? 'blur(8px)' : 'blur(0px)' },
      { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.0, delay, ease: 'power3.out', clearProps: 'transform,filter' });
    if (!instant) {
      sc.tl.seek(0, true);
      const t0 = labelTime(sc, 0);
      if (t0 > 0) D.tw = sc.tl.tweenFromTo(0, t0, { delay, ease: 'none', onStart: () => { D.live = true; }, onComplete: () => { D.tw = null; D.live = false; } });
    }
    applyBeat(sc, k, !!opts.instant, opts.back ? -1 : 1, card ? bt : null);
  }
  function next() {
    if (Overlay.anyOpen()) return;
    if (finishMotion()) return;
    const sc = D.sc;
    if (D.beat < sc.beats.length - 1) { D.beat++; if (!sc.quiet || sc.quiet[D.beat]) snd('tick'); playTo(sc, D.beat); applyBeat(sc, D.beat, false, 1); }
    else if (D.i < D.list.length - 1 && !sc.terminal) go(D.i + 1, 0, { seq: true });
  }
  function prev() {
    if (Overlay.anyOpen()) return;
    finishMotion();
    const sc = D.sc;
    if (D.beat > 0) { D.beat--; if (D.tw) { D.tw.kill(); D.tw = null; } D.live = false; snd('tick', { pitch: 0.78, level: 0.5 }); sc.tl.seek(labelTime(sc, D.beat), false); applyBeat(sc, D.beat, false, -1); }
    else if (D.i > 0) go(D.i - 1, 'last', { back: true });
  }
  G.go = go; G.next = next; G.prev = prev;
  G.goId = (id, beat) => { const i = D.list.findIndex(s => s.id === id); if (i >= 0) go(i, beat || 0); };

  /* ---------------- HUD ---------------- */
  const RAIL = ['선정', '탐색', '진단', '행동', '성찰'];
  let totalBeats = 0, beatIndex = [];
  function hud(sc, k) {
    const on = !sc.nohud;
    $('#hud').classList.toggle('on', on);
    $('#hudAct').textContent = sc.act ? sc.act + '  ·  ' + sc.id : '';
    const b = sc.beats[k] || {};
    $('#hudSrc').textContent = b.src ? '출처 · ' + b.src : '';
    $('#hudSrc').dataset.page = (b.src && (b.src.match(/보고서\s*(\d+)/) || [])[1]) || '';
    $('#hudRail').innerHTML = RAIL.map((r, j) => '<span class="' + (sc.gcp === j + 1 ? 'on' : '') + '">' + '①②③④⑤'[j] + ' ' + r + '</span>').join('');
    const idx = (beatIndex[D.i] || 0) + k;
    $('#hudBar').style.width = (totalBeats > 1 ? (idx / (totalBeats - 1)) * 100 : 0) + '%';
  }

  /* ---------------- persistence ---------------- */
  const KEY = 'gcp-gunsan-live:pos';
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ id: D.sc.id, beat: D.beat, t: Date.now() })); } catch (e) { /* storage may be off */ } }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  /* ---------------- presenter link ---------------- */
  // One shared frame queue for canvas and video. The presenter can clock it
  // when the browser suspends animation frames in a covered audience window.
  const frames = new Map();
  let serial = 0, pending = false, lastNative = 0;
  function flushFrames(now) {
    for (const [id, fn] of Array.from(frames)) {
      if (frames.delete(id)) fn(now);
    }
  }
  function nativeFrame(now) {
    pending = false;
    lastNative = performance.now();
    flushFrames(now);
  }
  G.frame = fn => {
    frames.set(++serial, fn);
    if (!pending) {
      pending = true;
      requestAnimationFrame(nativeFrame);
    }
    return serial;
  };
  G.cancelFrame = id => frames.delete(id);
  function presenterFrame() {
    const now = performance.now();
    if (!pending) {
      lastNative = now;
      pending = true;
      requestAnimationFrame(nativeFrame);
    } else if (now - lastNative > 100) {
      gsap.ticker.tick();
      flushFrames(now);
    }
  }
  const Presenter = {
    win: null, start: 0,
    open() {
      const w = window.open('presenter.html?v=20261209v8', 'gcp-presenter', 'width=1400,height=860');
      if (!w) { toast('팝업이 차단되었습니다 · 브라우저에서 팝업을 허용해 주세요', 3000); return; }
      this.win = w; setTimeout(() => this.send(), 600);
    },
    send() {
      if (!this.win || this.win.closed) return;
      try { this.win.postMessage({ type: 'state', id: D.sc.id, i: D.i, beat: D.beat, theme: G.curTheme, snd: !!(window.Sound && Sound.on), t: Date.now() }, location.protocol === 'file:' ? '*' : location.origin); } catch (e) { /* closed */ }
    },
  };
  window.addEventListener('message', e => {
    if (!Presenter.win || e.source !== Presenter.win || (location.protocol !== 'file:' && e.origin !== location.origin)) return;
    const m = e.data || {};
    if (m.type === 'frame') { presenterFrame(); return; }
    if (m.type === 'hello') { Presenter.win = e.source; Presenter.send(); }
    else if (m.type === 'cmd') {
      if (window.Sound && Sound.on && !Sound.ready) Sound.unlock();
      if (m.cmd === 'next') next(); else if (m.cmd === 'prev') prev();
      else if (m.cmd === 'go') go(m.i, m.beat || 0, { instant: true });
      else if (m.cmd === 'black') Overlay.toggle('black');
      else if (m.cmd === 'sound' && window.Sound) { toast(Sound.toggle() ? '소리 켬 · M' : '소리 끔 · M'); Presenter.send(); }
    }
  });
  G.Presenter = Presenter;

  /* ---------------- overlays ---------------- */
  const Overlay = {
    anyOpen() { return !!document.querySelector('.ov.on:not(#black)'); },
    toggle(id, on) {
      const el = $('#' + id); const v = on == null ? !el.classList.contains('on') : on;
      if (v !== el.classList.contains('on')) snd(id === 'black' ? 'dim' : 'tap', { down: v });
      el.classList.toggle('on', v);
      if (id === 'overview' && v) buildOverview();
      return v;
    },
    closeAll() { document.querySelectorAll('.ov.on').forEach(e => e.classList.remove('on')); },
  };
  G.Overlay = Overlay;
  function buildOverview() {
    const ov = $('#overview'); ov.innerHTML = '';
    ov.appendChild(h('h2', '장면 목록 · 클릭하면 이동 · ESC 닫기'));
    const grid = h('div.grid'); let lastAct = null;
    D.list.forEach((sc, i) => {
      if (sc.act !== lastAct) { grid.appendChild(h('div.act', sc.act || '—')); lastAct = sc.act; }
      const tsec = sc.beats.reduce((a, b) => a + (b.t || 0), 0);
      grid.appendChild(h('div.it' + (i === D.i ? '.cur' : ''), { onclick: () => { Overlay.toggle('overview', false); go(i, 0); } },
        h('div.id', sc.id + (sc.ch ? '  ·  키 ' + sc.ch : '')), h('div.tt', sc.title), h('div.tm', sc.beats.length + '비트 · ' + Math.floor(tsec / 60) + ':' + String(tsec % 60).padStart(2, '0'))));
    });
    ov.appendChild(grid);
    ov.appendChild(h('div.keys', { html: [
      ['→ / Space / PageDown', '다음'], ['← / PageUp', '이전'], ['1 – 9', '장 이동'], ['0', '질의응답 자료실'],
      ['G', '장면 목록'], ['B / .', '화면 끄기'], ['S', '출처 표시 켜기/끄기'], ['P', '발표자 화면'],
      ['Q', '화질 (높음/보통/안전)'], ['M', '소리 켬 / 끔'], ['F', '전체 화면'], ['R', '마지막 위치에서 이어 하기'], ['Home', '처음으로'],
    ].map(([k, v]) => '<b>' + k + '</b>' + v).join('<br>') }));
  }
  const Viewer = {
    page: 1, list: null,
    openSummary(b) {
      this.list = [];
      const v = $('#viewer');
      v.replaceChildren(h('div', { style: { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(84vw,900px)', color: '#ECE7DC', maxHeight: '80vh', overflow: 'auto' } },
        h('div', { text: '2026. 12. 8. 최종 보고서 기준 · 발표 요약', style: { fontSize: 'clamp(16px,2vw,24px)', color: '#E2A93B' } }),
        h('div', { text: b.ko, style: { fontSize: 'clamp(20px,3vw,36px)', lineHeight: 1.55, margin: '4vh 0', wordBreak: 'keep-all' } }),
        h('div', { text: '출처 · ' + b.src, style: { fontSize: 'clamp(14px,1.7vw,20px)' } })),
        h('div.cap', '보고서 원문은 개인정보 보호를 위해 비공개 · ESC 닫기'));
      v.classList.add('on');
    },
    openPage() { this.openSummary(D.sc.beats[D.beat]); },
    openImg(src, cap) { this.list = [{ src, cap }]; this.page = 0; this.show(); },
    show() {
      const v = $('#viewer'); v.innerHTML = '';
      const it = this.list[this.page];
      v.appendChild(img(it.src)); v.appendChild(h('div.cap', it.cap || ''));
      if (!this.list) {
        v.appendChild(h('div.nav', { style: { left: '10px' }, onclick: e => { e.stopPropagation(); this.step(-1); } }, '‹'));
        v.appendChild(h('div.nav', { style: { right: '10px' }, onclick: e => { e.stopPropagation(); this.step(1); } }, '›'));
      }
      v.classList.add('on');
    },
    step(d) { if (this.list) return; this.page = Math.max(1, Math.min(19, this.page + d)); this.show(); },
  };
  G.Viewer = Viewer;

  /* ---------------- quality ---------------- */
  const QS = ['high', 'balanced', 'safe'], QN = { high: '높음', balanced: '보통', safe: '안전(효과 최소)' };
  function setQuality(q, silent) {
    G.q = q; document.body.classList.remove('q-high', 'q-balanced', 'q-safe'); document.body.classList.add('q-' + q);
    if (!G.phone) try { localStorage.setItem('gcp-gunsan-live:q', q); } catch (e) { /* noop */ }
    if (window.World) World.quality(q);
    if (!silent) toast('화질 · ' + QN[q]);
  }
  G.setQuality = setQuality;

  /* ---------------- input ---------------- */
  function onKey(e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key;
    const sc = D.sc;
    if (sc && sc.key && !Overlay.anyOpen()) { try { if (sc.key.call(sc, k.toLowerCase(), e)) { e.preventDefault(); return; } } catch (err) { console.error(err); } }
    if ($('#viewer').classList.contains('on')) {
      if (k === 'ArrowRight') { Viewer.step(1); e.preventDefault(); return; }
      if (k === 'ArrowLeft') { Viewer.step(-1); e.preventDefault(); return; }
    }
    switch (k) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': case 'ArrowDown':
        if ($('#black').classList.contains('on')) { Overlay.toggle('black', false); break; }
        next(); break;
      case 'ArrowLeft': case 'PageUp': case 'ArrowUp': case 'Backspace':
        if ($('#black').classList.contains('on')) { Overlay.toggle('black', false); break; }
        prev(); break;
      case 'b': case 'B': case '.': Overlay.toggle('black'); break;
      case 'g': case 'G': Overlay.toggle('overview'); break;
      case 's': case 'S': document.body.classList.toggle('hide-src'); toast(document.body.classList.contains('hide-src') ? '출처 숨김' : '출처 표시'); break;
      case 'p': case 'P': Presenter.open(); break;
      case 'm': case 'M': if (window.Sound) toast(Sound.toggle() ? '소리 켬 · M' : '소리 끔 · M'); Presenter.send(); break;
      case 'q': case 'Q': setQuality(QS[(QS.indexOf(G.q) + 1) % 3]); break;
      case 'f': case 'F': if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen(); break;
      case 'Escape': Overlay.closeAll(); break;
      case 'Home': Overlay.closeAll(); go(0, 0, { instant: true }); break;
      case 'End': { Overlay.closeAll(); let j = D.list.findIndex(x => x.terminal); go(j >= 0 ? j : D.list.length - 1, 0, { instant: true }); break; }
      case 'r': case 'R': { const p = load(); $('#resume').classList.remove('on'); if (p) G.goId(p.id, p.beat); break; }
      default:
        if (/^[0-9]$/.test(k)) {
          const n = +k; const j = D.list.findIndex(s => s.ch === n);
          if (j >= 0) { Overlay.closeAll(); go(j, 0, { instant: false }); }
        } else return;
    }
    e.preventDefault();
  }
  let idleT = 0;
  function poke() { document.body.classList.remove('hide-cursor'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('hide-cursor'), 2200); }

  /* ---------------- grain texture (generated, no network) ---------------- */
  function grain() {
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d');
    const d = x.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = (Math.random() * 255) | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
    $('#grain').style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
  }

  /* ---------------- boot ---------------- */
  G.boot = function (sceneDefs) {
    // merge visual scene defs with the script (content.js)
    const SCRIPT = window.SCRIPT || [];
    D.list = SCRIPT.map(s => Object.assign({}, s, sceneDefs[s.id] || {}, { beats: s.beats, id: s.id, title: s.title, act: s.act, gcp: s.gcp, ch: s.ch }));
    let acc = 0; beatIndex = D.list.map(s => { const v = acc; acc += s.beats.length; return v; }); totalBeats = acc;
    G.ctx = { h, sv, at, words, R, fmt, img, Shape, Line, resample, catmull, D: window.DATA, G };
    fit(); addEventListener('resize', fit);
    G.phone = (navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches) && Math.min(screen.width, screen.height, innerWidth, innerHeight) <= 600;
    if (G.phone) document.body.classList.add('phone');
    else grain();
    Line.init($('#lineSvg'));
    if (window.World) World.init($('#gl'), $('#fx'));
    let q = 'high'; try { q = localStorage.getItem('gcp-gunsan-live:q') || 'high'; } catch (e) { /* noop */ }
    if (window.World && !World.gl && q === 'high') q = 'balanced';
    setQuality(G.phone ? 'safe' : q, true);
    addEventListener('keydown', onKey);
    addEventListener('mousemove', poke);
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.hit,.btn')) snd('tap'); }, true);
    $('#hudSrc').addEventListener('click', e => { const p = e.currentTarget.dataset.page; if (p) Viewer.openSummary(D.sc.beats[D.beat]); });
    $('#viewer').addEventListener('click', () => Overlay.toggle('viewer', false));
    $('#black').addEventListener('click', () => Overlay.toggle('black', false));
    // clicks on stage blank area never advance (avoid accidental skips)
    const p = load();
    const hashId = (location.hash.match(/#([A-Z0-9]+)(?:-(\d+))?/) || []);
    if (hashId[1] && D.list.some(s => s.id === hashId[1])) { G.goId(hashId[1], +(hashId[2] || 0)); save(); }
    else {
      go(0, 0, { instant: true });
      if (p && p.id && p.id !== D.list[0].id) {
        const r = $('#resume'); r.innerHTML = '마지막 위치 <b>' + p.id + ' · ' + (p.beat + 1) + '</b> — <b>R</b> 키로 이어서 하기'; r.classList.add('on');
        setTimeout(() => r.classList.remove('on'), 9000);
      }
    }
    poke();
    G.ready = true;
    document.documentElement.dataset.ready = '1';
  };
  Object.assign(G, { h, sv, at, words, R, fmt, img, Shape, Line, theme, letterbox, toast, resolve, build });
})();
