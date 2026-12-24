import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  FPS,
  FRAMES_PER_BEAT,
  getBoilStep,
  getBreath,
  getHeartbeatPulse,
  seeded,
  SPLIT_FRAME,
} from "../lib/rhythm";

interface FableMasksProps {
  width: number;
  height: number;
}

const FLEERS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  angle: (i / 10) * Math.PI * 2 + 0.25,
  distStart: 95 + seeded(i * 19) * 35,
  distEnd: 260 + seeded(i * 29) * 140,
  size: 11 + seeded(i * 37) * 9,
  delay: Math.floor(seeded(i * 13) * 18),
}));

const SHARDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  angle: (i / 18) * Math.PI * 2 + (seeded(i * 7) - 0.5) * 0.25,
  dist: 120 + seeded(i * 43) * 210,
  size: 4 + seeded(i * 53) * 9,
  spin: (seeded(i * 61) - 0.5) * 360,
  teal: i % 2 === 0,
}));

export const FableMasks: React.FC<FableMasksProps> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const boilStep = getBoilStep(frame, 10); // Classic 10fps storybook boiling line!
  const breath = getBreath(frame, 1);
  const inHush = frame >= 204 && frame < SPLIT_FRAME;
  const pulse = getHeartbeatPulse(frame, !inHush && frame < 440);

  const cx = width / 2;
  const cy = height * 0.44;
  const unit = Math.min(width, height) / 720;

  // Entrance fade of the Pale Man (Bar 1)
  const introAlpha = interpolate(frame, [0, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const introY = interpolate(frame, [0, 42], [28, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bar 2 (frames 96..192): Woodland spirits flee outward in rhythmic waves
  const fleeProgress = interpolate(frame, [96, 186], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Vacuum Hush (frames 204..239): Crescent axe slowly descends along vertical centerline
  const axeDraw = interpolate(frame, [206, 236], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const axeFade = interpolate(frame, [SPLIT_FRAME, SPLIT_FRAME + 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // THE SPLIT (Frame 240): Snappy spring separation into Lamb (left) & Wolf (right)
  const splitSpring = spring({
    frame: frame - SPLIT_FRAME,
    fps: FPS,
    config: { damping: 12, stiffness: 120, mass: 0.9 },
  });

  // Bar 4 & 5 (Frames 288..480): Graceful Yin-Yang twin orbit synchronized to 75 BPM
  const orbitBlend = interpolate(frame, [282, 318], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Settle into balanced Yin-Yang emblem during Title Card (Bar 5, Frame 384+)
  const titleSettle = interpolate(frame, [378, 412], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Compute Lamb & Wolf coordinates
  const splitOffset = splitSpring * 145;
  const orbitAngle =
    ((frame - 288) / (FRAMES_PER_BEAT * 4)) * Math.PI * 1.35 * (1 - titleSettle * 0.82);
  const orbitRadius = interpolate(titleSettle, [0, 1], [135, 92]);

  const lambX =
    interpolate(orbitBlend, [0, 1], [-splitOffset, -Math.cos(orbitAngle) * orbitRadius]);
  const lambY =
    interpolate(orbitBlend, [0, 1], [Math.sin(frame * 0.08) * 6, -Math.sin(orbitAngle) * orbitRadius * 0.52]) -
    titleSettle * 58;

  const wolfX =
    interpolate(orbitBlend, [0, 1], [splitOffset, Math.cos(orbitAngle) * orbitRadius]);
  const wolfY =
    interpolate(orbitBlend, [0, 1], [-Math.sin(frame * 0.08) * 6, Math.sin(orbitAngle) * orbitRadius * 0.52]) -
    titleSettle * 58;

  const isPreSplit = frame < SPLIT_FRAME;
  const preSplitScale = 1 + pulse * 0.032 + breath * 0.015;

  // Burst shards progress after split
  const shardProg = interpolate(frame, [SPLIT_FRAME, SPLIT_FRAME + 36], [0, 1], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shardAlpha = interpolate(
    frame,
    [SPLIT_FRAME, SPLIT_FRAME + 6, SPLIT_FRAME + 36],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtle jitter on the whole mask right before cracking (frames 224..239)
  const tensionJitter =
    frame >= 220 && frame < SPLIT_FRAME
      ? Math.sin(frame * 19.3) * interpolate(frame, [220, 239], [0.5, 4.5])
      : 0;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        {/* 10fps Hand-drawn Boiling Line filter */}
        <filter id="boilLine" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.028"
            numOctaves="2"
            seed={10 + (boilStep % 8)}
            result="turb"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turb"
            scale="2.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9CE5DC" stopOpacity="0" />
          <stop offset="50%" stopColor="#F4EFE4" stopOpacity="1" />
          <stop offset="100%" stopColor="#D98A4E" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <g transform={`translate(${cx}, ${cy}) scale(${unit})`}>
        {/* === BAR 2: FLEEING WOODLAND SPIRIT WISPS === */}
        {frame >= 92 && frame < SPLIT_FRAME + 10 && (
          <g
            opacity={
              interpolate(frame, [92, 108, 196, 212], [0, 0.85, 0.65, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            }
          >
            {FLEERS.map((f) => {
              const localP = interpolate(
                frame - f.delay,
                [96, 184],
                [0, 1],
                { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const d = f.distStart + (f.distEnd - f.distStart) * localP;
              const fx = Math.cos(f.angle) * d;
              const fy = Math.sin(f.angle) * d * 0.72;
              const hop = Math.abs(Math.sin((frame / FRAMES_PER_BEAT) * Math.PI + f.id)) * 10;
              return (
                <g
                  key={f.id}
                  transform={`translate(${fx}, ${fy - hop})`}
                  filter="url(#boilLine)"
                >
                  {/* Stylized geometric spirit/deer wisp silhouette */}
                  <ellipse cx={0} cy={0} rx={f.size * 0.7} ry={f.size} fill="#8FA8A6" opacity="0.72" />
                  <circle cx={0} cy={-f.size * 0.35} r={f.size * 0.22} fill="#0F0E16" />
                  <line
                    x1={0}
                    y1={f.size * 0.8}
                    x2={-Math.cos(f.angle) * 24 * localP}
                    y2={-Math.sin(f.angle) * 18 * localP}
                    stroke="#9CE5DC"
                    strokeWidth="1.2"
                    opacity="0.35"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* === BAR 1 & 2: THE PALE MAN (SINGLE MASK + CLOAK SILHOUETTE) === */}
        {isPreSplit && (
          <g
            opacity={introAlpha}
            transform={`translate(${tensionJitter}, ${introY}) scale(${preSplitScale})`}
            filter="url(#boilLine)"
          >
            {/* Flowing dark hooded cloak */}
            <path
              d="M -66 175 C -62 78, -58 18, -46 -32 C -34 -88, 34 -88, 46 -32 C 58 18, 62 78, 66 175 Q 0 155 -66 175 Z"
              fill="#191624"
              stroke="#C9BFA9"
              strokeWidth="1.6"
              strokeOpacity="0.45"
            />
            {/* Inner vertical tunic fold */}
            <path
              d="M 0 38 L 0 164"
              stroke="#DFD3BC"
              strokeWidth="1.2"
              strokeOpacity="0.22"
            />
            {/* Single Pale Geometric Mask */}
            <path
              d="M 0 -92 C 42 -92, 62 -52, 54 6 C 48 48, 22 76, 0 84 C -22 76, -48 48, -54 6 C -62 -52, -42 -92, 0 -92 Z"
              fill="#EFE6D5"
              stroke="#12101A"
              strokeWidth="2.5"
            />
            {/* Ornate ancient facial markings */}
            <path
              d="M -30 -54 Q 0 -36 30 -54"
              fill="none"
              stroke="#242030"
              strokeWidth="2"
              opacity="0.65"
            />
            {/* Lonely hollow eyes */}
            <ellipse cx={-20} cy={-16} rx={9} ry={5.5} fill="#12101A" />
            <ellipse cx={20} cy={-16} rx={9} ry={5.5} fill="#12101A" />
            {/* Tiny spectral pupils pulsing softly */}
            <circle cx={-20} cy={-16} r={2.2 + pulse * 1.1} fill="#9CE5DC" />
            <circle cx={20} cy={-16} r={2.2 + pulse * 1.1} fill="#D98A4E" />
            {/* Melancholy teardrop line */}
            <path
              d="M -20 -6 L -20 18 M 20 -6 L 20 18"
              stroke="#12101A"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.45"
            />

            {/* Pre-split glowing fracture line appearing right before beat 10 */}
            {frame >= 216 && (
              <path
                d="M 0 -92 L -6 -48 L 8 -14 L -9 26 L 4 56 L 0 84"
                fill="none"
                stroke="#9CE5DC"
                strokeWidth={interpolate(frame, [216, 239], [0.8, 3.8])}
                filter="url(#softGlow)"
                opacity={interpolate(frame, [216, 239], [0.1, 1])}
              />
            )}
          </g>
        )}

        {/* === VACUUM HUSH -> CRESCENT AXE VERTICAL SLASH === */}
        {frame >= 206 && frame <= SPLIT_FRAME + 14 && (
          <g opacity={axeFade} filter="url(#softGlow)">
            <line
              x1={0}
              y1={-290}
              x2={0}
              y2={interpolate(axeDraw, [0, 1], [-290, 220])}
              stroke="url(#bladeGrad)"
              strokeWidth={frame >= SPLIT_FRAME ? 10 : 2.6}
              strokeLinecap="round"
            />
            {/* Geometric crescent blade icon descending */}
            <g
              transform={`translate(0, ${interpolate(axeDraw, [0, 1], [-250, 0])}) scale(${frame >= SPLIT_FRAME ? 1.5 : 1})`}
            >
              <path
                d="M 0 -46 C 34 -34, 44 12, 0 46 C 18 16, 18 -16, 0 -46 Z"
                fill="#EFE6D5"
                opacity="0.92"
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
            {/* Expanding shockwave ring */}
            <circle
              r={40 + shardProg * 260}
              fill="none"
              stroke="#EFE6D5"
              strokeWidth={4 * (1 - shardProg)}
              opacity={0.75 * (1 - shardProg)}
            />
          </g>
        )}

        {/* === BAR 3-5: TWIN MASKS (LAMB & WOLF) IN 75 BPM HARMONY === */}
        {!isPreSplit && (
          <g>
            {/* Glowing Yin-Yang orbital tether ring */}
            <circle
              cx={0}
              cy={-titleSettle * 58}
              r={orbitRadius}
              fill="none"
              stroke="#DFD3BC"
              strokeWidth="1.2"
              strokeDasharray="4 10"
              opacity={orbitBlend * 0.42}
            />

            {/* LEFT SPIRIT: IVORY LAMB MASK (羊灵) */}
            <g
              transform={`translate(${lambX}, ${lambY}) scale(${(1 + pulse * 0.04) * (1 - titleSettle * 0.14)})`}
              filter="url(#boilLine)"
            >
              {/* Soft spectral aura */}
              <circle r={76} fill="#9CE5DC" opacity={0.1 + pulse * 0.06} />
              {/* Curved geometric lamb horns */}
              <path
                d="M -38 -42 C -74 -58, -80 -10, -52 6 C -64 -10, -56 -36, -34 -30 Z"
                fill="#9CE5DC"
                opacity="0.88"
              />
              <path
                d="M 38 -42 C 74 -58, 80 -10, 52 6 C 64 -10, 56 -36, 34 -30 Z"
                fill="#9CE5DC"
                opacity="0.88"
              />
              {/* Ivory Lamb Mask Face */}
              <path
                d="M 0 -58 C 36 -58, 52 -24, 42 22 C 32 54, 14 68, 0 72 C -14 68, -32 54, -42 22 C -52 -24, -36 -58, 0 -58 Z"
                fill="#F2EADB"
                stroke="#151320"
                strokeWidth="2.4"
              />
              {/* Dark crescent forehead emblem */}
              <path
                d="M -16 -36 Q 0 -22 16 -36 Q 0 -30 -16 -36 Z"
                fill="#151320"
              />
              {/* Serene glowing eyes */}
              <path
                d="M -24 -4 Q -14 -12 -6 -4 Q -14 2 -24 -4 Z"
                fill="#151320"
              />
              <path
                d="M 6 -4 Q 14 -12 24 -4 Q 14 2 6 -4 Z"
                fill="#151320"
              />
              <circle cx={-15} cy={-4} r={2.4} fill="#9CE5DC" />
              <circle cx={15} cy={-4} r={2.4} fill="#9CE5DC" />
              {/* Subtle spiral cheek runes */}
              <path
                d="M -22 22 Q -12 32 0 28 Q 12 32 22 22"
                fill="none"
                stroke="#2D3642"
                strokeWidth="1.6"
                opacity="0.55"
              />
            </g>

            {/* RIGHT SPIRIT: OBSIDIAN-GOLD WOLF MASK (狼灵) */}
            <g
              transform={`translate(${wolfX}, ${wolfY}) scale(${(1 + pulse * 0.04) * (1 - titleSettle * 0.14)})`}
              filter="url(#boilLine)"
            >
              {/* Ember shadow aura */}
              <circle r={78} fill="#D98A4E" opacity={0.12 + pulse * 0.07} />
              {/* Wispy shadow mane trails */}
              <path
                d="M -46 -20 Q -76 22 -52 62 Q -22 44 -28 24 Z"
                fill="#1C1928"
                stroke="#D98A4E"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
              <path
                d="M 46 -20 Q 76 22 52 62 Q 22 44 28 24 Z"
                fill="#1C1928"
                stroke="#D98A4E"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
              {/* Sharp lupine ears */}
              <polygon
                points="-36,-32 -52,-84 -12,-50"
                fill="#181522"
                stroke="#EFE6D5"
                strokeWidth="2"
              />
              <polygon
                points="36,-32 52,-84 12,-50"
                fill="#181522"
                stroke="#EFE6D5"
                strokeWidth="2"
              />
              {/* Obsidian Wolf Mask Face */}
              <path
                d="M 0 -56 L 44 -24 L 36 28 L 0 74 L -36 28 L -44 -24 Z"
                fill="#14121D"
                stroke="#EFE6D5"
                strokeWidth="2.4"
              />
              {/* Ivory forehead crest */}
              <polygon points="0,-44 10,-24 0,-14 -10,-24" fill="#EFE6D5" opacity="0.88" />
              {/* Fierce glowing amber eyes */}
              <polygon points="-28,-8 -8,-2 -24,6" fill="#E59A5C" filter="url(#softGlow)" />
              <polygon points="28,-8 8,-2 24,6" fill="#E59A5C" filter="url(#softGlow)" />
              {/* Stylized white fangs */}
              <path
                d="M -18 32 L -12 46 L -6 34 M 6 34 L 12 46 L 18 32"
                fill="none"
                stroke="#EFE6D5"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
