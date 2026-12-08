/* sound.js — the deck's sound layer (Web Audio API). Works over file:// and fully offline.
   Material: recorded Freesound clips (all CC0), chosen with the `sound` skill and cut, cleaned and
   level-matched by presentation_src/sfx/build_sfx.py into js/sfx_bank.js (base64 MP3, ~0.8 MB).
   The bank is decoded on the first key press. If it is missing or a clip fails to decode, the
   synthesized voices below play instead, so the show never goes silent or breaks.
   Design rule: the presenter's voice comes first. Cues are short, soft and sparse; nothing loops
   under speech except a faint rain bed in the rain scenes. M toggles sound; the setting is remembered.

   Palette (one material per idea; clip ← Freesound id):
     tick    a pencil set down on paper — every beat forward (lower and softer going back)   ← 632474
     whoosh  light air, swelling in and falling away — scene change (reversed: back)          ← 701104
     pen     a slow continuous pencil stroke — the 한 줄 line being drawn                     ← 444676
     key     laptop keys (4 takes) — the IME typing in the cold open                          ← 346589
     count   a toy ratchet, click by click, rising — number count-ups                         ← 376195
     stamp   a traditional rubber stamp — "사용 불가" (S0, S12)                                ← 470710
     chime   a wine glass tapped, tuned to two notes — audience vote (O / X)                   ← 573157
     step    the same glass, one note higher per step — S19 / S18B (the unmeasured step: a dull knock ← 683031)
     shimmer sand falling — the 19,035 data points moving                                     ← 326304
     boom    real fireworks, far off (3 bursts) — S13 (follows the visual bursts)             ← 569846
     rain    light rural rain, a seamless 12 s loop — rain scenes, very low                   ← 200273
     dim     a light switch, off / on — blackout (B)                                          ← 440499 · 788643
     tap     a pencil tapped on a desk — buttons, overview, viewer                            ← 119848
     bloom   the bowl struck once more on D, then sung (rim rubbed) — the closing "감사합니다"  ← 421829 · 202004
     act     air drawn in, then a Tibetan bowl struck — act cards Ⅰ–Ⅳ (A → B → D → E)          ← 421829
     paper   an envelope slid across a desk — report / proposal pages entering                ← 444431
     pop     a soft bubble — chat messages appearing (S17)                                    ← 411462
     send    a quick lift of air, then two glass notes — "제출" (S18, 12. 8.)                   ← 701104 · 573157
     plot    the data, heard — a crystal-glass hum whose pitch follows the views curve (S14)  ← 35792
   Mix: every voice passes a gentle 2 kHz dip (−3.5 dB) so cues never sit on top of speech intelligibility.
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
  // The bank is base64 MP3 inside a script (a file:// page cannot fetch audio). It is decoded once, on the
  // first key press, into AudioBuffers shared by every context. Each voice returns false when its clip
  // is missing, and the synthesized voice above plays instead.
  const BANK = {};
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
  function reversed(c, b) { const o = c.createBuffer(1, b.length, b.sampleRate), s = b.getChannelData(0), r = o.getChannelData(0); for (let i = 0, n = s.length; i < n; i++) r[i] = s[n - 1 - i]; return o; }
  function loadBank(c) {
    if (bankP) return bankP;
    const src = window.SFX_BANK;
    if (!src || !window.atob) return (bankP = Promise.resolve(false));
    bankP = Promise.all(Object.keys(src).map(k => decode(c, b64(src[k])).then(b => { BANK[k] = trim(c, b, (META()[k] || {}).loop); }, () => {})))
      .then(() => { if (BANK.whoosh) BANK.whooshRev = reversed(c, BANK.whoosh); return Object.keys(BANK).length > 0; });
    return bankP;
  }
  const has = (...ns) => useSamples && ns.every(n => BANK[n]);
  const lv = o => (o.level != null ? o.level : 1);
  const pick = (base, n) => base + (1 + Math.floor(Math.random() * n));
  // play one clip: rate, gain, off (s into the clip), dur (s, with fades), send (reverb), lp/hp (Hz), loop
  function clip(g, name, t, o) {
    const b = BANK[name]; if (!b) return null;
    const c = g.c, s = c.createBufferSource(); s.buffer = b;
    const r = o.rate || 1; s.playbackRate.setValueAtTime(r, t);
    let n = s;
    if (o.hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; n.connect(f); n = f; }
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; n.connect(f); n = f; }
    const e = c.createGain(), pk = Math.max(0.0002, Math.min(0.8, o.gain)), off = o.off || 0;
    const d = o.dur || (b.duration - off) / r;
    if (o.loop) { s.loop = true; s.loopStart = 0; s.loopEnd = b.duration; }
    const fi = Math.min(o.fadeIn || 0, d * 0.45), fo = Math.min(o.fadeOut || 0, d * 0.5);
    if (fi) { e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(pk, t + fi); } else e.gain.setValueAtTime(pk, t);
    if (fo) { e.gain.setValueAtTime(pk, t + d - fo); e.gain.exponentialRampToValueAtTime(0.0001, t + d); }
    n.connect(e); out(g, e, o.send || 0);
    s.start(t, off); s.stop(t + d + 0.03);
    return { s, e, d };
  }
  // the glass is tuned at 894 Hz; notes are reached by playback rate
  const GLASS = 894, BOWL_ACT = [0.786, 0.882, 1.049, 1.177]; // bowl (280 Hz) → A3 B3 D4 E4, all in D major pentatonic
  // a whoosh both ways: the reversed clip swells in, the forward clip falls away
  function swoosh(g, t, swell, gain, rate, send) {
    const rv = BANK.whooshRev, w = Math.max(0.12, swell);
    clip(g, 'whooshRev', t, { off: Math.max(0, rv.duration - w * rate), rate, gain, send, fadeIn: Math.min(0.08, w * 0.3) });
    clip(g, 'whoosh', t + w, { rate, gain, send });
  }
  const LV = { // clip gains, matched by presentation_src/tools/sfx_levels.mjs to the synthesized mix the deck was tuned with
    tick: 0.065, tap: 0.042, whoosh: 0.2, pen: 0.065, key: 0.2, count: 0.057, stamp: 0.6, glass: 0.24, step: 0.2, thump: 0.08,
    sand: 0.088, boom: 0.185, rain: 0.15, sw: 0.24, bowl: 0.4, sing: 0.24, paper: 0.095, pop: 0.09, hum: 0.07,
  };
  const SMP = {
    tick(g, t, o) { if (!has('tick')) return false; clip(g, 'tick', t, { rate: o.pitch || 1, gain: LV.tick * lv(o), send: 0.08 }); },
    tap(g, t) { if (!has('tap')) return false; clip(g, 'tap', t, { gain: LV.tap, send: 0.06, lp: 7000 }); },
    whoosh(g, t, o) {
      if (!has('whoosh', 'whooshRev')) return false;
      const d = o.dur || 1.0, back = !!o.back;
      swoosh(g, t, Math.max(0.2, Math.min(0.6, d * 0.4)), LV.whoosh * lv(o), back ? 0.82 : 1, 0.3);
    },
    pen(g, t, o) {
      if (!has('pen')) return false;
      const d = Math.min(3, Math.max(0.4, o.dur || 1.2)), room = Math.max(0, Math.min(3.8, BANK.pen.duration) - d);
      clip(g, 'pen', t, { off: Math.random() * room, dur: d, fadeIn: 0.05, fadeOut: 0.14, gain: LV.pen, send: 0.12 });
      if (BANK.tick) clip(g, 'tick', t + d - 0.03, { rate: 1.2, gain: LV.tick * 0.4, send: 0.06 }); // the pencil lifts
    },
    key(g, t) { if (!has('key1')) return false; clip(g, BANK.key4 ? pick('key', 4) : 'key1', t, { rate: 0.94 + Math.random() * 0.12, gain: LV.key, send: 0.05 }); },
    count(g, t, o) { if (!has('count1')) return false; clip(g, BANK.count3 ? pick('count', 3) : 'count1', t, { rate: 0.85 + (o.p || 0) * 0.5, gain: LV.count, send: 0.04 }); },
    stamp(g, t) { if (!has('stamp')) return false; clip(g, 'stamp', t, { gain: LV.stamp, send: 0.18 }); },
    chime(g, t, o) {
      if (!has('glass')) return false;
      (o.notes || [PENTA[3], PENTA[5]]).forEach((f, i) => clip(g, 'glass', t + i * 0.11, { rate: f / GLASS, gain: LV.glass, send: 0.45 }));
    },
    step(g, t, o) {
      if (o.muted) { if (!has('thump')) return false; clip(g, 'thump', t, { rate: 0.85, gain: LV.thump, lp: 900, send: 0.2 }); return; }
      if (!has('glass')) return false;
      clip(g, 'glass', t, { rate: PENTA[(o.i || 0) + 1] / GLASS, gain: LV.step, send: 0.5 });
    },
    shimmer(g, t, o) {
      if (!has('sand')) return false;
      const d = Math.min(4, o.dur || 2.6);
      clip(g, 'sand', t, { off: Math.random() * Math.max(0, BANK.sand.duration - d - 0.05), dur: d, fadeIn: d * 0.35, fadeOut: d * 0.45, gain: LV.sand, send: 0.3 });
    },
    boom(g, t, o) {
      if (!has('boom1')) return false;
      const dist = 0.05 + Math.random() * 0.25;
      clip(g, BANK.boom3 ? pick('boom', 3) : 'boom1', t + dist, { rate: 0.92 + Math.random() * 0.12, gain: LV.boom * lv(o), lp: 6000, send: 0.55 });
    },
    rain(g, t, o) { // finite version (sound board); the live bed is Sound.ambience
      if (!has('rain')) return false;
      clip(g, 'rain', t, { dur: o.dur || 4, fadeIn: 1, fadeOut: 1, gain: LV.rain, loop: true, send: 0.2 });
    },
    dim(g, t, o) { const n = o.down !== false ? 'off' : 'on'; if (!has(n)) return false; clip(g, n, t, { gain: LV.sw, send: 0.12 }); },
    bloom(g, t) {
      if (!has('bowl', 'sing')) return false;
      clip(g, 'bowl', t, { rate: 1.049, gain: LV.bowl * 0.7, send: 0.45 });     // the bowl, struck one last time on D…
      clip(g, 'sing', t + 0.25, { rate: 0.909, gain: LV.sing, send: 0.5 });     // …and made to sing (rim rubbed), D4
    },
    act(g, t, o) {
      if (!has('bowl', 'whoosh', 'whooshRev')) return false;
      const n = Math.max(0, Math.min(3, o.n || 0)), rv = BANK.whooshRev, w = 0.45;
      clip(g, 'whooshRev', t, { off: Math.max(0, rv.duration - w), gain: LV.whoosh * 0.55, send: 0.4, fadeIn: 0.1 }); // air drawn in…
      clip(g, 'bowl', t + w, { rate: BOWL_ACT[n], gain: LV.bowl, send: 0.4 });                                        // …the bowl is struck
    },
    paper(g, t, o) { if (!has('paper')) return false; clip(g, 'paper', t, { gain: LV.paper * lv(o), send: 0.15 }); },
    pop(g, t, o) { if (!has('pop')) return false; clip(g, 'pop', t, { rate: o.pitch || 1, gain: LV.pop * lv(o), send: 0.15 }); },
    send(g, t) {
      if (!has('whoosh', 'whooshRev', 'glass')) return false;
      swoosh(g, t, 0.16, LV.whoosh * 0.6, 1.5, 0.3);
      SMP.chime(g, t + 0.24, { notes: [PENTA[4], PENTA[6]] });
    },
    plot(g, t, o) { // the views curve, heard: a crystal glass hum whose pitch follows the data (one octave)
      if (!has('hum')) return false;
      const c = g.c, d = Math.max(0.6, o.dur || 2), vals = o.vals || [0, 1, 0.2, 0.8, 0.1];
      const mx = Math.max.apply(null, vals) || 1, n = 64, curve = new Float32Array(n);
      for (let k = 0; k < n; k++) { const u = (k / (n - 1)) * (vals.length - 1), i = Math.floor(u), r = u - i, v = vals[i] + ((vals[i + 1] != null ? vals[i + 1] : vals[i]) - vals[i]) * r; curve[k] = 0.5 * Math.pow(2, v / mx); }
      const h = clip(g, 'hum', t, { dur: d + 0.3, fadeIn: 0.2, fadeOut: 0.4, gain: LV.hum, loop: true, send: 0.5 });
      h.s.playbackRate.cancelScheduledValues(t); h.s.playbackRate.setValueCurveAtTime(curve, t, d);
    },
  };
  const V = {}, FALLBACK = {};
  Object.keys(SYN).forEach(k => { V[k] = (g, t, o) => { if (!SMP[k] || SMP[k](g, t, o) === false) { if (useSamples) FALLBACK[k] = (FALLBACK[k] || 0) + 1; SYN[k](g, t, o); } }; });

  const GAP = { tick: 0.045, count: 0.07, key: 0.03, boom: 3.2, shimmer: 0.6, whoosh: 0.25, pen: 0.2, tap: 0.04, stamp: 0.3, bloom: 2, act: 1.5, paper: 0.15, pop: 0.07, send: 0.6, plot: 0.6 };

  /* ---------- live context ---------- */
  let ctx = null, g = null, rainBed = null, rainLevel = 0;
  const last = {};
  function setMaster(instant) {
    if (!g) return;
    const v = on ? vol * 0.62 : 0.0001, t = ctx.currentTime;
    g.master.gain.cancelScheduledValues(t);
    if (instant) g.master.gain.setValueAtTime(v, t); else { g.master.gain.setValueAtTime(g.master.gain.value, t); g.master.gain.linearRampToValueAtTime(v, t + 0.25); }
  }
  // rain bed: the recorded loop when the bank is in, otherwise filtered noise with synthesized drops
  function ensureRain() {
    if (!g) return;
    const smp = useSamples && !!BANK.rain;
    if (rainBed && rainBed.smp === smp) return;
    if (rainBed) { // swap in place (the bank finished decoding while the rain was up)
      const old = rainBed, t = ctx.currentTime; clearTimeout(old.drops);
      old.e.gain.cancelScheduledValues(t); old.e.gain.setValueAtTime(Math.max(0.0001, old.e.gain.value), t); old.e.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      try { old.s.stop(t + 1.3); } catch (e) { /* noop */ }
      rainBed = null;
    }
    const c = ctx, s = c.createBufferSource(), e = c.createGain(); e.gain.value = 0.0001; s.loop = true;
    if (smp) { s.buffer = BANK.rain; s.connect(e); out(g, e, 0.2); s.start(); rainBed = { e, s, smp, k: LV.rain, drops: 0 }; return; }
    s.buffer = g.noise;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    s.connect(hp); hp.connect(lp); lp.connect(e); out(g, e, 0.25); s.start();
    rainBed = { e, s, smp, k: 0.05, drops: 0 };
    const bed = rainBed, drip = () => { // sparse drops on the roof, only while the bed is up
      if (rainBed !== bed) return;
      if (rainLevel > 0.05 && on && ctx.state === 'running') { const t = ctx.currentTime + Math.random() * 0.2; noise(g, t, 0.02, [['bandpass', 2400 + Math.random() * 4200, 5]], env(ctx, t, 0.001, 0.012, 0.04 * rainLevel * Math.random()), 0.3); }
      bed.drops = setTimeout(drip, 60 + Math.random() * 140);
    };
    drip();
  }
  function rainTo(instant) {
    if (!rainBed) return;
    const t = ctx.currentTime, v = rainLevel > 0 ? rainBed.k * rainLevel : 0.0001;
    rainBed.e.gain.cancelScheduledValues(t); rainBed.e.gain.setValueAtTime(Math.max(0.0001, rainBed.e.gain.value), t);
    rainBed.e.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + (instant ? 0.05 : 2.2));
  }

  const Sound = {
    get on() { return on; },
    get volume() { return vol; },
    get ready() { return !!ctx && ctx.state === 'running'; },
    /** call from any user gesture: creates / resumes the audio context (browsers require a gesture) */
    unlock() {
      if (!AC) return;
      if (!ctx) {
        try { ctx = new AC({ latencyHint: 'interactive' }); g = graph(ctx); setMaster(true); } catch (e) { ctx = null; return; }
        loadBank(ctx).then(() => { if (rainLevel > 0) { ensureRain(); rainTo(false); } });
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    /** play a cue now */
    cue(name, o) {
      if (!on || !ctx || ctx.state !== 'running' || !V[name]) return;
      const t = ctx.currentTime;
      if (last[name] != null && t - last[name] < (GAP[name] || 0.03)) return;
      last[name] = t;
      try { V[name](g, t + 0.008, o || {}); } catch (e) { /* never let sound break the show */ }
    },
    /** cue placed inside a scene timeline: only sounds while the director is actually playing forward
        (not on seeks, back-steps, jumps or fast-forward) */
    tl(name, o) { const D = window.G && G.D; if (D && D.live && !D.ffwd) Sound.cue(name, o); },
    /** timeline callback helper: tl.call(Sound.at('stamp'), null, pos) */
    at(name, o) { return () => Sound.tl(name, o); },
    ambience(name, level, instant) {
      if (name !== 'rain') return;
      rainLevel = level || 0;
      if (!ctx) return;
      if (rainLevel > 0) ensureRain();
      rainTo(instant);
    },
    toggle(v) { on = v == null ? !on : !!v; save(); if (on) Sound.unlock(); setMaster(); if (on && rainLevel) Sound.ambience('rain', rainLevel); return on; },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); save(); setMaster(); return vol; },
    names: Object.keys(V),
    /** recorded clips decoded so far (0 until the first key press, or when js/sfx_bank.js is missing) */
    get clips() { return Object.keys(BANK).length; },
    /** cues that had to fall back to synthesis while in 'samples' mode (should stay empty) */
    get fallbacks() { return Object.assign({}, FALLBACK); },
    /** 'samples' (recorded clips, default) or 'synth' (the synthesized fallback voices) */
    get mode() { return useSamples ? 'samples' : 'synth'; },
    setMode(m) { useSamples = m !== 'synth'; if (rainLevel > 0 && ctx) { ensureRain(); rainTo(true); } return Sound.mode; },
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
