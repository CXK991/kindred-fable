/**
 * Procedural Audio-First Soundtrack & Foley Synthesizer (Zero External Dependencies)
 * Locked to 75 BPM @ 30fps => 0.80s per beat => EXACTLY 24 frames per beat!
 * Duration: 16.0 seconds (20 beats, 5 bars, 480 frames)
 *
 * Cue Map:
 * - 0.00s - 6.80s (Beats 0-8): Atmospheric dark pad + 75 BPM organic heartbeat + Karplus-Strong mythic harp
 * - 6.80s - 7.98s: Dramatic audio hush (1.18s vacuum silence) + faint crystalline tension riser
 * - 8.00s (Beat 10, Frame 240): THE SPLIT! Blade slash + porcelain crack + 48Hz sub-bass drop
 * - 9.60s - 15.20s (Beats 12-19): Warm resolving D-minor/F-major harp arpeggio + airy choir pad + temple bell at 12.80s
 */

import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 16.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);
const BPM = 75;
const BEAT_SEC = 60 / BPM; // 0.80s exact

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

// Deterministic PRNG for reproducible Foley & Karplus-Strong plucks
let seed = 20261223;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

function addSample(idx, valL, valR) {
  if (idx >= 0 && idx < TOTAL_SAMPLES) {
    left[idx] += valL;
    right[idx] += valR;
  }
}

// Karplus-Strong plucked harp / lyre note
function addHarpNote(startSec, freq, amp = 0.22, decay = 0.9965, pan = 0, durSec = 3.2) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.floor(durSec * SAMPLE_RATE);
  const period = Math.max(2, Math.round(SAMPLE_RATE / freq));
  const buf = new Float32Array(period);
  // Soft warm pluck excitation (blended noise + sine fundamental)
  for (let i = 0; i < period; i++) {
    const sine = Math.sin((2 * Math.PI * i) / period);
    buf[i] = (rand() * 0.55 + sine * 0.45) * amp;
  }
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  let ptr = 0;
  for (let i = 0; i < length; i++) {
    const nextPtr = (ptr + 1) % period;
    const sample = buf[ptr];
    // Lowpass average for authentic warm string damping
    buf[ptr] = 0.5 * (buf[ptr] + buf[nextPtr]) * decay;
    ptr = nextPtr;
    const fadeOut = i > length - 4000 ? (length - i) / 4000 : 1;
    const attack = i < 120 ? i / 120 : 1;
    const s = sample * fadeOut * attack;
    addSample(startIdx + i, s * panL, s * panR);
  }
}

// Organic heartbeat (lub-dub)
function addHeartbeat(startSec, amp = 0.35) {
  const hits = [
    { offset: 0.0, f0: 92, f1: 38, dur: 0.22, gain: 1.0 },
    { offset: 0.21, f0: 76, f1: 34, dur: 0.18, gain: 0.65 },
  ];
  for (const h of hits) {
    const startIdx = Math.floor((startSec + h.offset) * SAMPLE_RATE);
    const len = Math.floor(h.dur * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const p = i / len;
      const freq = h.f0 * Math.pow(h.f1 / h.f0, Math.min(1, p * 1.4));
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.sin(Math.min(1, p * 8) * (Math.PI / 2)) * Math.exp(-t * 16);
      const s = Math.sin(phase) * env * amp * h.gain;
      addSample(startIdx + i, s, s);
    }
  }
}

// Ethereal dark pad / cello chord
function addPadChord(startSec, endSec, freqs, amp = 0.09, attackSec = 0.8, releaseSec = 1.0) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const endIdx = Math.floor(endSec * SAMPLE_RATE);
  const total = endIdx - startIdx;
  const attSamples = Math.floor(attackSec * SAMPLE_RATE);
  const relSamples = Math.floor(releaseSec * SAMPLE_RATE);

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    let env = 1.0;
    if (i < attSamples) env = i / attSamples;
    else if (i > total - relSamples) env = Math.max(0, (total - i) / relSamples);
    // Smooth cosine curve
    env = 0.5 - 0.5 * Math.cos(env * Math.PI);

    // Subtle 75 BPM breathing LFO on the pad
    const breath = 0.85 + 0.15 * Math.sin(2 * Math.PI * (BPM / 60 / 2) * (startSec + t));

    let sL = 0;
    let sR = 0;
    for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
      const f = freqs[fIdx];
      // Slight detune for lush stereo choir/strings feel
      const v1 = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t) * 0.5;
      const v2 = Math.sin(2 * Math.PI * (f * 1.003) * t + 0.7);
      const v3 = Math.sin(2 * Math.PI * (f * 0.997) * t + 1.4);
      sL += (v1 + v2 * 0.7) / freqs.length;
      sR += (v1 + v3 * 0.7) / freqs.length;
    }
    const g = env * breath * amp;
    addSample(startIdx + i, sL * g, sR * g);
  }
}

// Crystalline tension riser right before the split
function addTensionRiser(startSec, endSec, amp = 0.08) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const endIdx = Math.floor(endSec * SAMPLE_RATE);
  const len = endIdx - startIdx;
  let phase1 = 0;
  let phase2 = 0;
  for (let i = 0; i < len; i++) {
    const p = i / len;
    const freq1 = 587.33 * (1 + 0.25 * p * p); // rising glassy shimmer
    const freq2 = 880.0 * (1 + 0.18 * p * p);
    phase1 += (2 * Math.PI * freq1) / SAMPLE_RATE;
    phase2 += (2 * Math.PI * freq2) / SAMPLE_RATE;
    const env = Math.pow(p, 2.2) * (1 - Math.max(0, (p - 0.96) / 0.04));
    const s = (Math.sin(phase1) * 0.6 + Math.sin(phase2) * 0.4) * env * amp;
    addSample(startIdx + i, s * 0.9, s * 1.1);
  }
}

// Exact Split Climax SFX: Metallic blade slash + Porcelain mask crack + 45Hz Sub-bass drop
function addSplitImpact(startSec) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);

  // 1. Sub-bass cinematic drop (1.8s)
  const subLen = Math.floor(1.9 * SAMPLE_RATE);
  let subPhase = 0;
  for (let i = 0; i < subLen; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 95 * Math.exp(-t * 3.5) + 42;
    subPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, i / 120) * Math.exp(-t * 1.9);
    const s = Math.tanh(Math.sin(subPhase) * 1.6) * env * 0.48;
    addSample(startIdx + i, s, s);
  }

  // 2. Metallic crescent-axe slash (filtered sweeping burst)
  const slashLen = Math.floor(0.45 * SAMPLE_RATE);
  let lp = 0;
  for (let i = 0; i < slashLen; i++) {
    const t = i / SAMPLE_RATE;
    const n = rand();
    lp = lp * 0.65 + n * 0.35;
    const hi = n - lp;
    const metallic =
      Math.sin(2 * Math.PI * (2450 - t * 1800) * t) * 0.4 +
      Math.sin(2 * Math.PI * (3720 - t * 2100) * t) * 0.3;
    const env = Math.min(1, i / 80) * Math.exp(-t * 11);
    const s = (hi * 0.55 + metallic * 0.45) * env * 0.42;
    addSample(startIdx + i, s * 1.05, s * 0.95);
  }

  // 3. Porcelain mask fracture shards (3 staggered resonant crack chimes)
  const shards = [
    { off: 0.02, f: 1980, pan: -0.45, amp: 0.2 },
    { off: 0.07, f: 2640, pan: 0.5, amp: 0.16 },
    { off: 0.13, f: 1480, pan: -0.2, amp: 0.14 },
  ];
  for (const sh of shards) {
    const idx = Math.floor((startSec + sh.off) * SAMPLE_RATE);
    const sLen = Math.floor(0.55 * SAMPLE_RATE);
    const panL = Math.cos(((sh.pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((sh.pan + 1) * Math.PI) / 4);
    for (let i = 0; i < sLen; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, i / 30) * Math.exp(-t * 9.5);
      const tone =
        Math.sin(2 * Math.PI * sh.f * t) +
        0.5 * Math.sin(2 * Math.PI * sh.f * 1.62 * t) +
        0.25 * rand() * Math.exp(-t * 35);
      const v = tone * env * sh.amp;
      addSample(idx + i, v * panL, v * panR);
    }
  }
}

// Resonant mythic temple bell / chime
function addBellChime(startSec, fundamental = 587.33, amp = 0.22) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(3.4 * SAMPLE_RATE);
  const partials = [
    { mult: 1.0, g: 1.0, dec: 1.1 },
    { mult: 2.0, g: 0.5, dec: 1.8 },
    { mult: 2.756, g: 0.32, dec: 2.4 },
    { mult: 4.07, g: 0.18, dec: 3.5 },
  ];
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const att = Math.min(1, i / 100);
    let sL = 0;
    let sR = 0;
    for (const p of partials) {
      const env = Math.exp(-t * p.dec);
      sL += Math.sin(2 * Math.PI * fundamental * p.mult * t) * p.g * env;
      sR += Math.sin(2 * Math.PI * fundamental * p.mult * 1.0015 * t) * p.g * env;
    }
    addSample(startIdx + i, sL * att * amp * 0.6, sR * att * amp * 0.6);
  }
}

// Soft desert/void breath wind background
function addAmbientWind() {
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    // Duck wind during the dramatic 6.8-7.98s hush
    let duck = 1.0;
    if (t >= 6.7 && t < 7.98) {
      duck = Math.max(0.08, 1 - (t - 6.7) * 2.5);
    }
    const n = rand();
    lp1 = lp1 * 0.985 + n * 0.015;
    lp2 = lp2 * 0.992 + lp1 * 0.008;
    const swell = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.18 * t);
    const fadeEnds = Math.min(1, t / 0.8) * Math.min(1, (DURATION_SEC - t) / 1.0);
    const v = lp2 * 0.18 * (0.4 + 0.6 * swell) * duck * fadeEnds;
    addSample(i, v, v * 0.95);
  }
}

// === COMPOSE THE 16-SECOND (20-BEAT) SCORE ===
// Key: D Minor (D3=146.83, F3=174.61, A3=220, C4=261.63, D4=293.66, E4=329.63, F4=349.23, A4=440, C5=523.25, D5=587.33)
addAmbientWind();

// Bar 1 & 2 (0.0s - 6.7s): Solitude — Dark Pad + 75 BPM Heartbeat + Sparse Lonely Harp
addPadChord(0.0, 6.75, [73.42, 146.83, 220.0, 349.23], 0.11, 0.9, 0.55);

for (let b = 0; b <= 8; b++) {
  // Steady hypnotic heartbeat on beats 0..7, beat 8 is final slow thump before hush
  addHeartbeat(b * BEAT_SEC, b === 8 ? 0.42 : 0.30);
}

// Sparse mournful harp motifs locked to beats
const part1Harp = [
  { beat: 0.0, f: 293.66, pan: -0.3, a: 0.24 }, // D4
  { beat: 1.5, f: 440.0, pan: 0.25, a: 0.20 },  // A4
  { beat: 2.0, f: 349.23, pan: -0.15, a: 0.22 }, // F4
  { beat: 3.5, f: 329.63, pan: 0.3, a: 0.18 },  // E4
  { beat: 4.0, f: 293.66, pan: -0.35, a: 0.25 }, // D4
  { beat: 5.0, f: 523.25, pan: 0.35, a: 0.20 }, // C5
  { beat: 6.0, f: 440.0, pan: -0.2, a: 0.23 },  // A4
  { beat: 7.0, f: 349.23, pan: 0.15, a: 0.20 }, // F4
  { beat: 8.0, f: 293.66, pan: 0.0, a: 0.24 },  // D4 (into silence)
];
for (const n of part1Harp) {
  addHarpNote(n.beat * BEAT_SEC, n.f, n.a, 0.9968, n.pan, 2.8);
}

// 6.85s - 7.98s: Vacuum Hush + Glassy Riser (Builds goosebumps!)
addTensionRiser(6.95, 7.98, 0.11);

// 8.00s (Beat 10, Frame 240): THE SPLIT CLIMAX!
addSplitImpact(10 * BEAT_SEC);
addHarpNote(10 * BEAT_SEC, 146.83, 0.34, 0.9975, 0, 3.6); // Deep D3 resonant pluck

// Bar 4 & 5 (9.60s - 15.80s): Twin Orbit — Warm Resolving Pad + Rhythmic Twin Harp Arpeggio
addPadChord(8.15, 15.9, [116.54, 174.61, 220.0, 293.66, 349.23], 0.12, 1.1, 1.4); // BbMaj7 -> warm, bittersweet!

// Rhythmic twin heartbeat (softer, harmonious) on beats 12..17
for (let b = 12; b <= 17; b++) {
  addHeartbeat(b * BEAT_SEC, 0.22);
}

// Alternating left (Lamb) & right (Wolf) stereo harp arpeggio every half-beat!
const part2Harp = [
  { beat: 10.5, f: 440.0, pan: -0.55 },
  { beat: 11.0, f: 523.25, pan: 0.55 },
  { beat: 11.5, f: 587.33, pan: -0.55 },
  { beat: 12.0, f: 349.23, pan: -0.5 },
  { beat: 12.5, f: 440.0, pan: 0.5 },
  { beat: 13.0, f: 523.25, pan: -0.5 },
  { beat: 13.5, f: 587.33, pan: 0.5 },
  { beat: 14.0, f: 659.25, pan: -0.45 },
  { beat: 14.5, f: 587.33, pan: 0.45 },
  { beat: 15.0, f: 523.25, pan: -0.45 },
  { beat: 15.5, f: 440.0, pan: 0.45 },
  { beat: 16.0, f: 587.33, pan: 0.0 }, // Title reveal D5
];
for (const n of part2Harp) {
  addHarpNote(n.beat * BEAT_SEC, n.f, 0.21, 0.997, n.pan, 2.8);
}

// Beat 16 (12.80s, Frame 384): Resonant mythic bell chime on Title Card reveal
addBellChime(16 * BEAT_SEC, 587.33, 0.26);
addBellChime(16 * BEAT_SEC + 0.04, 293.66, 0.18);

// Simple gentle Schroeder-style stereo feedback delay for cinematic room space
const delayL = Math.floor(0.24 * SAMPLE_RATE);
const delayR = Math.floor(0.31 * SAMPLE_RATE);
for (let i = Math.max(delayL, delayR); i < TOTAL_SAMPLES; i++) {
  left[i] += right[i - delayL] * 0.26;
  right[i] += left[i - delayR] * 0.24;
}

// Soft master limiter & normalize to -1.2 dBFS
let peak = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  left[i] = Math.tanh(left[i] * 1.15);
  right[i] = Math.tanh(right[i] * 1.15);
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const norm = peak > 0 ? 0.87 / peak : 1;

// Encode 16-bit PCM Stereo WAV
const dataSize = TOTAL_SAMPLES * 4; // 2 channels * 2 bytes
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + dataSize, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16); // PCM chunk size
header.writeUInt16LE(1, 20);  // PCM format
header.writeUInt16LE(2, 22);  // Stereo
header.writeUInt32LE(SAMPLE_RATE, 24);
header.writeUInt32LE(SAMPLE_RATE * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(dataSize, 40);

const pcm = Buffer.alloc(dataSize);
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const sL = Math.max(-1, Math.min(1, left[i] * norm));
  const sR = Math.max(-1, Math.min(1, right[i] * norm));
  pcm.writeInt16LE(Math.round(sL * 32767), i * 4);
  pcm.writeInt16LE(Math.round(sR * 32767), i * 4 + 2);
}

const outDir = path.resolve("public");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "soundtrack.wav");
fs.writeFileSync(outPath, Buffer.concat([header, pcm]));
console.log(`Generated ${outPath} (${(pcm.length / 1024 / 1024).toFixed(2)} MB, ${DURATION_SEC}s @ ${BPM} BPM)`);
