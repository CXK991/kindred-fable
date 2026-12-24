import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  LAMB_MASK_SVG_INNER,
  PALE_MAN_SVG_INNER,
  WOLF_MASK_SVG_INNER,
} from "../assets/vectorAssets";
import {
  WoodcutCrescentAxe,
  WoodcutForestLayer,
  WoodcutVillageLayer,
} from "../components/Ep01SceneEnvironments";
import { EP01_FPS, EP01_LINES, EP01_SPLIT_SEC } from "../data/ep01Timeline";
import {
  FRAMES_PER_BEAT,
  getBoilStep,
  getBreath,
  getCameraShake,
  getHeartbeatPulse,
  seeded,
} from "../lib/rhythm";

export const MINUTE1_DURATION_SEC = 60.0;
export const MINUTE1_DURATION_FRAMES = MINUTE1_DURATION_SEC * EP01_FPS; // 1800 frames

const MINUTE1_LINES = EP01_LINES.filter((l) => l.start < 58.2);

const MOTES = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  x: seeded(i * 11 + 1),
  y: seeded(i * 17 + 3),
  r: 1.5 + seeded(i * 23 + 5) * 3.0,
  speed: 0.4 + seeded(i * 31 + 7) * 0.9,
  phase: seeded(i * 41 + 9) * Math.PI * 2,
  warm: i % 3 === 0,
}));

const SHARDS = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  angle: (i / 26) * Math.PI * 2 + (seeded(i * 7) - 0.5) * 0.22,
  dist: 140 + seeded(i * 43) * 260,
  size: 5 + seeded(i * 53) * 11,
  spin: (seeded(i * 61) - 0.5) * 360,
  teal: i % 2 === 0,
}));

export const KindredEp01Minute1: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / EP01_FPS;
  const isVertical = height > width;

  const boilStep = getBoilStep(frame, 10);
  const grainStep = getBoilStep(frame, 8);
  const breath = getBreath(frame, 1);

  const inHush = t >= 39.6 && t < EP01_SPLIT_SEC;
  const pulse = getHeartbeatPulse(frame, !inHush && t >= 3.0 && t < 58.5);

  // Camera shake on Split (44.0s = frame 1320) + subtle micro-jolt on 3 window slams!
  const splitFrame = Math.round(EP01_SPLIT_SEC * EP01_FPS);
  const splitShake = getCameraShake(frame, splitFrame, 16, 18);
  let slamJoltY = 0;
  for (const st of [17.6, 18.4, 19.2]) {
    const dt = t - st;
    if (dt >= 0 && dt < 0.14) slamJoltY += Math.sin(dt * 85) * 4 * (1 - dt / 0.14);
  }
  const shakeScale =
    frame >= splitFrame && frame <= splitFrame + 16
      ? 1 + 0.045 * Math.pow(1 - (frame - splitFrame) / 16, 2)
      : 1;

  // Impact flash on Split (44.0s)
  const splitFlash = interpolate(
    t,
    [EP01_SPLIT_SEC - 0.03, EP01_SPLIT_SEC, EP01_SPLIT_SEC + 0.45],
    [0, 0.78, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Vacuum hush dim (39.4s -> 44.0s)
  const hushDim = interpolate(
    t,
    [39.2, 40.6, EP01_SPLIT_SEC - 0.02, EP01_SPLIT_SEC + 0.08],
    [0, 0.56, 0.68, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Palette moods across the 60 seconds:
  // Cold blizzard mix (28.2s - 43.9s) & Warm twin mix (44.0s - 60.0s)
  const coldMix = interpolate(t, [28.2, 31.5, 43.9, 44.1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const twinMix = interpolate(t, [EP01_SPLIT_SEC, EP01_SPLIT_SEC + 1.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth end fade-out (58.2s - 60.0s)
  const endFade = interpolate(t, [58.3, 60.0], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === SHOT OPACITY & CAMERA CHOREOGRAPHY (8 True Cinematic Shots!) ===
  // S01 (0.0 - 6.6s): Extreme Close-Up on Pale Man's haunted eyes -> slow pull back
  const s01Alpha = interpolate(t, [0, 1.1, 6.2, 6.7], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s01Zoom = interpolate(t, [0, 6.6], [2.15, 1.38], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S02 + S03 (6.6 - 20.2s): Wide Village Street -> Push into Timber Houses -> 3 Window Slams
  const s0203Alpha = interpolate(t, [6.4, 6.9, 19.9, 20.4], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const villageZoom = interpolate(t, [6.6, 15.2, 20.2], [1.0, 1.07, 1.26], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const villageParallax = interpolate(t, [6.6, 20.2], [24, -36], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const walkerX = interpolate(t, [6.6, 20.2], [290, 610], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const walkerBob = Math.abs(Math.sin((frame / FRAMES_PER_BEAT) * Math.PI)) * 6;

  // S04 (20.2 - 28.2s): Dark Gothic Forest Clearing -> Stags & Birds Scatter at 22.0s
  const s04Alpha = interpolate(t, [20.0, 20.5, 27.8, 28.4], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const forestZoom = interpolate(t, [20.2, 28.2], [1.0, 1.18], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S05 + S06 (28.2 - 44.0s): Cold Century Snowfall Slow Push-in -> Vacuum Hush & Crescent Axe
  const s0506Alpha = interpolate(t, [28.0, 28.6, 43.98, 44.0], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const snowPushZoom = interpolate(t, [28.2, 39.6, 44.0], [0.96, 1.24, 1.42], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tensionJitter =
    t >= 41.8 && t < EP01_SPLIT_SEC
      ? Math.sin(frame * 19.7) * interpolate(t, [41.8, EP01_SPLIT_SEC], [0.6, 4.8])
      : 0;

  // Crescent Axe descent (40.0s -> 44.0s -> fades after 44.6s)
  const axeY = interpolate(t, [40.0, 43.85, 44.05], [-160, 290, 355], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const axeAlpha = interpolate(t, [39.9, 40.8, 44.0, 44.65], [0, 0.96, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S07 + S08 (44.0 - 60.0s): THE SPLIT -> Twin Masks Gaze & 75 BPM Yin-Yang Orbit
  const splitSpring = spring({
    frame: frame - splitFrame,
    fps: EP01_FPS,
    config: { damping: 12, stiffness: 120, mass: 0.9 },
  });
  const orbitBlend = interpolate(t, [50.2, 52.4], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const orbitAngle = ((t - 50.8) / 6.4) * Math.PI * 1.15;
  const splitOffset = splitSpring * 210;
  const orbitR = 195;

  const lambX = interpolate(
    orbitBlend,
    [0, 1],
    [-splitOffset, -Math.cos(orbitAngle) * orbitR]
  );
  const lambY = interpolate(
    orbitBlend,
    [0, 1],
    [Math.sin(t * 2.4) * 7, -Math.sin(orbitAngle) * orbitR * 0.42]
  );
  const wolfX = interpolate(
    orbitBlend,
    [0, 1],
    [splitOffset, Math.cos(orbitAngle) * orbitR]
  );
  const wolfY = interpolate(
    orbitBlend,
    [0, 1],
    [-Math.sin(t * 2.4) * 7, Math.sin(orbitAngle) * orbitR * 0.42]
  );

  // Shards after 44.0s
  const shardProg = interpolate(t, [EP01_SPLIT_SEC, EP01_SPLIT_SEC + 1.3], [0, 1], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shardAlpha = interpolate(
    t,
    [EP01_SPLIT_SEC, EP01_SPLIT_SEC + 0.16, EP01_SPLIT_SEC + 1.3],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Active subtitle cue
  const cue = MINUTE1_LINES.find((c) => t >= c.start && t < c.end);
  let subOpacity = 0;
  let subY = 0;
  let subTear = 0;
  if (cue) {
    const lt = t - cue.start;
    const rem = cue.end - t;
    const ent = spring({
      frame: Math.round(lt * EP01_FPS),
      fps: EP01_FPS,
      config:
        cue.fx === "split" || cue.fx === "drop"
          ? { damping: 12, stiffness: 185, mass: 0.7 }
          : { damping: 18, stiffness: 115, mass: 0.9 },
    });
    const out = interpolate(rem, [0, 0.3], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    subOpacity = Math.min(ent, out);
    subY = interpolate(ent, [0, 1], [16, 0]);
    if (cue.fx === "split") {
      subTear = interpolate(lt, [0, 0.55], [0, 14], {
        easing: Easing.out(Easing.exp),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#07060B", overflow: "hidden" }}>
      <Audio src={staticFile("ep01-minute1-soundtrack.wav")} />

      <AbsoluteFill
        style={{
          transform: `scale(${shakeScale}) translate(${splitShake.x}px, ${splitShake.y + slamJoltY}px) rotate(${splitShake.rot}deg)`,
          opacity: endFade,
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox="0 0 1280 720"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="epBgWarm" cx="50%" cy="44%" r="70%">
              <stop offset="0%" stopColor="#232030" />
              <stop offset="56%" stopColor="#12101A" />
              <stop offset="100%" stopColor="#07060B" />
            </radialGradient>
            <radialGradient id="epBgCold" cx="50%" cy="42%" r="68%">
              <stop offset="0%" stopColor="#1B2736" />
              <stop offset="55%" stopColor="#0E131E" />
              <stop offset="100%" stopColor="#06070C" />
            </radialGradient>
            <radialGradient id="epBgTwin" cx="50%" cy="44%" r="70%">
              <stop offset="0%" stopColor="#202D35" />
              <stop offset="52%" stopColor="#171422" />
              <stop offset="100%" stopColor="#08070D" />
            </radialGradient>
            <radialGradient id="epLambAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8FDCD3" stopOpacity="0.36" />
              <stop offset="60%" stopColor="#8FDCD3" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#8FDCD3" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="epWolfAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D98A4E" stopOpacity="0.38" />
              <stop offset="60%" stopColor="#D98A4E" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#D98A4E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="epCloakFade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="76%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="96%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <mask id="epCloakMask">
              <rect x="0" y="0" width="640" height="640" fill="url(#epCloakFade)" />
            </mask>
            <filter id="epBoil" x="-10%" y="-10%" width="120%" height="120%">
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
            <filter id="epGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="epGrain" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.72"
                numOctaves="2"
                seed={100 + (grainStep % 12)}
                result="n"
              />
              <feColorMatrix type="saturate" values="0" in="n" result="g" />
              <feComponentTransfer in="g">
                <feFuncA type="linear" slope="0.062" />
              </feComponentTransfer>
            </filter>
          </defs>

          {/* 1. Dynamic Mood Sky Backdrop */}
          <rect width={1280} height={720} fill="url(#epBgWarm)" />
          <rect width={1280} height={720} fill="url(#epBgCold)" opacity={coldMix} />
          <rect width={1280} height={720} fill="url(#epBgTwin)" opacity={twinMix} />

          {/* Breathing Geometric Star Mandala (anchors the series identity across all shots) */}
          <g
            transform={`translate(640, 315) scale(${1 + pulse * 0.024 + breath * 0.015})`}
            opacity={0.28 * (1 - hushDim * 0.7)}
          >
            <g transform={`rotate(${frame * 0.1})`}>
              <circle r={255} fill="none" stroke="#DFD3BC" strokeWidth="1.1" strokeDasharray="6 12" opacity="0.48" />
              <circle r={232} fill="none" stroke="#DFD3BC" strokeWidth="0.7" opacity="0.28" />
            </g>
            <g transform={`rotate(${-frame * 0.16})`}>
              <circle r={178} fill="none" stroke={twinMix > 0.3 ? "#8FDCD3" : "#D9CBB2"} strokeWidth="1" strokeDasharray="2 14" opacity="0.45" />
            </g>
          </g>

          {/* === SHOT 1 (0.0 - 6.6s): EXTREME CLOSE-UP ON PALE MAN EYES === */}
          {s01Alpha > 0.01 && (
            <g
              opacity={s01Alpha}
              transform={`translate(640, 345) scale(${s01Zoom + pulse * 0.035})`}
            >
              <g
                transform="translate(-320, -245)"
                filter="url(#epBoil)"
                mask="url(#epCloakMask)"
                dangerouslySetInnerHTML={{ __html: PALE_MAN_SVG_INNER }}
              />
            </g>
          )}

          {/* === SHOT 2 & 3 (6.6 - 20.2s): WIDE VILLAGE + 3 WINDOW SLAMS === */}
          {s0203Alpha > 0.01 && (
            <g
              opacity={s0203Alpha}
              transform={`translate(640, 420) scale(${villageZoom}) translate(-640, -420)`}
            >
              {/* Pale crescent moon above village */}
              <circle cx={960} cy={150} r={42} fill="#EFE6D5" opacity={0.18 + pulse * 0.06} />
              <circle cx={974} cy={142} r={38} fill="#161422" />

              <WoodcutVillageLayer
                timeSec={t}
                pulse={pulse}
                parallaxX={villageParallax}
              />

              {/* Solitary Pale Man walking rhythmically along foreground road */}
              <g
                transform={`translate(${walkerX}, ${468 - walkerBob}) scale(0.38)`}
                filter="url(#epBoil)"
              >
                <g transform="translate(-320, -320)" mask="url(#epCloakMask)">
                  <g dangerouslySetInnerHTML={{ __html: PALE_MAN_SVG_INNER }} />
                </g>
              </g>
            </g>
          )}

          {/* === SHOT 4 (20.2 - 28.2s): DARK GOTHIC FOREST + SCATTERING DEER & BIRDS === */}
          {s04Alpha > 0.01 && (
            <g
              opacity={s04Alpha}
              transform={`translate(640, 360) scale(${forestZoom}) translate(-640, -360)`}
            >
              <WoodcutForestLayer
                timeSec={t}
                pulse={pulse}
                cameraZoom={forestZoom}
              />
              {/* Solitary Pale Man standing motionless in the clearing */}
              <g
                transform={`translate(640, 368) scale(${0.52 + pulse * 0.012})`}
                filter="url(#epBoil)"
              >
                <g transform="translate(-320, -320)" mask="url(#epCloakMask)">
                  <g dangerouslySetInnerHTML={{ __html: PALE_MAN_SVG_INNER }} />
                </g>
              </g>
            </g>
          )}

          {/* === SHOT 5 & 6 (28.2 - 44.0s): COLD CENTURIES PUSH-IN + VACUUM HUSH CRACK === */}
          {s0506Alpha > 0.01 && (
            <g opacity={s0506Alpha}>
              <g
                transform={`translate(${640 + tensionJitter}, 330) scale(${snowPushZoom * (1 + pulse * 0.022)}) rotate(${Math.sin(t * 1.4) * 1.1})`}
              >
                <g
                  transform="translate(-210, -210) scale(0.65625)"
                  filter="url(#epBoil)"
                  mask="url(#epCloakMask)"
                  dangerouslySetInnerHTML={{ __html: PALE_MAN_SVG_INNER }}
                />
                {/* Glowing cyan fracture seam climbing down mask during Vacuum Hush */}
                {t >= 40.4 && (
                  <path
                    d="M 0 -148 L -7 -92 L 9 -42 L -10 8 L 6 58 L 0 112"
                    fill="none"
                    stroke="#8FDCD3"
                    strokeWidth={interpolate(t, [40.4, EP01_SPLIT_SEC], [1, 4.8])}
                    filter="url(#epGlow)"
                    opacity={interpolate(t, [40.4, EP01_SPLIT_SEC], [0.15, 1])}
                  />
                )}
              </g>
            </g>
          )}

          {/* Hush Spotlight Dim (behind axe, over background!) */}
          {hushDim > 0 && (
            <rect width={1280} height={720} fill="#040408" opacity={hushDim * 0.72} />
          )}

          {/* === WOODCUT CRESCENT AXE DESCENDING (40.0s - 44.6s) === */}
          <WoodcutCrescentAxe
            yPos={axeY}
            scale={t >= EP01_SPLIT_SEC ? 1.25 : 0.92}
            opacity={axeAlpha}
            impactGlow={t >= EP01_SPLIT_SEC}
          />

          {/* === SHOT 7 & 8 (44.0 - 60.0s): SHARDS + LAMB & WOLF TWIN ORBIT === */}
          {t >= EP01_SPLIT_SEC && (
            <g transform="translate(640, 315)">
              {/* Radial Shard Explosion */}
              {shardAlpha > 0.01 && (
                <g opacity={shardAlpha}>
                  {SHARDS.map((s) => (
                    <polygon
                      key={s.id}
                      points={`0,${-s.size} ${s.size * 0.7},${s.size * 0.6} ${-s.size * 0.7},${s.size * 0.6}`}
                      fill={s.teal ? "#8FDCD3" : "#D98A4E"}
                      transform={`translate(${Math.cos(s.angle) * s.dist * shardProg}, ${Math.sin(s.angle) * s.dist * shardProg}) rotate(${s.spin * shardProg})`}
                    />
                  ))}
                  <circle
                    r={50 + shardProg * 310}
                    fill="none"
                    stroke="#EFE6D5"
                    strokeWidth={4.5 * (1 - shardProg)}
                    opacity={0.78 * (1 - shardProg)}
                  />
                </g>
              )}

              {/* Growing dotted orbital bond between Lamb & Wolf */}
              <circle
                r={orbitR}
                fill="none"
                stroke="#DFD3BC"
                strokeWidth="1.2"
                strokeDasharray="4 10"
                opacity={orbitBlend * 0.45}
              />

              {/* LEFT: VTRACER LINOCUT LAMB MASK */}
              <g
                transform={`translate(${lambX}, ${lambY}) scale(${1 + pulse * 0.034}) rotate(${Math.sin(t * 2.2) * 2.2})`}
              >
                <circle r={154} fill="url(#epLambAura)" opacity={0.65 + pulse * 0.35} />
                <g
                  transform="translate(-132, -132) scale(0.4125)"
                  filter="url(#epBoil)"
                  dangerouslySetInnerHTML={{ __html: LAMB_MASK_SVG_INNER }}
                />
              </g>

              {/* RIGHT: VTRACER LINOCUT WOLF MASK */}
              <g
                transform={`translate(${wolfX}, ${wolfY}) scale(${1 + pulse * 0.034}) rotate(${-Math.sin(t * 2.2) * 2.5})`}
              >
                <circle r={156} fill="url(#epWolfAura)" opacity={0.68 + pulse * 0.32} />
                <g
                  transform="translate(-134, -134) scale(0.41875)"
                  filter="url(#epBoil)"
                  dangerouslySetInnerHTML={{ __html: WOLF_MASK_SVG_INNER }}
                />
              </g>
            </g>
          )}

          {/* Atmospheric Drifting Motes (turn into diagonal snowfall during S05 Cold Centuries!) */}
          <g opacity={1 - hushDim * 0.6}>
            {MOTES.map((m) => {
              const snowDir = coldMix > 0.3 ? 1 : -1;
              const mx =
                ((m.x * 1280 +
                  Math.sin(frame * 0.025 * m.speed + m.phase) * 20 -
                  coldMix * frame * 0.55 * m.speed) %
                  1280 +
                  1280) %
                1280;
              const my =
                ((m.y * 720 + snowDir * frame * (coldMix > 0.3 ? 1.1 : 0.45) * m.speed) %
                  720 +
                  720) %
                720;
              const fill =
                twinMix > 0.3
                  ? m.warm
                    ? "#D98A4E"
                    : "#8FDCD3"
                  : coldMix > 0.3
                  ? "#DCE8F2"
                  : "#EFE6D5";
              return (
                <circle
                  key={m.id}
                  cx={mx}
                  cy={my}
                  r={m.r * (coldMix > 0.3 ? 1.15 : 0.9)}
                  fill={fill}
                  opacity={0.32 + pulse * 0.22}
                />
              );
            })}
          </g>

          {/* Bottom dark gradient scrim for razor-sharp subtitle legibility over rich scenes */}
          <defs>
            <linearGradient id="subScrim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#07060B" stopOpacity="0" />
              <stop offset="55%" stopColor="#07060B" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#07060B" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <rect x={0} y={530} width={1280} height={190} fill="url(#subScrim)" />

          {/* Storybook Border + Split Flash + Aged Parchment Grain */}
          <rect x={24} y={24} width={1232} height={672} fill="none" stroke="#DFD3BC" strokeWidth="1" opacity="0.16" />
          <rect x={32} y={32} width={1216} height={656} fill="none" stroke="#DFD3BC" strokeWidth="0.6" opacity="0.1" />
          {splitFlash > 0 && (
            <rect width={1280} height={720} fill="#FAF5E8" opacity={splitFlash} />
          )}
          <rect width={1280} height={720} filter="url(#epGrain)" />
        </svg>

        {/* Bottom Poetic Noto Serif Subtitles */}
        {cue && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: isVertical ? "12%" : "7.5%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "0 56px",
              opacity: subOpacity,
              transform: `translateY(${subY}px)`,
            }}
          >
            <div
              style={{
                width: `${44 + pulse * 22}px`,
                height: "2px",
                background:
                  cue.tone === "emphasis"
                    ? "linear-gradient(90deg, transparent, #8FDCD3, #D98A4E, transparent)"
                    : "linear-gradient(90deg, transparent, #DFD3BC, transparent)",
                marginBottom: "14px",
                opacity: 0.85,
              }}
            />
            <div
              style={{
                fontFamily: '"Noto Serif CJK SC", "Songti SC", serif',
                fontSize: cue.tone === "emphasis" ? "36px" : "31px",
                fontWeight: cue.tone === "emphasis" ? 700 : 500,
                letterSpacing: "0.1em",
                lineHeight: 1.5,
                textAlign: "center",
                color: cue.tone === "emphasis" ? "#FAF5E8" : "#EDE4D2",
                textShadow: "0 4px 22px rgba(0,0,0,0.95)",
                transform: subTear ? `translateX(${-subTear}px)` : undefined,
              }}
            >
              {cue.text}
            </div>
            {cue.sub && (
              <div
                style={{
                  marginTop: "6px",
                  fontFamily: '"Noto Serif CJK SC", "Songti SC", serif',
                  fontSize: cue.tone === "emphasis" ? "34px" : "29px",
                  fontWeight: cue.tone === "emphasis" ? 700 : 400,
                  letterSpacing: "0.1em",
                  lineHeight: 1.5,
                  textAlign: "center",
                  color: cue.tone === "emphasis" ? "#FAF5E8" : "#DFD5C0",
                  textShadow: "0 4px 22px rgba(0,0,0,0.95)",
                  transform: subTear ? `translateX(${subTear}px)` : undefined,
                }}
              >
                {cue.sub}
              </div>
            )}
          </div>
        )}

        {/* Part 1 Closing Stamp (58.0s - 59.8s) */}
        {t >= 58.0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              paddingBottom: "58px",
              opacity: interpolate(t, [58.0, 58.7, 59.8], [0, 0.9, 0]),
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Sans CJK SC", sans-serif',
                fontSize: "16px",
                letterSpacing: "0.3em",
                color: "#C5BA9F",
              }}
            >
              EP01《双生之灵》· 前一分钟试看完（待续）
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
