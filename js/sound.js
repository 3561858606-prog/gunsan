/* sound.js — the deck's sound layer (Web Audio API). Works over file:// and fully offline.
   Material: real recordings from Freesound (all CC0), chosen with the `sound` skill and cut and level-set by
   presentation_src/sfx/build_sfx.py into js/sfx_bank.js (base64 MP3). They play dry, as recorded: no added
   reverb, no reversed audio, no pitch sweeps. If the bank is missing, the old synthesized voices (SYN) play.
   Design rule: the presenter's voice comes first. Every motion gets a sound, but small motions get small,
   quiet sounds, and they step aside for the big ones (scene turns, act cards, stamps). M toggles sound.
   Motion sounds are attached to the scene timelines automatically by engine.js (autoFoley), from what moves.

   Palette — one physical material per kind of motion (the deck is paper and a pencil line):
     turn     a real page turn, its flap landing on the crossfade — every scene change   ← 196577 · 457767 · 397551
     act      one physical sound per act card, nothing else: Ⅰ a book closed · Ⅱ a ship's horn far off ·
              Ⅲ an office stamp · Ⅳ a pen put down                                       ← 256472 · 541608 · 514486 · 378395
     tick     a pencil set down / tapped — a beat forward that has no other sound         ← 632474 · 339951
     write    a short pencil writing gesture — headline words rising in                   ← 335519 · 565206 · 365891
     place    a sheet slid onto the table, landing as the card lands — cards, notes       ← 46631 · 464302 · 211246 · 46625
     spread   one continuous paper gesture — a group of cards laid out one after another ← 46631 · 211246
     photo    a photo print slid across wood — photos developing                          ← 470189
     device   a phone set down on a table — phones, monitors and screenshots              ← 637747
     map      a paper map unfolded — maps appearing / zooming                             ← 447931
     mark     a highlighter / marker stroke — highlights and wipes                        ← 377124
     bar      a quick marker stroke — bars growing                                        ← 351145
     pen      a slow pencil line — the 한 줄 line (chart: chart lines, plot: the S14 curve) ← 444676
     check    a pencil check mark — evidence / progress steps and checklists              ← 181056 · 181052
     dots     pencil dots, one after another — grids of small marks appearing             ← 632474
     flip     a card flipped on a table — the address card turning                        ← 84322
     click    a mouse click — the site demo's filters, the submit button, on-screen buttons ← 678248
     pop      a fingertip on phone glass — chat messages appearing                        ← 704862
     roll     a bicycle freewheel coasting to a stop — numbers counting up                ← 156996
     count    a tally counter click — the number settling on its value                     ← 664698
     key      laptop keys — the typing in the cold open                                   ← 346589
     stamp    a traditional rubber stamp — "사용 불가"                                     ← 470710
     chime    a wine glass, tapped twice — audience vote (O / X); once under "제출"         ← 573157
     shimmer  sand falling — the 19,035 data points moving                                ← 326304
     boom     real fireworks, far off — S13                                               ← 569846
     dim      a light switch — blackout (B)                                               ← 440499 · 788643
     paper    an envelope slid across a desk — report / proposal pages                    ← 444431
     bloom    the bowl struck once more, then sung — "감사합니다"                           ← 421829 · 202004
   Beds (very low, only where the scene is a real place): rain ← 200273 · a Seoul street market (S11–S12) ← 405399
   Timing and rhythm (with engine.js autoFoley): a motion's sound is landed — its loudest moment falls where the
   motion visibly settles (o.land), and the take is chosen for that shape and length. Within a beat the first motion
   is the accent and later ones are quieter; repeats of one kind and evenly spaced runs are thinned; takes rotate
   and are loudness-matched at load, so no two in a row are the same recording.
   Mix: every voice passes a gentle 2.2 kHz dip (−3.5 dB) so cues never sit on top of speech intelligibility.
*/
(function () {
  'use strict';
  const KEY = 'gcp-gunsan-live:sound';
  const AC = window.AudioContext || window.webkitAudioContext;
  let on = true, vol = 0.8;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { on = s.on !== false; if (typeof s.vol === 'number') vol = s.vol; } } catch (e) { /* noop */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on, vol })); } catch (e) { /* noop */ } };

  /* ---------- graph: voices → dry/verb → compressor → master ---------- */
  function noiseBuf(c, sec) {
    const b = c.createBuffer(1, Math.floor(c.sampleRate * sec), c.sampleRate), d = b.getChannelData(0);
    let p = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p = 0.985 * p + 0.015 * w; d[i] = w * 0.6 + p * 2.2; } // white + a little brown
    return b;
  }
  function impulse(c, sec, decay) {
    const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay) * (i < 90 ? i / 90 : 1); }
    return b;
  }
  function graph(c, out) {
    const g = { c };
    g.master = c.createGain(); g.master.gain.value = 0.62;
    g.comp = c.createDynamicsCompressor();
    g.comp.threshold.value = -20; g.comp.knee.value = 12; g.comp.ratio.value = 3.5; g.comp.attack.value = 0.004; g.comp.release.value = 0.3;
    g.comp.connect(g.master); g.master.connect(out || c.destination);
    // speech-safe dip: cues give way where the presenter's consonants live
    g.eq = c.createBiquadFilter(); g.eq.type = 'peaking'; g.eq.frequency.value = 2200; g.eq.Q.value = 0.7; g.eq.gain.value = -3.5;
    g.eq.connect(g.comp);
    g.dry = c.createGain(); g.dry.connect(g.eq);
    g.verb = c.createConvolver(); g.verb.buffer = impulse(c, 2.6, 3.2);
    const wet = c.createGain(); wet.gain.value = 0.55; g.verb.connect(wet); wet.connect(g.eq);
    g.noise = noiseBuf(c, 2.5);
    return g;
  }

  /* ---------- small builders ---------- */
  // envelope: attack a, decay to silence over d (exponential), peak p
  function env(c, t, a, d, p) {
    const e = c.createGain(); e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(Math.max(0.0002, p), t + Math.max(0.001, a));
    e.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    return e;
  }
  function out(g, node, send) { node.connect(g.dry); if (send) { const s = g.c.createGain(); s.gain.value = send; node.connect(s); s.connect(g.verb); } }
  function noise(g, t, dur, filters, e, send) {
    const c = g.c, s = c.createBufferSource(); s.buffer = g.noise;
    s.loop = dur > g.noise.duration - 0.1; let n = s;
    filters.forEach(f => { const b = c.createBiquadFilter(); b.type = f[0]; b.frequency.value = f[1]; if (f[2] != null) b.Q.value = f[2]; n.connect(b); n = b; f.node = b; });
    n.connect(e); out(g, e, send);
    s.start(t, Math.random() * (g.noise.duration - Math.min(dur, 1) - 0.05)); s.stop(t + dur + 0.05);
    return filters;
  }
  function tone(g, t, type, f0, f1, a, d, p, send, glide) {
    const c = g.c, o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (glide || a + d));
    const e = env(c, t, a, d, p); o.connect(e); out(g, e, send);
    o.start(t); o.stop(t + a + d + 0.05);
    return o;
  }
  const PENTA = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760]; // D major pentatonic

  /* ---------- synthesized voices (fallback when the sample bank is missing) ---------- */
  const SYN = {
    tick(g, t, o) {
      const p = o.pitch || 1, l = o.level != null ? o.level : 1;
      noise(g, t, 0.05, [['bandpass', 3400 * p, 1.4]], env(g.c, t, 0.001, 0.035, 0.32 * l), 0.12);
      tone(g, t, 'sine', 1560 * p, 1500 * p, 0.002, 0.05, 0.035 * l, 0.1);
    },
    whoosh(g, t, o) {
      const c = g.c, d = o.dur || 1.0, l = o.level != null ? o.level : 1, back = !!o.back;
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(0.17 * l, t + d * 0.42); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const f = noise(g, t, d, [['bandpass', 400, 0.9], ['lowpass', 5200]], e, 0.45)[0].node;
      const a = back ? 2600 : 320, b = back ? 360 : 2400;
      f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d * 0.55); f.frequency.exponentialRampToValueAtTime(back ? 220 : 900, t + d);
      tone(g, t + d * 0.15, 'sine', back ? 82 : 55, back ? 55 : 62, d * 0.35, d * 0.6, 0.09 * l, 0.2);
    },
    pen(g, t, o) {
      const c = g.c, d = Math.min(3, Math.max(0.4, o.dur || 1.2));
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(0.05, t + 0.06);
      for (let k = 1; k < 9; k++) e.gain.setValueAtTime(0.035 + Math.random() * 0.03, t + (d * k) / 9); // grain of the paper
      e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      noise(g, t, d, [['highpass', 3800], ['bandpass', 6200, 0.8]], e, 0.15);
      SYN.tick(g, t + d - 0.02, { pitch: 1.25, level: 0.35 });
    },
    key(g, t) {
      const p = 0.85 + Math.random() * 0.3;
      noise(g, t, 0.04, [['bandpass', 2300 * p, 2]], env(g.c, t, 0.001, 0.025, 0.28), 0.06);
      tone(g, t, 'sine', 190 * p, 140 * p, 0.002, 0.04, 0.12, 0);
    },
    count(g, t, o) {
      const p = o.p || 0;
      noise(g, t, 0.03, [['bandpass', 2600 + p * 2400, 3]], env(g.c, t, 0.001, 0.016, 0.3), 0.05);
    },
    stamp(g, t) {
      tone(g, t, 'sine', 120, 46, 0.003, 0.34, 0.85, 0.15, 0.2);
      noise(g, t, 0.18, [['lowpass', 900]], env(g.c, t, 0.001, 0.14, 0.55), 0.3);
      noise(g, t + 0.004, 0.08, [['highpass', 2200]], env(g.c, t + 0.004, 0.001, 0.05, 0.22), 0.2);
    },
    chime(g, t, o) {
      const ns = o.notes || [PENTA[3], PENTA[5]];
      ns.forEach((f, i) => { const s = t + i * 0.11; tone(g, s, 'sine', f, f, 0.004, 1.5, 0.09, 0.55); tone(g, s, 'triangle', f * 2, f * 2, 0.004, 0.5, 0.018, 0.4); });
    },
    step(g, t, o) {
      const i = o.i || 0;
      if (o.muted) { tone(g, t, 'sine', 293.66, 288, 0.004, 0.32, 0.08, 0.25); noise(g, t, 0.06, [['lowpass', 700]], env(g.c, t, 0.001, 0.05, 0.12), 0.2); return; }
      const f = PENTA[i + 1]; tone(g, t, 'sine', f, f, 0.004, 1.6, 0.085, 0.6); tone(g, t, 'sine', f * 2.01, f * 2.01, 0.004, 0.45, 0.014, 0.5);
    },
    shimmer(g, t, o) {
      const d = Math.min(4, o.dur || 2.6), n = Math.round(38 * d);
      for (let k = 0; k < n; k++) {
        const u = Math.random(), s = t + u * d, bell = Math.sin(Math.PI * u), f = PENTA[3 + ((Math.random() * 6) | 0)] * 2;
        tone(g, s, 'sine', f, f, 0.003, 0.05 + Math.random() * 0.08, 0.012 + 0.03 * bell * Math.random(), 0.7);
      }
      const e = g.c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.035, t + d * 0.5); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      noise(g, t, d, [['highpass', 6000]], e, 0.4);
    },
    boom(g, t, o) {
      const l = o.level != null ? o.level : 1, dist = 0.05 + Math.random() * 0.25;
      tone(g, t + dist, 'sine', 70, 38, 0.01, 0.9, 0.12 * l, 0.6, 0.6);
      noise(g, t + dist, 1.2, [['lowpass', 320]], env(g.c, t + dist, 0.01, 1.0, 0.17 * l), 0.8);
      for (let k = 0; k < 14; k++) { const s = t + dist + 0.35 + Math.random() * 0.9; noise(g, s, 0.03, [['highpass', 3000 + Math.random() * 3000]], env(g.c, s, 0.001, 0.015, (0.012 + Math.random() * 0.03) * l), 0.7); }
    },
    rain(g, t, o) { // finite version (preview / sound board); the live bed is Sound.ambience
      const d = o.dur || 4, e = g.c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06, t + 1); e.gain.setValueAtTime(0.06, t + d - 1); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      noise(g, t, d, [['highpass', 900], ['lowpass', 7500]], e, 0.3);
      for (let k = 0; k < d * 9; k++) { const s = t + Math.random() * d; noise(g, s, 0.02, [['bandpass', 2500 + Math.random() * 4000, 4]], env(g.c, s, 0.001, 0.012, 0.05 * Math.random()), 0.3); }
    },
    dim(g, t, o) {
      const down = o.down !== false;
      tone(g, t, 'sine', down ? 130 : 70, down ? 62 : 120, 0.05, 0.45, 0.14, 0.3, 0.4);
      const e = g.c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.05, t + 0.12); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      noise(g, t, 0.5, [['lowpass', down ? 700 : 1400]], e, 0.3);
    },
    tap(g, t) { SYN.tick(g, t, { pitch: 0.62, level: 0.55 }); },
    bloom(g, t) {
      const c = g.c, notes = [73.42, 110, 146.83, 220, 277.18, 369.99, 440, 659.25]; // D2 A2 D3 A3 C#4 F#4 A4 E5 — Dmaj9, open
      notes.forEach((f, i) => {
        [-3, 3].forEach(cents => {
          const o = c.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f * Math.pow(2, cents / 1200);
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2400, t + 2.5);
          const e = c.createGain(); const pk = (i < 2 ? 0.042 : 0.022) / (1 + i * 0.12);
          e.gain.value = 0; e.gain.setValueAtTime(0, t); e.gain.setValueAtTime(0.0001, t + i * 0.09); e.gain.linearRampToValueAtTime(pk, t + 1.6 + i * 0.09); e.gain.setValueAtTime(pk, t + 3.6); e.gain.exponentialRampToValueAtTime(0.0001, t + 7.5);
          o.connect(lp); lp.connect(e); out(g, e, 0.7); o.start(t); o.stop(t + 7.6);
        });
      });
    },
    act(g, t, o) {
      const c = g.c, root = [146.83, 164.81, 185, 220][Math.max(0, Math.min(3, o.n || 0))];
      // a breath of air leading in, then a struck felt bowl: root + fifth + octave, slightly detuned
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06, t + 0.42); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      const f = noise(g, t, 0.62, [['lowpass', 300]], e, 0.5)[0].node; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
      const s = t + 0.45;
      [[1, 0.075, 'sine'], [1.5, 0.03, 'sine'], [2, 0.026, 'triangle'], [3.01, 0.008, 'sine']].forEach(([m, p, type]) =>
        [-4, 4].forEach(ct => tone(g, s, type, root * m * Math.pow(2, ct / 1200), root * m * Math.pow(2, ct / 1200), 0.012, 2.6 / Math.sqrt(m), p, 0.75)));
      tone(g, s, 'sine', 92, 48, 0.004, 0.42, 0.09, 0.2, 0.3); // soft floor thump
    },
    paper(g, t, o) {
      const l = o.level != null ? o.level : 1, d = 0.36;
      const e = g.c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.11 * l, t + 0.05); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const f = noise(g, t, d, [['bandpass', 2400, 0.8], ['highpass', 500]], e, 0.2)[0].node;
      f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(900, t + d);
      tone(g, t + d - 0.06, 'sine', 140, 70, 0.003, 0.14, 0.06 * l, 0.1, 0.12); // it lands
    },
    pop(g, t, o) {
      const p = o.pitch || 1, l = o.level != null ? o.level : 1;
      tone(g, t, 'sine', 1250 * p, 620 * p, 0.002, 0.09, 0.07 * l, 0.25, 0.05);
      noise(g, t, 0.02, [['bandpass', 4200 * p, 2]], env(g.c, t, 0.001, 0.01, 0.05 * l), 0.1);
    },
    send(g, t) {
      tone(g, t, 'sine', 587.33, 880, 0.01, 0.22, 0.05, 0.4, 0.16);
      const e = g.c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.04, t + 0.12); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      const f = noise(g, t, 0.4, [['bandpass', 1200, 1]], e, 0.4)[0].node; f.frequency.setValueAtTime(1200, t); f.frequency.exponentialRampToValueAtTime(5200, t + 0.35);
      SYN.chime(g, t + 0.24, { notes: [PENTA[4], PENTA[6]] });
    },
    plot(g, t, o) {
      const c = g.c, d = Math.max(0.6, o.dur || 2), vals = o.vals || [0, 1, 0.2, 0.8, 0.1];
      const mx = Math.max.apply(null, vals) || 1, n = 64, curve = new Float32Array(n);
      for (let k = 0; k < n; k++) { const u = (k / (n - 1)) * (vals.length - 1), i = Math.floor(u), r = u - i, v = vals[i] + ((vals[i + 1] != null ? vals[i + 1] : vals[i]) - vals[i]) * r; curve[k] = 294 * Math.pow(2, (v / mx) * 1.0); }
      const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.setValueCurveAtTime(curve, t, d);
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.03, t + 0.2); e.gain.setValueAtTime(0.03, t + d - 0.25); e.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      osc.connect(e); out(g, e, 0.5); osc.start(t); osc.stop(t + d + 0.35);
    },
  };
  /* ---------- recorded voices: Freesound clips from js/sfx_bank.js (all CC0) ---------- */
  // The bank is base64 MP3 inside a script (a file:// page cannot fetch audio). It is decoded once, at page
  // load, into AudioBuffers shared by every context. Clips play dry and at their recorded speed (small ±4 %
  // variations only). A voice returns false when its clip is missing; the synthesized voice plays instead.
  const BANK = {}, PK = {}, RMS = {};
  let bankP = null, useSamples = true;
  const META = () => window.SFX_META || {};
  function b64(s) { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  function decode(c, ab) { return new Promise((res, rej) => { try { const p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  // drop MP3 encoder padding: start 2 ms before the first audible sample (and end after the last one, for loops)
  function trim(c, b, loop) {
    const d = b.getChannelData(0), th = 0.003; let a = 0, z = d.length - 1;
    while (a < d.length && Math.abs(d[a]) < th) a++;
    if (loop) while (z > a && Math.abs(d[z]) < th) z--;
    a = Math.max(0, a - Math.round(b.sampleRate * 0.002)); const n = (loop ? z + 1 : d.length) - a;
    if (n <= 0 || (a === 0 && n === d.length)) return b;
    const o = c.createBuffer(b.numberOfChannels, n, b.sampleRate);
    for (let ch = 0; ch < b.numberOfChannels; ch++) o.getChannelData(ch).set(b.getChannelData(ch).subarray(a, a + n));
    return o;
  }
  // where the loudest moment of a clip is (s) — used to land a page turn's flap on the crossfade
  // (the loudest 10 ms, not the single largest sample, so a click inside a slide does not move the landing)
  function peakAt(b) { const d = b.getChannelData(0), W = Math.max(1, Math.round(b.sampleRate * 0.01)); let acc = 0, m = 0, at = 0; for (let i = 0; i < d.length; i++) { acc += d[i] * d[i]; if (i >= W) acc -= d[i - W] * d[i - W]; if (acc > m) { m = acc; at = i - W / 2; } } return Math.max(0, at) / b.sampleRate; }
  // loudness of a clip's busiest 300 ms — takes of one family are matched to their median at play time
  function rmsOf(b) { const d = b.getChannelData(0), W = Math.max(1, Math.round(b.sampleRate * 0.3)); let acc = 0, best = 0; for (let i = 0; i < d.length; i++) { acc += d[i] * d[i]; if (i >= W) acc -= d[i - W] * d[i - W]; if (acc > best) best = acc; } return Math.sqrt(best / W) || 1e-4; }
  function loadBank(c) {
    if (bankP) return bankP;
    const src = window.SFX_BANK;
    if (!src || !window.atob) return (bankP = Promise.resolve(false));
    const one = k => decode(c, b64(src[k])).then(b => { BANK[k] = trim(c, b, (META()[k] || {}).loop); PK[k] = peakAt(BANK[k]); RMS[k] = rmsOf(BANK[k]); }, () => {});
    const keys = Object.keys(src);
    async function worker() { while (keys.length) await one(keys.shift()); }
    bankP = Promise.all((navigator.maxTouchPoints || matchMedia('(pointer: coarse)').matches) && Math.min(innerWidth,innerHeight) <= 600
      ? [worker(), worker()] : keys.map(one))
      .then(() => Object.keys(BANK).length > 0);
    return bankP;
  }
  const has = (...ns) => useSamples && ns.every(n => BANK[n]);
  const lv = o => (o.level != null ? o.level : 1);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lastTake = {};
  // rotate between the takes of one sound (name1…nameN) without playing the same take twice in a row
  function take(base, n, pool) {
    const have = (pool || Array.from({ length: n }, (_, i) => base + (i + 1))).filter(k => BANK[k]);
    if (!useSamples || !have.length) return null;
    let k = have[Math.floor(Math.random() * have.length)];
    if (have.length > 1 && k === lastTake[base]) k = have[(have.indexOf(k) + 1) % have.length];
    lastTake[base] = k; if (Sound.ontake) { try { Sound.ontake(base, k); } catch (e) { /* test hook */ } } return k;
  }
  const famRef = {};
  // gain that brings one take to the median loudness of its family (within ±6 dB)
  function norm(base, k) {
    if (famRef[base] == null) { const r = Object.keys(RMS).filter(n => n.replace(/\d+$/, '') === base).map(n => RMS[n]).sort((a, b) => a - b); famRef[base] = r.length ? r[r.length >> 1] : 0; }
    return famRef[base] && RMS[k] ? Math.max(0.5, Math.min(2, famRef[base] / RMS[k])) : 1;
  }
  // pick the take whose shape fits the motion: its loudest moment near `land` s in, its length near `len` s;
  // a random choice among those that fit about as well as the best (at least three), never the one played last
  function fit(base, n, land, len) {
    const have = Array.from({ length: n }, (_, i) => base + (i + 1)).filter(k => BANK[k]);
    if (!useSamples || !have.length) return null;
    const score = k => Math.abs(PK[k] - land) + 0.35 * Math.abs(BANK[k].duration - len);
    const srt = have.slice().sort((a, b) => score(a) - score(b)), lim = score(srt[0]) + 0.3;
    let best = srt.filter((k, i) => i < 3 || score(k) <= lim);
    if (best.length > 1) best = best.filter(k => k !== lastTake[base]);
    const k = best[Math.floor(Math.random() * best.length)];
    lastTake[base] = k; if (Sound.ontake) { try { Sound.ontake(base, k); } catch (e) { /* test hook */ } } return k;
  }
  // play one clip, dry: rate, gain, off (s into the clip), dur (s, with fades), lp/hp (Hz), loop
  function clip(g, name, t, o) {
    const b = BANK[name]; if (!b) return null;
    const c = g.c, s = c.createBufferSource(); s.buffer = b;
    const r = o.rate || 1; s.playbackRate.setValueAtTime(r, t);
    let n = s;
    if (o.hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; n.connect(f); n = f; }
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; n.connect(f); n = f; }
    const e = c.createGain(), pk = Math.max(0.0002, Math.min(0.8, o.gain)), off = Math.max(0, o.off || 0);
    const d = o.dur || (b.duration - off) / r;
    if (o.loop) { s.loop = true; s.loopStart = 0; s.loopEnd = b.duration; }
    const fi = Math.min(o.fadeIn || 0, d * 0.45), fo = Math.min(o.fadeOut || 0, d * 0.5);
    if (fi) { e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(pk, t + fi); } else e.gain.setValueAtTime(pk, t);
    if (fo) { e.gain.setValueAtTime(pk, t + d - fo); e.gain.exponentialRampToValueAtTime(0.0001, t + d); }
    n.connect(e); out(g, e, 0);
    s.start(t, off); s.stop(t + d + 0.03);
    return { s, e, d };
  }
  // start a clip so that its loudest moment lands at time `land` (never before t)
  // o.tail (s) keeps only that much after the peak, faded
  function landed(g, name, t, land, o) {
    const r = (o && o.rate) || 1, at = land - (PK[name] || 0) / r, off = Math.max(0, t - at) * r, st = Math.max(t, at); // off is in clip time
    const x = Object.assign({}, o, { off });
    if (o && o.tail) { const left = (BANK[name].duration - off) / r, want = (PK[name] - off) / r + o.tail; if (want < left) { x.dur = want; x.fadeOut = Math.min(0.2, o.tail * 0.6); } }
    return clip(g, name, st, x);
  }
  // a single-take voice, landed when the engine says where the motion settles
  const one = (g, name, t, o, gain, rate) => { if (!has(name)) return false; const x = { gain: gain * lv(o) * rnd(0.9, 1.05), rate: rate || 1 }; if (o.land != null) landed(g, name, t, t + o.land, Object.assign(x, { tail: 0.5 })); else clip(g, name, t, x); };
  const GLASS_UP = 1.122, GLASS_DOWN = 0.891; // ± a whole tone: the glass is only nudged, never re-pitched far
  // clip gains (before the master), set with presentation_src/tools/sfx_levels.mjs against the mix the deck was tuned with
  const LV = {
    tick: 0.05, tap: 0.05, click: 0.09, turn: 0.24, pen: 0.065, chart: 0.09, write: 0.067, place: 0.1, photo: 0.12, device: 0.11, map: 0.08,
    mark: 0.036, bar: 0.05, check: 0.085, dot: 0.035, flip: 0.12, pop: 0.09, count: 0.07, key: 0.16, stamp: 0.6,
    glass: 0.24, sand: 0.088, boom: 0.185, rain: 0.15, market: 0.057, sw: 0.24, bowl: 0.4, sing: 0.24, paper: 0.095,
    spread: 0.16, roll: 0.12, act: [0.34, 0.1, 0.47, 0.67], // act: book · horn · stamp · pen (set with sfx_levels.mjs: ≈ −29…−36 dB rms, peaks ≤ −9 dB)
  };
  const SMP = {
    tick(g, t, o) { const k = take('tick', 4, ['tick', 'tick2', 'tick3', 'tick4']); if (!k) return false; clip(g, k, t, { rate: (o.pitch || 1) * rnd(0.97, 1.03), gain: LV.tick * lv(o) * rnd(0.85, 1.05) }); },
    tap(g, t) { if (!has('click')) return false; clip(g, 'click', t, { rate: rnd(0.97, 1.03), gain: LV.tap }); },
    click(g, t, o) { if (!has('click')) return false; clip(g, 'click', t, { rate: rnd(0.97, 1.03), gain: LV.click * lv(o) }); },
    // scene change: a page turn whose flap lands where the two scenes cross (≈0.4 s; back-steps are quicker and softer)
    turn(g, t, o) {
      const dark = !!o.dark, back = !!o.back;
      const k = take('turn', 6, dark ? ['turn3', 'turn4', 'turn6'] : ['turn1', 'turn2', 'turn5']); if (!k) return false;
      landed(g, k, t, t + (back ? 0.24 : 0.4), { gain: LV.turn * lv(o) * (back ? 0.55 : 1) * (dark ? 0.85 : 1), lp: dark ? 7000 : 0, rate: rnd(0.97, 1.03) });
    },
    whoosh(g, t, o) { return SMP.turn(g, t, o); }, // older name for the scene-change cue
    // act card: one sound of its own, landing as the numeral rises (≈0.45 s), nothing else
    act(g, t, o) {
      const n = Math.max(0, Math.min(3, o.n || 0)), k = 'act' + (n + 1); if (!has(k)) return false;
      landed(g, k, t, t + 0.45, { gain: LV.act[n] });
    },
    pen(g, t, o) {
      if (!has('pen')) return false;
      const d = Math.min(3, Math.max(0.4, o.dur || 1.2)), room = Math.max(0, Math.min(3.8, BANK.pen.duration) - d);
      clip(g, 'pen', t, { off: Math.random() * room, dur: d, fadeIn: 0.05, fadeOut: 0.14, gain: LV.pen * lv(o) });
      if (BANK.tick) clip(g, 'tick', t + d - 0.03, { rate: 1.1, gain: LV.tick * 0.4 }); // the pencil lifts
    },
    chart(g, t, o) { // chart lines and arrows: the same pencil, a little quieter, no lift
      if (!has('pen')) return false;
      const d = Math.min(3, Math.max(0.35, o.dur || 0.8)), room = Math.max(0, Math.min(3.8, BANK.pen.duration) - d);
      clip(g, 'pen', t, { off: Math.random() * room, dur: d, fadeIn: 0.04, fadeOut: Math.min(0.2, d * 0.3), gain: LV.chart * lv(o) });
    },
    // headline words: a writing gesture about as long as the words take to rise
    write(g, t, o) {
      const want = Math.max(0.4, (o.dur || 1) * 0.65), k = fit('write', 9, 0.15, want); if (!k) return false;
      const d = Math.min(BANK[k].duration, Math.max(0.4, want));
      clip(g, k, t, { dur: d, fadeOut: Math.min(0.25, d * 0.4), gain: LV.write * lv(o) * norm('write', k) * rnd(0.88, 1.05), rate: rnd(0.97, 1.03) });
    },
    // a sheet slid onto the table, its loudest moment where the card lands
    place(g, t, o) {
      const land = o.land != null ? o.land : 0.2, k = fit('place', 9, land, land + 0.45); if (!k) return false;
      landed(g, k, t, t + land, { gain: LV.place * lv(o) * norm('place', k) * rnd(0.88, 1.05), rate: rnd(0.97, 1.03), tail: 0.4 });
    },
    // a group laid out one after another: one continuous gesture across the group, then the last card lands
    spread(g, t, o) {
      const k = take('spread', 3); if (!k) return false;
      const span = Math.max(0.5, o.span || 1), len = BANK[k].duration, d = Math.min(len, span + 0.25);
      clip(g, k, t, { off: Math.random() * Math.max(0, len - d), dur: d, fadeIn: Math.min(0.15, d * 0.2), fadeOut: Math.min(0.35, d * 0.35), gain: LV.spread * lv(o) * norm('spread', k) });
      SMP.place(g, t + Math.max(0, span - (o.land != null ? o.land : 0.2)), { land: o.land != null ? o.land : 0.2, level: lv(o) * 0.5 });
    },
    photo(g, t, o) { return one(g, 'photo', t, o, LV.photo, rnd(0.97, 1.03)); },
    device(g, t, o) { return one(g, 'device', t, o, LV.device); },
    map(g, t, o) { return one(g, 'map', t, o, LV.map); },
    mark(g, t, o) {
      const k = take('mark', 2); if (!k) return false;
      const d = Math.min(BANK[k].duration, Math.max(0.4, o.dur || 1));
      clip(g, k, t, { dur: d, fadeOut: Math.min(0.25, d * 0.3), gain: LV.mark * lv(o) });
    },
    bar(g, t, o) { const k = take('bar', 2); if (!k) return false; clip(g, k, t, { gain: LV.bar * lv(o) * rnd(0.88, 1.05), rate: rnd(0.96, 1.04) }); },
    // a check mark; in a run of steps each one is a little lighter than the one before
    check(g, t, o) { const k = take('check', 2); if (!k) return false; clip(g, k, t, { gain: LV.check * lv(o) * Math.max(0.6, 1 - 0.09 * (o.i || 0)) * rnd(0.88, 1.05), rate: rnd(0.95, 1.05) }); },
    flip(g, t, o) { return one(g, 'flip', t, o, LV.flip); },
    // pencil dots across a reveal: quick at first and thinning out, like the marks appearing (never an even rattle)
    dots(g, t, o) {
      if (!has('tick')) return false;
      const c = o.n || 8, n = c <= 12 ? Math.max(3, Math.min(7, c)) : Math.max(5, Math.min(8, Math.round(c / 10))), d = Math.max(0.3, (o.dur || 1) * 0.9);
      for (let i = 0; i < n; i++) { const u = i / n, at = d * (1 - Math.pow(1 - u, 1.8)) + rnd(-0.02, 0.04); clip(g, 'tick', t + Math.max(0, at), { rate: rnd(0.88, 1.15), gain: LV.dot * rnd(0.55, 1) * (1 - 0.4 * u) }); }
    },
    pop(g, t, o) { const k = take('msg', 3); if (!k) return false; clip(g, k, t, { gain: LV.pop * lv(o), rate: rnd(0.97, 1.03) }); },
    key(g, t) { const k = take('key', 4); if (!k) return false; clip(g, k, t + rnd(0, 0.025), { rate: rnd(0.96, 1.04), gain: LV.key * rnd(0.7, 1.05) }); }, // fingers are never on the frame grid
    // a number rolling up: the freewheel coasts and slows, its last click on the moment the number settles (o.dur)
    roll(g, t, o) {
      const k = take('roll', 3); if (!k) return false;
      const len = BANK[k].duration, d = Math.max(0.5, o.dur || 1.2), off = Math.max(0, len - d);
      clip(g, k, t + Math.max(0, d - len), { off, fadeIn: 0.06, gain: LV.roll * lv(o) * norm('roll', k) });
    },
    // the number settles: one counter click
    count(g, t, o) { const k = take('count', 3); if (!k) return false; clip(g, k, t, { rate: rnd(0.97, 1.03), gain: LV.count * lv(o) }); },
    stamp(g, t) { if (!has('stamp')) return false; clip(g, 'stamp', t, { gain: LV.stamp }); },
    chime(g, t, o) { // the glass, tapped twice: up a tone for O, down a tone for X
      if (!has('glass')) return false;
      const ns = o.notes || [1, 2], up = ns[1] >= ns[0];
      clip(g, 'glass', t, { gain: LV.glass }); clip(g, 'glass', t + 0.11, { rate: up ? GLASS_UP : GLASS_DOWN, gain: LV.glass * 0.9 });
    },
    // evidence / progress steps: a pencil check mark each; the step that could not be measured is only a tap of the pencil
    step(g, t, o) {
      if (o.muted) { if (!has('tap')) return false; clip(g, 'tap', t, { rate: 0.9, gain: LV.tick * 1.8 }); return; }
      return SMP.check(g, t, o);
    },
    shimmer(g, t, o) {
      if (!has('sand')) return false;
      const d = Math.min(4, o.dur || 2.6);
      clip(g, 'sand', t, { off: Math.random() * Math.max(0, BANK.sand.duration - d - 0.05), dur: d, fadeIn: d * 0.35, fadeOut: d * 0.45, gain: LV.sand });
    },
    boom(g, t, o) {
      const k = take('boom', 3); if (!k) return false;
      clip(g, k, t + rnd(0.05, 0.3), { rate: rnd(0.96, 1.04), gain: LV.boom * lv(o), lp: 6000 });
    },
    rain(g, t, o) { // finite version (sound board); the live bed is Sound.ambience
      if (!has('rain')) return false;
      clip(g, 'rain', t, { dur: o.dur || 4, fadeIn: 1, fadeOut: 1, gain: LV.rain * lv(o), loop: true });
    },
    market(g, t, o) { // finite version (sound board); the live bed is Sound.ambience
      if (!has('market')) return false;
      clip(g, 'market', t, { dur: o.dur || 5, fadeIn: 1, fadeOut: 1.2, gain: LV.market * lv(o), loop: true, off: Math.random() * 12 });
    },
    dim(g, t, o) { const n = o.down !== false ? 'off' : 'on'; if (!has(n)) return false; clip(g, n, t, { gain: LV.sw }); },
    bloom(g, t) {
      if (!has('bowl', 'sing')) return false;
      clip(g, 'bowl', t, { rate: 1.049, gain: LV.bowl * 0.7 });     // the bowl, struck one last time on D…
      clip(g, 'sing', t + 0.25, { rate: 0.909, gain: LV.sing });     // …and made to sing (rim rubbed)
    },
    paper(g, t, o) { if (!has('paper')) return false; clip(g, 'paper', t, { gain: LV.paper * lv(o) }); },
    // "제출": the submit button clicked, then the glass once
    send(g, t) {
      if (!has('click', 'glass')) return false;
      clip(g, 'click', t, { gain: LV.click }); clip(g, 'glass', t + 0.14, { gain: LV.glass * 0.85 });
    },
    // S14 views curve: the pencil draws it; its pressure (level) follows the real numbers
    plot(g, t, o) {
      if (!has('pen')) return false;
      const c = g.c, d = Math.max(0.6, Math.min(3.8, o.dur || 2)), vals = o.vals || [0, 1, 0.2, 0.8, 0.1];
      const mx = Math.max.apply(null, vals) || 1, n = 48, curve = new Float32Array(n);
      for (let k = 0; k < n; k++) { const u = (k / (n - 1)) * (vals.length - 1), i = Math.floor(u), r = u - i, v = vals[i] + ((vals[i + 1] != null ? vals[i + 1] : vals[i]) - vals[i]) * r; curve[k] = LV.chart * 1.3 * (0.3 + 0.7 * v / mx); }
      const s = c.createBufferSource(); s.buffer = BANK.pen;
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(curve[0], t + 0.05);
      e.gain.setValueCurveAtTime(curve, t + 0.06, d - 0.2); e.gain.setValueAtTime(curve[n - 1], t + d - 0.13); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(e); out(g, e, 0); s.start(t, Math.random() * Math.max(0, BANK.pen.duration - d - 0.1)); s.stop(t + d + 0.03);
    },
  };
  SYN.turn = SYN.whoosh;
  const V = {}, FALLBACK = {};
  [...new Set(Object.keys(SYN).concat(Object.keys(SMP)))].forEach(k => {
    V[k] = (g, t, o) => {
      if (SMP[k] && SMP[k](g, t, o) !== false) return;
      if (SYN[k]) { if (useSamples) FALLBACK[k] = (FALLBACK[k] || 0) + 1; SYN[k](g, t, o); }
    };
  });

  const GAP = { tick: 0.045, count: 0.2, roll: 0.5, spread: 0.3, key: 0.03, boom: 3.2, shimmer: 0.6, whoosh: 0.25, turn: 0.25, pen: 0.2, chart: 0.2, tap: 0.04, click: 0.05, stamp: 0.3,
    bloom: 2, act: 1.5, paper: 0.15, pop: 0.07, send: 0.6, plot: 0.6, write: 0.15, place: 0.08, photo: 0.2, device: 0.2, map: 0.5, mark: 0.2, bar: 0.1,
    check: 0.08, flip: 0.3, dots: 0.3 };
  // small motion sounds step aside for the big ones and never pile up on each other
  const MAJOR = { turn: 1, whoosh: 1, act: 1, stamp: 1, bloom: 1, send: 1, boom: 1, plot: 1 };
  const MINOR = { write: 1, place: 1, spread: 1, photo: 1, device: 1, map: 1, mark: 1, bar: 1, chart: 1, flip: 1, dots: 1 };

  /* ---------- live context ---------- */
  let ctx = null, g = null, lastMajor = -9, lastMinor = -9;
  const last = {};
  function setMaster(instant) {
    if (!g) return;
    const v = on ? vol * 0.62 : 0.0001, t = ctx.currentTime;
    g.master.gain.cancelScheduledValues(t);
    if (instant) g.master.gain.setValueAtTime(v, t); else { g.master.gain.setValueAtTime(g.master.gain.value, t); g.master.gain.linearRampToValueAtTime(v, t + 0.25); }
  }
  // ambience beds: a recorded loop each (rain, market); rain falls back to filtered noise with synthesized drops
  const BEDS = { rain: { lv: () => LV.rain, syn: true }, market: { lv: () => LV.market } };
  const bed = {}, bedLevel = {};
  function ensureBed(name) {
    if (!g || !BEDS[name]) return;
    const smp = useSamples && !!BANK[name], cur = bed[name];
    if (cur && cur.smp === smp) return;
    if (cur) { // swap in place (the bank finished decoding while the bed was up)
      const t = ctx.currentTime; clearTimeout(cur.drops);
      cur.e.gain.cancelScheduledValues(t); cur.e.gain.setValueAtTime(Math.max(0.0001, cur.e.gain.value), t); cur.e.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      try { cur.s.stop(t + 1.3); } catch (e) { /* noop */ }
      bed[name] = null;
    }
    if (!smp && !BEDS[name].syn) return;
    const c = ctx, s = c.createBufferSource(), e = c.createGain(); e.gain.value = 0.0001; s.loop = true;
    if (smp) { s.buffer = BANK[name]; s.connect(e); out(g, e, 0); s.start(0, Math.random() * BANK[name].duration * 0.8); bed[name] = { e, s, smp, k: BEDS[name].lv(), drops: 0 }; return; }
    s.buffer = g.noise;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    s.connect(hp); hp.connect(lp); lp.connect(e); out(g, e, 0.25); s.start();
    const me = bed[name] = { e, s, smp, k: 0.05, drops: 0 };
    const drip = () => { // sparse drops on the roof, only while the bed is up
      if (bed[name] !== me) return;
      const lvl = bedLevel[name] || 0;
      if (lvl > 0.05 && on && ctx.state === 'running') { const t = ctx.currentTime + Math.random() * 0.2; noise(g, t, 0.02, [['bandpass', 2400 + Math.random() * 4200, 5]], env(ctx, t, 0.001, 0.012, 0.04 * lvl * Math.random()), 0.3); }
      me.drops = setTimeout(drip, 60 + Math.random() * 140);
    };
    drip();
  }
  function bedTo(name, instant) {
    const b = bed[name]; if (!b) return;
    const t = ctx.currentTime, lvl = bedLevel[name] || 0, v = lvl > 0 ? b.k * lvl : 0.0001;
    b.e.gain.cancelScheduledValues(t); b.e.gain.setValueAtTime(Math.max(0.0001, b.e.gain.value), t);
    b.e.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + (instant ? 0.05 : 2.4));
  }
  const bedsUp = instant => Object.keys(bedLevel).forEach(n => { if (bedLevel[n] > 0) ensureBed(n); bedTo(n, instant); });

  const Sound = {
    get on() { return on; },
    get volume() { return vol; },
    get ready() { return !!ctx && ctx.state === 'running'; },
    /** call from any user gesture: creates / resumes the audio context (browsers require a gesture) */
    unlock() {
      if (!AC) return;
      if (!ctx && window.G?.phone && navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch (_) {}
      }
      if (!ctx) {
        try { ctx = new AC({ latencyHint: 'interactive' }); g = graph(ctx); setMaster(true); } catch (e) { ctx = null; return; }
        loadBank(ctx).then(() => bedsUp(false));
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    },
    /** play a cue now */
    cue(name, o) {
      if (!on || !ctx || ctx.state !== 'running' || !V[name]) return;
      const t = ctx.currentTime;
      if (last[name] != null && t - last[name] < (GAP[name] || 0.03)) return;
      if (MINOR[name] && (t - lastMajor < 0.5 || t - lastMinor < 0.12)) return;
      last[name] = t; if (MAJOR[name]) lastMajor = t; if (MINOR[name]) lastMinor = t;
      if (Sound.onplay) { try { Sound.onplay(name, o || {}); } catch (e) { /* test hook only */ } }
      try { V[name](g, t + 0.008, o || {}); } catch (e) { /* never let sound break the show */ }
    },
    /** cue placed inside a scene timeline: only sounds while the director is actually playing forward
        (not on seeks, back-steps, jumps or fast-forward) */
    tl(name, o) { const D = window.G && G.D; if (D && D.live && !D.ffwd) Sound.cue(name, o); },
    /** timeline callback helper: tl.call(Sound.at('stamp'), null, pos) */
    at(name, o) { return () => Sound.tl(name, o); },
    /** a looping bed under a scene (rain, market); level 0 fades it out */
    ambience(name, level, instant) {
      if (!BEDS[name]) return;
      bedLevel[name] = level || 0;
      if (!ctx) return;
      if (bedLevel[name] > 0) ensureBed(name);
      bedTo(name, instant);
    },
    toggle(v) { on = v == null ? !on : !!v; save(); if (on) Sound.unlock(); setMaster(); if (on) bedsUp(false); return on; },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); save(); setMaster(); return vol; },
    names: Object.keys(V),
    /** recorded clips decoded so far (0 when js/sfx_bank.js is missing) */
    get clips() { return Object.keys(BANK).length; },
    /** cues that had to fall back to synthesis while in 'samples' mode (should stay empty) */
    get fallbacks() { return Object.assign({}, FALLBACK); },
    /** 'samples' (recorded clips, default) or 'synth' (the synthesized fallback voices) */
    get mode() { return useSamples ? 'samples' : 'synth'; },
    setMode(m) { useSamples = m !== 'synth'; if (ctx) bedsUp(true); return Sound.mode; },
    /** resolves once the clip bank is decoded (true) or known to be unavailable (false) */
    whenLoaded() { if (!ctx) Sound.unlock(); return ctx ? loadBank(ctx) : Promise.resolve(false); },
    /** render a list of [time, name, opts] offline (sound board export / tests); resolves to an AudioBuffer */
    render(list, dur, rate) {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const c = new OAC(2, Math.ceil((rate || 44100) * dur), rate || 44100);
      return loadBank(c).then(() => {
        const og = graph(c); og.master.gain.value = vol * 0.62;
        list.forEach(([t, n, o]) => V[n](og, t, o || {}));
        return c.startRendering();
      });
    },
  };
  // decode the clip bank right away in an offline context (no user gesture needed), so the very first
  // cue after the opening key press already uses the recordings; the buffers are shared with the live context
  setTimeout(() => {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (OAC && window.SFX_BANK && !bankP) { try { loadBank(new OAC(1, 1, 44100)); } catch (e) { /* the live context will try again */ } }
  }, 0);
  // the deck starts with a key press or tap, which unlocks audio here
  ['keydown', 'pointerdown', 'touchend'].forEach(ev => addEventListener(ev, () => { if (on) Sound.unlock(); }, { capture: true, passive: true }));
  window.Sound = Sound;
})();
