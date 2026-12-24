/**
 * EP01《双生之灵》Full 2m30s (150.0s) Sound-First Soundtrack & Foley Synthesizer
 * Locked to 75 BPM (0.80s/beat = 24 frames @ 30fps, total 4500 frames)
 * Zero external dependencies — deterministic studio stereo 44.1kHz WAV.
 */

import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DUR = 150.0;
const TOTAL = Math.floor(SR * DUR);
const BPM = 75;
const BEAT = 60 / BPM; // 0.80s exact

const L = new Float32Array(TOTAL);
const R = new Float32Array(TOTAL);

let seed = 20261224;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

function add(i, l, r) {
  if (i >= 0 && i < TOTAL) {
    L[i] += l;
    R[i] += r;
  }
}

// Karplus-Strong plucked harp
function harp(t0, freq, amp = 0.2, decay = 0.9966, pan = 0, dur = 3.0) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const per = Math.max(2, Math.round(SR / freq));
  const buf = new Float32Array(per);
  for (let i = 0; i < per; i++) {
    buf[i] = (rand() * 0.5 + Math.sin((2 * Math.PI * i) / per) * 0.5) * amp;
  }
  const pL = Math.cos(((pan + 1) * Math.PI) / 4);
  const pR = Math.sin(((pan + 1) * Math.PI) / 4);
  let p = 0;
  for (let i = 0; i < len; i++) {
    const np = (p + 1) % per;
    const v = buf[p];
    buf[p] = 0.5 * (buf[p] + buf[np]) * decay;
    p = np;
    const env = (i < 110 ? i / 110 : 1) * (i > len - 3600 ? (len - i) / 3600 : 1);
    add(i0 + i, v * env * pL, v * env * pR);
  }
}

// Delicate music-box tine (for Act 4 Lamb & Wolf dialogue)
function musicBox(t0, freq, amp = 0.16, pan = 0, dur = 2.4) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const pL = Math.cos(((pan + 1) * Math.PI) / 4);
  const pR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = Math.min(1, i / 45);
    const v =
      (Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2.1) +
        0.35 * Math.sin(2 * Math.PI * freq * 2.0 * t) * Math.exp(-t * 4.2) +
        0.18 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t * 7.5)) *
      att *
      amp;
    add(i0 + i, v * pL, v * pR);
  }
}

// Organic heartbeat (lub-dub)
function heartbeat(t0, amp = 0.3) {
  const hits = [
    { off: 0.0, f0: 90, f1: 38, dur: 0.22, g: 1.0 },
    { off: 0.21, f0: 74, f1: 34, dur: 0.18, g: 0.62 },
  ];
  for (const h of hits) {
    const i0 = Math.floor((t0 + h.off) * SR);
    const len = Math.floor(h.dur * SR);
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const p = i / len;
      ph += (2 * Math.PI * (h.f0 * Math.pow(h.f1 / h.f0, Math.min(1, p * 1.4)))) / SR;
      const v = Math.sin(ph) * Math.sin(Math.min(1, p * 8) * (Math.PI / 2)) * Math.exp(-t * 16) * amp * h.g;
      add(i0 + i, v, v);
    }
  }
}

// Deep cello / dark string pad
function pad(t0, t1, freqs, amp = 0.1, attSec = 1.2, relSec = 1.4, breathHz = BPM / 120) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor((t1 - t0) * SR);
  const att = Math.floor(attSec * SR);
  const rel = Math.floor(relSec * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let e = i < att ? i / att : i > len - rel ? Math.max(0, (len - i) / rel) : 1;
    e = 0.5 - 0.5 * Math.cos(e * Math.PI);
    const br = 0.86 + 0.14 * Math.sin(2 * Math.PI * breathHz * (t0 + t));
    let sl = 0;
    let sr = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      const base = Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(2 * Math.PI * f * 2 * t);
      sl += (base + 0.6 * Math.sin(2 * Math.PI * f * 1.003 * t + 0.6)) / freqs.length;
      sr += (base + 0.6 * Math.sin(2 * Math.PI * f * 0.997 * t + 1.3)) / freqs.length;
    }
    const g = e * br * amp;
    add(i0 + i, sl * g, sr * g);
  }
}

// Foley 1: Wooden shutter slam (clack)
function woodSlam(t0, pan = 0, amp = 0.34) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.24 * SR);
  const pL = Math.cos(((pan + 1) * Math.PI) / 4);
  const pR = Math.sin(((pan + 1) * Math.PI) / 4);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rand();
    lp = lp * 0.72 + n * 0.28;
    const wood = Math.sin(2 * Math.PI * 210 * t) * Math.exp(-t * 32) + 0.55 * Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t * 45);
    const snap = (n - lp) * Math.exp(-t * 55) * 0.65;
    const v = (wood * 0.7 + snap) * amp;
    add(i0 + i, v * pL, v * pR);
  }
}

// Foley 2: Fleeing wings / scatter rustle
function wingScatter(t0, amp = 0.22) {
  for (let w = 0; w < 6; w++) {
    const start = t0 + w * 0.16;
    const i0 = Math.floor(start * SR);
    const len = Math.floor(0.22 * SR);
    const pan = (w % 2 === 0 ? -1 : 1) * (0.3 + w * 0.1);
    const pL = Math.cos(((pan + 1) * Math.PI) / 4);
    const pR = Math.sin(((pan + 1) * Math.PI) / 4);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const n = rand();
      lp = lp * 0.8 + n * 0.2;
      const env = Math.sin(p * Math.PI) * (1 - w * 0.1);
      const v = (n - lp) * env * amp;
      add(i0 + i, v * pL, v * pR);
    }
  }
}

// Foley 3: Glassy tension riser before Split
function riser(t0, t1, amp = 0.11) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor((t1 - t0) * SR);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < len; i++) {
    const p = i / len;
    p1 += (2 * Math.PI * 587.33 * (1 + 0.28 * p * p)) / SR;
    p2 += (2 * Math.PI * 880 * (1 + 0.2 * p * p)) / SR;
    const env = Math.pow(p, 2.3) * (1 - Math.max(0, (p - 0.96) / 0.04));
    const v = (Math.sin(p1) * 0.6 + Math.sin(p2) * 0.4) * env * amp;
    add(i0 + i, v * 0.9, v * 1.1);
  }
}

// Foley 4: THE SPLIT CLIMAX (Blade slash + Porcelain crack + Sub-bass drop)
function splitImpact(t0) {
  const i0 = Math.floor(t0 * SR);
  let subP = 0;
  let lp = 0;
  for (let i = 0; i < Math.floor(2.0 * SR); i++) {
    const t = i / SR;
    subP += (2 * Math.PI * (98 * Math.exp(-t * 3.4) + 42)) / SR;
    const sub = Math.tanh(Math.sin(subP) * 1.65) * Math.min(1, i / 100) * Math.exp(-t * 1.8) * 0.5;
    let sl = 0;
    if (t < 0.46) {
      const n = rand();
      lp = lp * 0.64 + n * 0.36;
      const met = Math.sin(2 * Math.PI * (2450 - t * 1800) * t) * 0.42 + Math.sin(2 * Math.PI * (3680 - t * 2100) * t) * 0.28;
      sl = ((n - lp) * 0.5 + met) * Math.min(1, i / 70) * Math.exp(-t * 10.5) * 0.44;
    }
    add(i0 + i, sub + sl * 1.05, sub + sl * 0.95);
  }
  const shards = [
    { off: 0.02, f: 1980, pan: -0.5, a: 0.2 },
    { off: 0.07, f: 2660, pan: 0.55, a: 0.16 },
    { off: 0.14, f: 1490, pan: -0.25, a: 0.14 },
  ];
  for (const s of shards) {
    const idx = Math.floor((t0 + s.off) * SR);
    const len = Math.floor(0.55 * SR);
    const pL = Math.cos(((s.pan + 1) * Math.PI) / 4);
    const pR = Math.sin(((s.pan + 1) * Math.PI) / 4);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const v = (Math.sin(2 * Math.PI * s.f * t) + 0.45 * Math.sin(2 * Math.PI * s.f * 1.62 * t)) * Math.exp(-t * 9.5) * s.a;
      add(idx + i, v * pL, v * pR);
    }
  }
}

// Foley 5: Lamb bowstring draw + luminous silky arrow flight (left -> right pan!)
function lambArrow(tDraw, tRelease) {
  // Subtle wooden bowstring creak
  const iDraw = Math.floor(tDraw * SR);
  const dLen = Math.floor(1.4 * SR);
  for (let i = 0; i < dLen; i++) {
    const t = i / SR;
    const p = i / dLen;
    const f = 140 + p * 95 + Math.sin(t * 28) * 8;
    const v = Math.sin(2 * Math.PI * f * t) * Math.sin(p * Math.PI) * 0.06;
    add(iDraw + i, v * 0.85, v * 0.35);
  }
  // Silky sweeping arrow whoosh + harmonic sparkle panning L -> R
  const iRel = Math.floor(tRelease * SR);
  const rLen = Math.floor(1.25 * SR);
  let lp = 0;
  for (let i = 0; i < rLen; i++) {
    const t = i / SR;
    const p = i / rLen;
    const n = rand();
    lp = lp * 0.82 + n * 0.18;
    const whoosh = (n - lp) * Math.sin(Math.pow(p, 0.7) * Math.PI) * 0.24;
    const shimmer = Math.sin(2 * Math.PI * (1174.66 - p * 320) * t) * Math.exp(-t * 3.8) * 0.13;
    const pan = -0.85 + p * 1.7;
    const pL = Math.cos(((pan + 1) * Math.PI) / 4);
    const pR = Math.sin(((pan + 1) * Math.PI) / 4);
    add(iRel + i, (whoosh + shimmer) * pL, (whoosh + shimmer) * pR);
  }
}

// Foley 6: Wolf double-time war drum hit + spectral low growl
function warDrum(t0, amp = 0.36, accent = false) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.32 * SR);
  let ph = 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = (accent ? 135 : 108) * Math.exp(-t * 14) + 46;
    ph += (2 * Math.PI * f) / SR;
    const n = rand();
    lp = lp * 0.7 + n * 0.3;
    const skin = (n - lp) * Math.exp(-t * 40) * 0.35;
    const body = Math.tanh(Math.sin(ph) * 1.5) * Math.exp(-t * 11);
    const v = (body * 0.85 + skin) * amp * (accent ? 1.2 : 0.85);
    add(i0 + i, v, v);
  }
}

function wolfGrowl(t0, dur = 1.6, amp = 0.16) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const p = i / len;
    const env = Math.sin(p * Math.PI);
    const n = rand();
    lp = lp * 0.94 + n * 0.06;
    const rumble = Math.sin(2 * Math.PI * (64 + Math.sin(t * 22) * 9) * t) + 0.5 * Math.sin(2 * Math.PI * 128 * t);
    const v = (rumble * 0.55 + lp * 1.8) * env * amp;
    add(i0 + i, v * 0.6, v * 1.1);
  }
}

// Foley 7: Resonant mythic temple bell
function bell(t0, freq = 587.33, amp = 0.24) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(3.8 * SR);
  const parts = [
    { m: 1.0, g: 1.0, d: 0.95 },
    { m: 2.0, g: 0.48, d: 1.6 },
    { m: 2.756, g: 0.3, d: 2.2 },
    { m: 4.07, g: 0.15, d: 3.1 },
  ];
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = Math.min(1, i / 95);
    let sl = 0;
    let sr = 0;
    for (const pt of parts) {
      const e = Math.exp(-t * pt.d);
      sl += Math.sin(2 * Math.PI * freq * pt.m * t) * pt.g * e;
      sr += Math.sin(2 * Math.PI * freq * pt.m * 1.0014 * t) * pt.g * e;
    }
    add(i0 + i, sl * att * amp * 0.58, sr * att * amp * 0.58);
  }
}

// Ambient void wind with automatic ducking during BOTH vacuum silences!
function ambientWind() {
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < TOTAL; i++) {
    const t = i / SR;
    let duck = 1.0;
    // Vacuum silence #1: 39.6s - 43.95s
    if (t >= 39.4 && t < 43.95) duck = Math.max(0.04, 1 - (t - 39.4) * 2.4);
    // Vacuum silence #2: 128.3s - 131.9s
    if (t >= 128.2 && t < 131.9) duck = Math.max(0.03, 1 - (t - 128.2) * 3.0);
    const n = rand();
    lp1 = lp1 * 0.986 + n * 0.014;
    lp2 = lp2 * 0.992 + lp1 * 0.008;
    const swell = 0.45 + 0.55 * Math.sin(2 * Math.PI * 0.12 * t);
    const ends = Math.min(1, t / 1.2) * Math.min(1, (DUR - t) / 1.8);
    const v = lp2 * 0.16 * swell * duck * ends;
    add(i, v, v * 0.94);
  }
}

// =========================================================================
// COMPOSE FULL 150-SECOND (2:30) SCORE LOCKED TO 75 BPM
// =========================================================================
ambientWind();

// --- ACT 1 (0.0s - 28.0s): Solitary Pale Man ---
harp(0.2, 146.83, 0.25, 0.9974, 0, 3.8); // Lonely opening D3
pad(0.0, 28.2, [73.42, 146.83, 220.0], 0.095, 1.5, 1.2);
heartbeat(3.2, 0.36); // Accent on "连死神，也会怕孤单"

for (let t = 6.4; t <= 27.2; t += BEAT) {
  heartbeat(t, 0.24);
}
// Lonely D-minor harp ostinato
const act1Notes = [293.66, 440.0, 349.23, 329.63, 293.66, 523.25, 440.0, 349.23];
for (let k = 0; k < 14; k++) {
  const t = 6.4 + k * BEAT * 1.5;
  if (t < 27.2) harp(t, act1Notes[k % act1Notes.length], 0.18, 0.9968, k % 2 === 0 ? -0.3 : 0.3);
}
// 3 Wooden Window Slams on exact beats! (17.6s, 18.4s, 19.2s)
woodSlam(17.6, -0.55, 0.38);
woodSlam(18.4, 0.0, 0.42);
woodSlam(19.2, 0.55, 0.44);
// Fleeing birds & deer scatter at 22.0s
wingScatter(22.0, 0.24);

// --- ACT 2 (28.0s - 58.4s): Centuries of Cold -> Hush -> THE SPLIT ---
pad(28.0, 39.5, [73.42, 110.0, 174.61, 220.0], 0.1, 1.0, 0.6);
bell(28.6, 293.66, 0.16);
for (let t = 28.8; t <= 38.4; t += BEAT * 2) {
  heartbeat(t, t >= 36.8 ? 0.36 : 0.24);
}
harp(32.0, 440.0, 0.18, 0.997, -0.4, 3.4);
harp(34.4, 349.23, 0.16, 0.997, 0.4, 3.4);
harp(36.8, 293.66, 0.2, 0.997, 0.0, 2.6);

// ★ VACUUM SILENCE #1 (39.6s - 43.98s) + Rising Shimmer ★
riser(40.2, 43.96, 0.13);

// ★ BEAT 55 (44.0s EXACT): THE SPLIT CLIMAX! ★
splitImpact(44.0);
harp(44.0, 146.83, 0.34, 0.9975, 0, 3.8);

// Warm resolving BbMaj7 pad after split
pad(44.4, 58.4, [116.54, 174.61, 220.0, 293.66, 349.23], 0.115, 1.4, 1.0);
const twinArp = [349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23, 440.0];
for (let k = 0; k < 24; k++) {
  const t = 45.6 + k * (BEAT * 0.5);
  if (t < 58.0) harp(t, twinArp[k % twinArp.length], 0.18, 0.997, k % 2 === 0 ? -0.55 : 0.55, 2.5);
}

// --- ACT 3 (58.4s - 102.4s): Lamb's Mercy Arrow & Wolf's Double-Time Hunt ---
// Part 3A: Lamb (58.4s - 76.8s)
pad(58.4, 76.8, [130.81, 174.61, 220.0, 329.63], 0.1, 1.0, 0.9); // Ethereal Fmaj7/C
for (let k = 0; k < 18; k++) {
  const t = 59.2 + k * BEAT;
  if (t < 75.6) harp(t, [523.25, 587.33, 659.25, 523.25, 440.0, 587.33][k % 6], 0.16, 0.9972, -0.4, 2.8);
}
// Bowstring draw (72.0s) & luminous arrow flight (74.0s)
lambArrow(72.0, 74.0);
bell(74.8, 880.0, 0.14);

// Part 3B: Transition & Wolf Double-Time Hunt (76.8s - 102.4s)
pad(76.8, 102.0, [73.42, 110.0, 146.83, 155.56], 0.11, 0.8, 1.2); // Tense D-phrygian dark tension
// Rising low drum build (78.4s - 84.8s)
for (let t = 78.4; t < 84.8; t += BEAT) {
  warDrum(t, 0.24, false);
}
wolfGrowl(84.4, 1.8, 0.18);
// ★ DOUBLE-TIME 150 BPM WAR DRUMS (85.6s - 97.6s, every 0.40s!) ★
let stepIdx = 0;
for (let t = 85.6; t < 97.6; t += BEAT * 0.5) {
  warDrum(t, 0.34, stepIdx % 4 === 0);
  if (stepIdx % 2 === 0) harp(t, stepIdx % 4 === 0 ? 146.83 : 155.56, 0.19, 0.994, stepIdx % 4 === 0 ? 0.5 : -0.5, 1.2);
  stepIdx++;
}
wolfGrowl(90.8, 1.5, 0.15);
// Resolve on "永不分离" (98.0s)
warDrum(98.0, 0.4, true);
bell(98.0, 293.66, 0.2);

// --- ACT 4 (102.4s - 137.0s): Music-Box Dialogue & Heartbreak Twist ---
pad(102.4, 128.2, [116.54, 146.83, 220.0], 0.075, 1.5, 0.6);
// Delicate stereo music box notes matching Wolf (right) & Lamb (left) dialogue!
const mbSeq = [
  [103.2, 587.33, 0], [104.8, 523.25, -0.3], [106.4, 440.0, 0.3],
  [107.4, 523.25, 0.6], [108.6, 587.33, 0.6], // Wolf asks
  [111.0, 440.0, -0.4], [112.6, 523.25, -0.4],
  [115.0, 587.33, -0.6], [116.2, 659.25, -0.6], [117.4, 587.33, -0.6], // Lamb story
  [119.0, 523.25, 0.6], // Wolf: lonely?
  [121.2, 440.0, -0.6], // Lamb: yes
  [123.4, 587.33, 0.6], [124.6, 523.25, 0.6], // Wolf: why split?
  [126.2, 440.0, -0.5], [127.2, 587.33, 0.0], // Lamb: always have a friend
];
for (const [t, f, pan] of mbSeq) musicBox(t, f, 0.17, pan, 2.5);

// ★ VACUUM SILENCE #2 (128.4s - 131.9s) — ONE SOLEMN HEARTBEAT AT 129.0s ★
heartbeat(129.0, 0.44);

// ★ CLIMAX 2 (132.0s): Deep sorrowful cello & warm resolving harp for the twist & epilogue ★
pad(132.0, 149.5, [73.42, 116.54, 174.61, 220.0, 293.66], 0.135, 1.4, 2.5);
harp(132.0, 146.83, 0.28, 0.9975, 0, 3.8);
harp(133.6, 220.0, 0.22, 0.9972, -0.4, 3.5);
harp(135.2, 293.66, 0.22, 0.9972, 0.4, 3.5);
harp(137.6, 349.23, 0.2, 0.9972, -0.45, 3.2);
harp(139.2, 440.0, 0.2, 0.9972, 0.45, 3.2);
harp(141.6, 523.25, 0.2, 0.9972, -0.35, 3.2);
harp(143.2, 587.33, 0.22, 0.9974, 0.35, 3.5);

// --- EPILOGUE TITLE BELL (146.0s) ---
bell(146.0, 587.33, 0.26);
bell(146.05, 293.66, 0.18);

// Gentle stereo hall delay for lush cinematic depth
const dL = Math.floor(0.24 * SR);
const dR = Math.floor(0.32 * SR);
for (let i = Math.max(dL, dR); i < TOTAL; i++) {
  L[i] += R[i - dL] * 0.24;
  R[i] += L[i - dR] * 0.22;
}

// Soft limiter + normalize to -1.2 dBFS
let peak = 0;
for (let i = 0; i < TOTAL; i++) {
  L[i] = Math.tanh(L[i] * 1.15);
  R[i] = Math.tanh(R[i] * 1.15);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = peak > 0 ? 0.87 / peak : 1;

const dataSize = TOTAL * 4;
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + dataSize, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(dataSize, 40);

const pcm = Buffer.alloc(dataSize);
for (let i = 0; i < TOTAL; i++) {
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), i * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), i * 4 + 2);
}

const outPath = path.resolve("public", "ep01-soundtrack.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.concat([header, pcm]));
console.log(`Generated ${outPath} (${(pcm.length / 1024 / 1024).toFixed(2)} MB, ${DUR}s @ ${BPM} BPM)`);
