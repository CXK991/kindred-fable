/**
 * Reusable Rhythm & Procedural Motion Engine for 2D Fable Code-Animations
 * Locked to 75 BPM @ 30fps => 0.80s/beat => 24 frames/beat exactly.
 */

export const FPS = 30;
export const BPM = 75;
export const FRAMES_PER_BEAT = (60 / BPM) * FPS; // 24 frames exact
export const DURATION_FRAMES = FRAMES_PER_BEAT * 20; // 480 frames = 16.0 seconds
export const SPLIT_FRAME = FRAMES_PER_BEAT * 10; // Frame 240 (8.00s) exact climax!

/** Returns 0..1 progress within the current beat */
export function getBeatPhase(frame: number): number {
  return (frame % FRAMES_PER_BEAT) / FRAMES_PER_BEAT;
}

/**
 * Organic "lub-dub" heartbeat pulse synced to BPM.
 * Returns 0..1 envelope peaking sharply on beat onset and softly 0.21s later.
 */
export function getHeartbeatPulse(frame: number, active = true): number {
  if (!active) return 0;
  const p = getBeatPhase(frame);
  const lub = Math.exp(-Math.pow(p / 0.11, 2));
  const dub = 0.58 * Math.exp(-Math.pow((p - 0.27) / 0.09, 2));
  return Math.min(1, lub + dub);
}

/** Smooth continuous breathing wave synchronized to bars (1 bar = 4 beats = 96 frames) */
export function getBreath(frame: number, cyclesPerBar = 1): number {
  const barFrames = FRAMES_PER_BEAT * 4;
  return 0.5 + 0.5 * Math.sin((frame / barFrames) * Math.PI * 2 * cyclesPerBar);
}

/**
 * Posterize Time helper for hand-drawn 2D storybook "Boiling Line" feel.
 * Outputs a stepped frame index at targetFps (e.g. 10fps) while camera remains 30fps smooth!
 */
export function getBoilStep(frame: number, targetFps = 10): number {
  const stepFrames = Math.max(1, Math.round(FPS / targetFps));
  return Math.floor(frame / stepFrames);
}

/** Deterministic damped camera shake for beat-drop impacts */
export function getCameraShake(
  frame: number,
  impactFrame: number,
  duration = 14,
  intensity = 18
): { x: number; y: number; rot: number } {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > duration) return { x: 0, y: 0, rot: 0 };
  const decay = Math.pow(1 - dt / duration, 2.2);
  const x = Math.sin(dt * 3.7) * intensity * decay;
  const y = Math.cos(dt * 4.9) * intensity * 0.7 * decay;
  const rot = Math.sin(dt * 2.9) * 1.4 * decay;
  return { x, y, rot };
}

/** Deterministic pseudo-random helper in [0, 1) */
export function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
