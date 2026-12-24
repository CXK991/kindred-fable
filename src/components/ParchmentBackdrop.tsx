import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  getBoilStep,
  getBreath,
  getHeartbeatPulse,
  seeded,
  SPLIT_FRAME,
} from "../lib/rhythm";

interface ParchmentBackdropProps {
  width: number;
  height: number;
}

const MOTES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  x: seeded(i * 11 + 1),
  y: seeded(i * 17 + 3),
  r: 1.4 + seeded(i * 23 + 5) * 2.8,
  speed: 0.35 + seeded(i * 31 + 7) * 0.85,
  phase: seeded(i * 41 + 9) * Math.PI * 2,
  warm: i % 3 === 0,
}));

export const ParchmentBackdrop: React.FC<ParchmentBackdropProps> = ({
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const boilStep = getBoilStep(frame, 8);
  const breath = getBreath(frame, 1);

  // Heartbeat pauses during the 1.1s hush right before the split (frames 204..239)
  const inHush = frame >= 204 && frame < SPLIT_FRAME;
  const pulse = getHeartbeatPulse(frame, !inHush && frame < 440);

  // Subtle ambient palette shift: cold obsidian solitude -> warm bittersweet twilight after split
  const postSplitMix = interpolate(frame, [SPLIT_FRAME, SPLIT_FRAME + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dramatic flash right on Beat 10 (Frame 240)
  const impactFlash = interpolate(
    frame,
    [SPLIT_FRAME - 1, SPLIT_FRAME, SPLIT_FRAME + 12],
    [0, 0.72, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Darken during vacuum hush for tension
  const hushDim = interpolate(
    frame,
    [198, 214, SPLIT_FRAME - 1, SPLIT_FRAME + 2],
    [0, 0.45, 0.55, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cx = width / 2;
  const cy = height * 0.44;
  const minDim = Math.min(width, height);
  const ringScale = 1 + pulse * 0.025 + breath * 0.015;
  const outerRot = frame * 0.14;
  const innerRot = -frame * 0.22;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <radialGradient id="bgSolitude" cx="50%" cy="44%" r="68%">
          <stop offset="0%" stopColor="#23202E" />
          <stop offset="55%" stopColor="#12101A" />
          <stop offset="100%" stopColor="#08070C" />
        </radialGradient>
        <radialGradient id="bgTwin" cx="50%" cy="44%" r="68%">
          <stop offset="0%" stopColor="#212C33" />
          <stop offset="52%" stopColor="#161420" />
          <stop offset="100%" stopColor="#09080D" />
        </radialGradient>
        <radialGradient id="haloPulse" cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={postSplitMix > 0.5 ? "#9CE5DC" : "#E8DEC8"}
            stopOpacity={0.14 + pulse * 0.09}
          />
          <stop offset="65%" stopColor="#D98A4E" stopOpacity={0.04 * postSplitMix} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        {/* Subtle 8fps film/parchment grain texture */}
        <filter id="paperGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="3"
            seed={100 + (boilStep % 12)}
            result="noise"
          />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feComponentTransfer in="gray">
            <feFuncA type="linear" slope="0.065" />
          </feComponentTransfer>
        </filter>
      </defs>

      {/* Base atmospheric gradients */}
      <rect width={width} height={height} fill="url(#bgSolitude)" />
      <rect
        width={width}
        height={height}
        fill="url(#bgTwin)"
        opacity={postSplitMix}
      />

      {/* Breathing BPM central lunar halo */}
      <circle
        cx={cx}
        cy={cy}
        r={minDim * 0.42 * ringScale}
        fill="url(#haloPulse)"
      />

      {/* Ancient geometric mural rings (rotating + pulsing on beat) */}
      <g
        transform={`translate(${cx}, ${cy}) scale(${ringScale})`}
        opacity={0.35 * (1 - hushDim * 0.6)}
      >
        <g transform={`rotate(${outerRot})`}>
          <circle
            r={minDim * 0.34}
            fill="none"
            stroke="#DFD3BC"
            strokeWidth="1.2"
            strokeDasharray="6 10"
            opacity="0.45"
          />
          <circle
            r={minDim * 0.315}
            fill="none"
            stroke="#DFD3BC"
            strokeWidth="0.8"
            opacity="0.28"
          />
          {Array.from({ length: 12 }, (_, idx) => {
            const deg = idx * 30;
            return (
              <g key={idx} transform={`rotate(${deg})`}>
                <line
                  x1={0}
                  y1={-minDim * 0.315}
                  x2={0}
                  y2={-minDim * 0.348}
                  stroke="#E8DEC8"
                  strokeWidth={idx % 3 === 0 ? 2 : 1}
                  opacity={idx % 3 === 0 ? 0.7 : 0.35}
                />
              </g>
            );
          })}
        </g>

        <g transform={`rotate(${innerRot})`}>
          <circle
            r={minDim * 0.245}
            fill="none"
            stroke={postSplitMix > 0.3 ? "#9CE5DC" : "#D9CBB2"}
            strokeWidth="1"
            strokeDasharray="2 14"
            opacity="0.5"
          />
          <polygon
            points={`0,${-minDim * 0.245} ${minDim * 0.212},${minDim * 0.122} ${-minDim * 0.212},${minDim * 0.122}`}
            fill="none"
            stroke="#DFD3BC"
            strokeWidth="0.7"
            opacity="0.16"
          />
          <polygon
            points={`0,${minDim * 0.245} ${minDim * 0.212},${-minDim * 0.122} ${-minDim * 0.212},${-minDim * 0.122}`}
            fill="none"
            stroke="#DFD3BC"
            strokeWidth="0.7"
            opacity="0.16"
          />
        </g>
      </g>

      {/* Floating luminous motes breathing upward */}
      <g opacity={1 - hushDim * 0.7}>
        {MOTES.map((m) => {
          const mx = m.x * width + Math.sin(frame * 0.03 * m.speed + m.phase) * 18;
          const my =
            ((m.y * height - frame * 0.45 * m.speed) % height + height) % height;
          const twinkle =
            0.25 +
            0.55 * (0.5 + 0.5 * Math.sin(frame * 0.08 * m.speed + m.phase)) +
            pulse * 0.18;
          const fill =
            postSplitMix > 0.4
              ? m.warm
                ? "#E59A5C"
                : "#9CE5DC"
              : "#EFE6D5";
          return (
            <circle
              key={m.id}
              cx={mx}
              cy={my}
              r={m.r}
              fill={fill}
              opacity={Math.min(0.85, twinkle * 0.7)}
            />
          );
        })}
      </g>

      {/* Decorative storybook framing border */}
      <rect
        x={24}
        y={24}
        width={width - 48}
        height={height - 48}
        fill="none"
        stroke="#DFD3BC"
        strokeWidth="1"
        opacity="0.16"
      />
      <rect
        x={32}
        y={32}
        width={width - 64}
        height={height - 64}
        fill="none"
        stroke="#DFD3BC"
        strokeWidth="0.6"
        opacity="0.1"
      />

      {/* Vacuum hush spotlight dim */}
      {hushDim > 0 && (
        <rect width={width} height={height} fill="#050408" opacity={hushDim} />
      )}

      {/* Split climax ivory impact flash */}
      {impactFlash > 0 && (
        <rect width={width} height={height} fill="#F6EFE0" opacity={impactFlash} />
      )}

      {/* Aged parchment grain overlay */}
      <rect width={width} height={height} filter="url(#paperGrain)" />
    </svg>
  );
};
