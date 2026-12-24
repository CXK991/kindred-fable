import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  LAMB_MASK_SVG_INNER,
  PALE_MAN_SVG_INNER,
  WOLF_MASK_SVG_INNER,
} from "../assets/vectorAssets";
import {
  FPS,
  FRAMES_PER_BEAT,
  getBoilStep,
  getBreath,
  getHeartbeatPulse,
  seeded,
  SPLIT_FRAME,
} from "../lib/rhythm";

interface VectorFableMasksProps {
  width: number;
  height: number;
}

const FLEERS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  angle: (i / 12) * Math.PI * 2 + 0.18,
  distStart: 135 + seeded(i * 19) * 35,
  distEnd: 310 + seeded(i * 29) * 150,
  size: 10 + seeded(i * 37) * 9,
  delay: Math.floor(seeded(i * 13) * 16),
}));

const SHARDS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  angle: (i / 22) * Math.PI * 2 + (seeded(i * 7) - 0.5) * 0.22,
  dist: 130 + seeded(i * 43) * 230,
  size: 4 + seeded(i * 53) * 10,
  spin: (seeded(i * 61) - 0.5) * 360,
  teal: i % 2 === 0,
}));

export const VectorFableMasks: React.FC<VectorFableMasksProps> = ({
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const boilStep = getBoilStep(frame, 10);
  const breath = getBreath(frame, 1);
  const inHush = frame >= 204 && frame < SPLIT_FRAME;
  const pulse = getHeartbeatPulse(frame, !inHush && frame < 440);

  const cx = width / 2;
  const cy = height * 0.43;
  const unit = Math.min(width, height) / 720;

  // Bar 1: Pale Man rises gracefully out of shadow
  const introAlpha = interpolate(frame, [0, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const introY = interpolate(frame, [0, 44], [32, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Vacuum Hush (Frames 204..239): Crescent axe descends + subtle zoom-in tension
  const hushZoom = interpolate(frame, [196, SPLIT_FRAME - 1], [1, 1.09], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const axeDraw = interpolate(frame, [206, 236], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const axeFade = interpolate(frame, [SPLIT_FRAME, SPLIT_FRAME + 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Split climax (Frame 240): Snappy spring separation
  const splitSpring = spring({
    frame: frame - SPLIT_FRAME,
    fps: FPS,
    config: { damping: 12, stiffness: 125, mass: 0.9 },
  });

  // Bar 4 & 5: Twin Yin-Yang orbital dance -> settle into title emblem
  const orbitBlend = interpolate(frame, [282, 318], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSettle = interpolate(frame, [378, 412], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const splitOffset = splitSpring * 182;
  const orbitAngle =
    ((frame - 288) / (FRAMES_PER_BEAT * 4)) *
    Math.PI *
    1.35 *
    (1 - titleSettle * 0.84);
  const orbitRadius = interpolate(titleSettle, [0, 1], [176, 134]);

  const lambX = interpolate(
    orbitBlend,
    [0, 1],
    [-splitOffset, -Math.cos(orbitAngle) * orbitRadius]
  );
  const lambY =
    interpolate(
      orbitBlend,
      [0, 1],
      [Math.sin(frame * 0.08) * 6, -Math.sin(orbitAngle) * orbitRadius * 0.44]
    ) -
    titleSettle * 56;

  const wolfX = interpolate(
    orbitBlend,
    [0, 1],
    [splitOffset, Math.cos(orbitAngle) * orbitRadius]
  );
  const wolfY =
    interpolate(
      orbitBlend,
      [0, 1],
      [-Math.sin(frame * 0.08) * 6, Math.sin(orbitAngle) * orbitRadius * 0.44]
    ) -
    titleSettle * 56;

  const isPreSplit = frame < SPLIT_FRAME;
  const preSplitScale = (1 + pulse * 0.024 + breath * 0.014) * hushZoom;

  const shardProg = interpolate(frame, [SPLIT_FRAME, SPLIT_FRAME + 36], [0, 1], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shardAlpha = interpolate(
    frame,
    [SPLIT_FRAME, SPLIT_FRAME + 5, SPLIT_FRAME + 36],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const tensionJitter =
    frame >= 220 && frame < SPLIT_FRAME
      ? Math.sin(frame * 19.3) * interpolate(frame, [220, 239], [0.5, 4.2])
      : 0;

  // Subtle puppet sway (gentle rhythmic head tilt synced to bar)
  const paleTilt = Math.sin((frame / (FRAMES_PER_BEAT * 4)) * Math.PI * 2) * 1.4;
  const lambTilt = Math.sin((frame / (FRAMES_PER_BEAT * 2)) * Math.PI * 2) * 2.2;
  const wolfTilt = -Math.sin((frame / (FRAMES_PER_BEAT * 2)) * Math.PI * 2) * 2.6;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        {/* Subtle 10fps woodcut hand-drawn boiling line (refined scale=1.8 for intricate vector art) */}
        <filter id="v2BoilLine" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.022"
            numOctaves="2"
            seed={10 + (boilStep % 8)}
            result="turb"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turb"
            scale="1.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter id="v2SoftGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id="v2LambAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9CE5DC" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#9CE5DC" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#9CE5DC" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="v2WolfAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E59A5C" stopOpacity="0.36" />
          <stop offset="60%" stopColor="#E59A5C" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#E59A5C" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="v2PaleAura" cx="50%" cy="45%" r="52%">
          <stop offset="0%" stopColor="#EFE6D5" stopOpacity="0.16" />
          <stop offset="70%" stopColor="#9CE5DC" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Smooth feathered bottom fade mask for Pale Man cloak */}
        <linearGradient id="cloakFadeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="76%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="96%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id="cloakFadeMask">
          <rect x="0" y="0" width="640" height="640" fill="url(#cloakFadeGrad)" />
        </mask>

        <linearGradient id="v2BladeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9CE5DC" stopOpacity="0" />
          <stop offset="50%" stopColor="#FAF5E8" stopOpacity="1" />
          <stop offset="100%" stopColor="#E59A5C" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <g transform={`translate(${cx}, ${cy}) scale(${unit})`}>
        {/* === BAR 2: FLEEING WOODLAND SPIRIT WISPS === */}
        {frame >= 92 && frame < SPLIT_FRAME + 10 && (
          <g
            opacity={interpolate(
              frame,
              [92, 108, 196, 212],
              [0, 0.85, 0.65, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )}
          >
            {FLEERS.map((f) => {
              const localP = interpolate(frame - f.delay, [96, 184], [0, 1], {
                easing: Easing.out(Easing.quad),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const d = f.distStart + (f.distEnd - f.distStart) * localP;
              const fx = Math.cos(f.angle) * d;
              const fy = Math.sin(f.angle) * d * 0.68;
              const hop =
                Math.abs(Math.sin((frame / FRAMES_PER_BEAT) * Math.PI + f.id)) *
                10;
              return (
                <g
                  key={f.id}
                  transform={`translate(${fx}, ${fy - hop})`}
                  filter="url(#v2BoilLine)"
                >
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={f.size * 0.65}
                    ry={f.size}
                    fill="#9CE5DC"
                    opacity="0.62"
                  />
                  <circle
                    cx={0}
                    cy={-f.size * 0.35}
                    r={f.size * 0.22}
                    fill="#0F0E16"
                  />
                  <line
                    x1={0}
                    y1={f.size * 0.8}
                    x2={-Math.cos(f.angle) * 28 * localP}
                    y2={-Math.sin(f.angle) * 20 * localP}
                    stroke="#EFE6D5"
                    strokeWidth="1.2"
                    opacity="0.32"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* === BAR 1 & 2: VTRACER VECTOR PALE MAN === */}
        {isPreSplit && (
          <g
            opacity={introAlpha}
            transform={`translate(${tensionJitter}, ${introY + 12}) scale(${preSplitScale}) rotate(${paleTilt})`}
          >
            <circle r={215} fill="url(#v2PaleAura)" opacity={0.7 + pulse * 0.3} />
            <g
              transform="translate(-210, -210) scale(0.65625)"
              filter="url(#v2BoilLine)"
              mask="url(#cloakFadeMask)"
              dangerouslySetInnerHTML={{ __html: PALE_MAN_SVG_INNER }}
            />
            {/* Glowing procedural fracture seam climbing down the Pale Man's mask right before Beat 10 */}
            {frame >= 214 && (
              <path
                d="M 0 -150 L -7 -92 L 9 -42 L -10 8 L 6 58 L 0 112"
                fill="none"
                stroke="#9CE5DC"
                strokeWidth={interpolate(frame, [214, 239], [1, 4.5])}
                filter="url(#v2SoftGlow)"
                opacity={interpolate(frame, [214, 239], [0.1, 1])}
              />
            )}
          </g>
        )}

        {/* === VACUUM HUSH -> CRESCENT AXE VERTICAL SLASH === */}
        {frame >= 206 && frame <= SPLIT_FRAME + 14 && (
          <g opacity={axeFade} filter="url(#v2SoftGlow)">
            <line
              x1={0}
              y1={-310}
              x2={0}
              y2={interpolate(axeDraw, [0, 1], [-310, 240])}
              stroke="url(#v2BladeGrad)"
              strokeWidth={frame >= SPLIT_FRAME ? 12 : 3}
              strokeLinecap="round"
            />
            <g
              transform={`translate(0, ${interpolate(axeDraw, [0, 1], [-270, 0])}) scale(${frame >= SPLIT_FRAME ? 1.55 : 1.05})`}
            >
              <path
                d="M 0 -52 C 38 -38, 48 14, 0 52 C 20 18, 20 -18, 0 -52 Z"
                fill="#FAF5E8"
                opacity="0.94"
              />
            </g>
          </g>
        )}

        {/* === POST-SPLIT SHARD EXPLOSION (Frame 240) === */}
        {frame >= SPLIT_FRAME && frame <= SPLIT_FRAME + 38 && (
          <g opacity={shardAlpha}>
            {SHARDS.map((s) => {
              const sx = Math.cos(s.angle) * s.dist * shardProg;
              const sy = Math.sin(s.angle) * s.dist * shardProg;
              return (
                <polygon
                  key={s.id}
                  points={`0,${-s.size} ${s.size * 0.7},${s.size * 0.6} ${-s.size * 0.7},${s.size * 0.6}`}
                  fill={s.teal ? "#9CE5DC" : "#E59A5C"}
                  transform={`translate(${sx}, ${sy}) rotate(${s.spin * shardProg})`}
                />
              );
            })}
            <circle
              r={46 + shardProg * 285}
              fill="none"
              stroke="#EFE6D5"
              strokeWidth={4.5 * (1 - shardProg)}
              opacity={0.78 * (1 - shardProg)}
            />
          </g>
        )}

        {/* === BAR 3-5: VTRACER VECTOR TWIN MASKS (LAMB & WOLF) === */}
        {!isPreSplit && (
          <g>
            {/* Glowing orbital tether ring */}
            <circle
              cx={0}
              cy={-titleSettle * 56}
              r={orbitRadius}
              fill="none"
              stroke="#DFD3BC"
              strokeWidth="1.2"
              strokeDasharray="4 10"
              opacity={orbitBlend * 0.45}
            />

            {/* LEFT: VTRACER LINOCUT LAMB MASK */}
            <g
              transform={`translate(${lambX}, ${lambY}) scale(${(1 + pulse * 0.036) * (1 - titleSettle * 0.16)}) rotate(${lambTilt})`}
            >
              <circle
                r={148}
                fill="url(#v2LambAura)"
                opacity={0.65 + pulse * 0.35}
              />
              <g
                transform="translate(-132, -132) scale(0.4125)"
                filter="url(#v2BoilLine)"
                dangerouslySetInnerHTML={{ __html: LAMB_MASK_SVG_INNER }}
              />
            </g>

            {/* RIGHT: VTRACER LINOCUT WOLF MASK */}
            <g
              transform={`translate(${wolfX}, ${wolfY}) scale(${(1 + pulse * 0.036) * (1 - titleSettle * 0.16)}) rotate(${wolfTilt})`}
            >
              <circle
                r={150}
                fill="url(#v2WolfAura)"
                opacity={0.68 + pulse * 0.32}
              />
              <g
                transform="translate(-134, -134) scale(0.41875)"
                filter="url(#v2BoilLine)"
                dangerouslySetInnerHTML={{ __html: WOLF_MASK_SVG_INNER }}
              />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
