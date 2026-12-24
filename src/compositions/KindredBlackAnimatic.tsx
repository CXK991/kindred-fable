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
  EP01_DURATION_FRAMES,
  EP01_FPS,
  EP01_LINES,
  EP01_SPLIT_SEC,
  EP01_TWIST_HUSH_START,
  EP01_TWIST_REVEAL_SEC,
} from "../data/ep01Timeline";
import { getCameraShake, getHeartbeatPulse } from "../lib/rhythm";

export const KindredBlackAnimatic: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / EP01_FPS;
  const isVertical = height > width;

  // Determine emotional states
  const inHush1 = t >= 39.6 && t < EP01_SPLIT_SEC;
  const inHush2 = t >= EP01_TWIST_HUSH_START && t < EP01_TWIST_REVEAL_SEC;
  const inHunt = t >= 85.6 && t < 97.6;

  // Heartbeat pulse (normal 75 BPM, or double-time 150 BPM during Wolf hunt!)
  const effectiveFrame = inHunt ? frame * 2 : frame;
  const pulse =
    inHush1 || (inHush2 && (t < 128.9 || t > 129.6))
      ? 0
      : getHeartbeatPulse(effectiveFrame, t >= 3.2 && t < 146.5);

  // Camera shake on Split (44.0s = frame 1320) + subtle rhythmic beat tremor during Wolf Hunt
  const splitFrame = Math.round(EP01_SPLIT_SEC * EP01_FPS);
  const splitShake = getCameraShake(frame, splitFrame, 16, 18);
  const huntShakeX = inHunt ? Math.sin(frame * 1.9) * pulse * 4.5 : 0;
  const huntShakeY = inHunt ? Math.cos(frame * 2.3) * pulse * 3.5 : 0;
  const shakeScale =
    frame >= splitFrame && frame <= splitFrame + 16
      ? 1 + 0.04 * Math.pow(1 - (frame - splitFrame) / 16, 2)
      : 1;

  // Impact flash on exact Split (44.0s)
  const splitFlash = interpolate(
    t,
    [EP01_SPLIT_SEC - 0.03, EP01_SPLIT_SEC, EP01_SPLIT_SEC + 0.42],
    [0, 0.72, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // End fade out (148.5s - 150.0s)
  const endFade = interpolate(
    frame,
    [EP01_DURATION_FRAMES - 45, EP01_DURATION_FRAMES],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Active subtitle cue
  const cue = EP01_LINES.find((c) => t >= c.start && t < c.end);

  // Kinetic vertical razor crack during Vacuum Hush #1 (39.8s .. 44.6s)
  const crackProg = interpolate(t, [39.8, EP01_SPLIT_SEC], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const crackAlpha = interpolate(
    t,
    [39.8, 40.4, EP01_SPLIT_SEC, EP01_SPLIT_SEC + 0.55],
    [0, 0.9, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Silky luminous teal arrow streak during Lamb bow shot (74.0s .. 75.3s)
  const arrowProg = interpolate(t, [74.0, 75.25], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowAlpha = interpolate(
    t,
    [74.0, 74.15, 74.9, 75.3],
    [0, 0.95, 0.85, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 3 Wooden Window Shutter Snaps (17.6s, 18.4s, 19.2s)
  const shutterTimes = [17.6, 18.4, 19.2];

  // Subtle ambient mood tint on pure black screen
  const accentColor =
    cue?.tone === "teal"
      ? "#9CE5DC"
      : cue?.tone === "amber" || inHunt
      ? "#E59A5C"
      : "#EFE6D5";

  // Cue entrance / exit calculations
  let cueOpacity = 0;
  let cueY = 0;
  let cueScale = 1;
  let cueLetterSpacing = "0.1em";
  let splitTearOffset = 0;

  if (cue) {
    const lt = t - cue.start;
    const rem = cue.end - t;
    const ent = spring({
      frame: Math.round(lt * EP01_FPS),
      fps: EP01_FPS,
      config:
        cue.fx === "split" || cue.fx === "drop" || cue.fx === "hunt"
          ? { damping: 12, stiffness: 190, mass: 0.7 }
          : { damping: 20, stiffness: 95, mass: 1.0 },
    });
    const out = interpolate(rem, [0, 0.35], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    cueOpacity = Math.min(ent, out);
    cueY = interpolate(ent, [0, 1], [cue.fx === "drop" ? -14 : 18, 0]);
    if (cue.fx === "drop" || cue.fx === "hunt") {
      cueScale = 1 + pulse * (inHunt ? 0.032 : 0.018);
    }
    if (cue.fx === "twist" || cue.fx === "title") {
      cueLetterSpacing = `${interpolate(ent, [0, 1], [0.28, 0.14]).toFixed(3)}em`;
    }
    if (cue.fx === "split") {
      splitTearOffset = interpolate(lt, [0, 0.55], [0, 16], {
        easing: Easing.out(Easing.exp),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#040407", overflow: "hidden" }}>
      <Audio src={staticFile("ep01-soundtrack.wav")} />

      <AbsoluteFill
        style={{
          transform: `scale(${shakeScale}) translate(${splitShake.x + huntShakeX}px, ${splitShake.y + huntShakeY}px) rotate(${splitShake.rot}deg)`,
          opacity: endFade,
        }}
      >
        {/* Pure Black Cinema Canvas with ultra-subtle reactive radial breath */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="blackPulse" cx="50%" cy="50%" r="55%">
              <stop
                offset="0%"
                stopColor={accentColor}
                stopOpacity={inHush1 || inHush2 ? 0.02 : 0.055 + pulse * 0.055}
              />
              <stop offset="100%" stopColor="#040407" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="arrowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9CE5DC" stopOpacity="0" />
              <stop offset="70%" stopColor="#9CE5DC" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
          </defs>

          <rect width={width} height={height} fill="#040407" />
          <rect width={width} height={height} fill="url(#blackPulse)" />

          {/* Minimalist cinema letterbox hairlines */}
          <line
            x1={48}
            y1={56}
            x2={width - 48}
            y2={56}
            stroke="#DFD3BC"
            strokeWidth="0.6"
            opacity="0.14"
          />
          <line
            x1={48}
            y1={height - 56}
            x2={width - 48}
            y2={height - 56}
            stroke="#DFD3BC"
            strokeWidth="0.6"
            opacity="0.14"
          />

          {/* FX 1: 3 Kinetic Window-Shutter Bars snapping shut at 17.6s / 18.4s / 19.2s */}
          {t >= 17.4 && t <= 20.3 && (
            <g>
              {shutterTimes.map((st, idx) => {
                const dt = t - st;
                if (dt < 0 || dt > 0.65) return null;
                const snap = interpolate(dt, [0, 0.08, 0.65], [0, 1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const xPos = width * (0.28 + idx * 0.22);
                return (
                  <g key={idx} opacity={snap * 0.75}>
                    <line
                      x1={xPos}
                      y1={height * 0.22}
                      x2={xPos}
                      y2={height * 0.78}
                      stroke="#EFE6D5"
                      strokeWidth={2 + snap * 3}
                    />
                    <rect
                      x={xPos - 26}
                      y={height * 0.34}
                      width={52}
                      height={height * 0.32}
                      fill="none"
                      stroke="#EFE6D5"
                      strokeWidth="1"
                      opacity="0.45"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* FX 2: Scatter Ripples when deer & birds flee (22.0s - 23.6s) */}
          {t >= 22.0 && t <= 23.8 && (
            <g
              opacity={interpolate(t, [22.0, 22.3, 23.8], [0, 0.55, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              {[0, 1, 2].map((rIdx) => {
                const rp = interpolate(t - rIdx * 0.18, [22.0, 23.4], [0, 1], {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <circle
                    key={rIdx}
                    cx={width / 2}
                    cy={height / 2}
                    r={40 + rp * 340}
                    fill="none"
                    stroke="#9CE5DC"
                    strokeWidth={1.5 * (1 - rp)}
                    strokeDasharray="6 14"
                  />
                );
              })}
            </g>
          )}

          {/* FX 3: Razor Vertical Split Crack during Vacuum Hush #1 -> Beat 55 (44.0s) */}
          {crackAlpha > 0 && (
            <g opacity={crackAlpha}>
              <line
                x1={width / 2}
                y1={0}
                x2={width / 2}
                y2={height * crackProg}
                stroke={t >= EP01_SPLIT_SEC ? "#FAF5E8" : "#9CE5DC"}
                strokeWidth={t >= EP01_SPLIT_SEC ? 9 : 1.8}
              />
            </g>
          )}

          {/* FX 4: Luminous Teal Arrow Streak gliding left -> right at 74.0s */}
          {arrowAlpha > 0 && (
            <g opacity={arrowAlpha}>
              <line
                x1={interpolate(arrowProg, [0, 1], [-220, width * 0.72])}
                y1={height * 0.5}
                x2={interpolate(arrowProg, [0, 1], [60, width + 160])}
                y2={height * 0.5}
                stroke="url(#arrowGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle
                cx={interpolate(arrowProg, [0, 1], [60, width + 160])}
                cy={height * 0.5}
                r={5}
                fill="#FFFFFF"
              />
            </g>
          )}

          {/* FX 5: Single Solemn Heartbeat Dot during Vacuum Hush #2 (128.4s - 131.9s) */}
          {inHush2 && (
            <circle
              cx={width / 2}
              cy={height * 0.42}
              r={4 + pulse * 14}
              fill="#EFE6D5"
              opacity={0.25 + pulse * 0.7}
            />
          )}

          {/* Split impact flash */}
          {splitFlash > 0 && (
            <rect width={width} height={height} fill="#FAF5E8" opacity={splitFlash} />
          )}
        </svg>

        {/* Top Minimalist Act & Progress Header */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: "48px",
            right: "48px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: '"Noto Sans CJK SC", sans-serif',
            fontSize: "13px",
            letterSpacing: "0.2em",
            color: "#8E877B",
            opacity: 0.75,
          }}
        >
          <span>{cue?.act ?? "EP01 · 双生之灵"}</span>
          <span>
            {Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")} / 2:30
          </span>
        </div>

        {/* Center Pure Kinetic Typography Stage */}
        {cue && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems:
                cue.align === "left"
                  ? "flex-start"
                  : cue.align === "right"
                  ? "flex-end"
                  : "center",
              padding: isVertical ? "0 44px" : "0 120px",
              opacity: cueOpacity,
              transform: `translateY(${cueY}px) scale(${cueScale})`,
            }}
          >
            {/* Thin BPM reactive accent rule above text */}
            <div
              style={{
                width: `${48 + pulse * 26}px`,
                height: "2px",
                background:
                  cue.tone === "teal"
                    ? "linear-gradient(90deg, transparent, #9CE5DC, transparent)"
                    : cue.tone === "amber" || inHunt
                    ? "linear-gradient(90deg, transparent, #E59A5C, transparent)"
                    : "linear-gradient(90deg, transparent, #DFD3BC, transparent)",
                marginBottom: "24px",
                opacity: 0.85,
              }}
            />

            {/* Main Line */}
            <div
              style={{
                fontFamily: '"Noto Serif CJK SC", "Songti SC", serif',
                fontSize:
                  cue.fx === "title"
                    ? isVertical
                      ? "56px"
                      : "68px"
                    : cue.tone === "emphasis"
                    ? isVertical
                      ? "38px"
                      : "44px"
                    : isVertical
                    ? "32px"
                    : "36px",
                fontWeight: cue.tone === "emphasis" || cue.fx === "title" ? 700 : 500,
                letterSpacing: cueLetterSpacing,
                lineHeight: 1.6,
                textAlign:
                  cue.align === "left"
                    ? "left"
                    : cue.align === "right"
                    ? "right"
                    : "center",
                color:
                  cue.tone === "teal"
                    ? "#CFEAE6"
                    : cue.tone === "amber"
                    ? "#F0CCA4"
                    : "#F7F1E3",
                textShadow:
                  cue.tone === "teal"
                    ? "0 0 26px rgba(156,229,220,0.35)"
                    : cue.tone === "amber"
                    ? "0 0 26px rgba(229,154,92,0.35)"
                    : "0 4px 24px rgba(0,0,0,0.9)",
                transform:
                  cue.fx === "split"
                    ? `translateX(${-splitTearOffset}px)`
                    : undefined,
              }}
            >
              {cue.text}
            </div>

            {/* Secondary Line (with opposite split tear on Split Climax!) */}
            {cue.sub && (
              <div
                style={{
                  marginTop: cue.fx === "title" ? "20px" : "14px",
                  fontFamily:
                    cue.fx === "title"
                      ? '"Noto Sans CJK SC", sans-serif'
                      : '"Noto Serif CJK SC", serif',
                  fontSize:
                    cue.fx === "title"
                      ? isVertical
                        ? "18px"
                        : "19px"
                      : cue.tone === "emphasis"
                      ? isVertical
                        ? "34px"
                        : "40px"
                      : isVertical
                      ? "30px"
                      : "34px",
                  fontWeight: cue.tone === "emphasis" && cue.fx !== "title" ? 700 : 400,
                  letterSpacing: cue.fx === "title" ? "0.22em" : "0.1em",
                  lineHeight: 1.6,
                  textAlign:
                    cue.align === "left"
                      ? "left"
                      : cue.align === "right"
                      ? "right"
                      : "center",
                  color:
                    cue.fx === "title"
                      ? "#B5AC98"
                      : cue.tone === "teal"
                      ? "#9CE5DC"
                      : cue.tone === "amber"
                      ? "#E59A5C"
                      : "#DFD5C0",
                  transform:
                    cue.fx === "split"
                      ? `translateX(${splitTearOffset}px)`
                      : undefined,
                }}
              >
                {cue.sub}
              </div>
            )}
          </div>
        )}

        {/* Bottom subtle progress bar */}
        <div
          style={{
            position: "absolute",
            left: "48px",
            right: "48px",
            bottom: "24px",
            height: "2px",
            backgroundColor: "rgba(223,211,188,0.12)",
          }}
        >
          <div
            style={{
              width: `${(frame / EP01_DURATION_FRAMES) * 100}%`,
              height: "100%",
              backgroundColor: accentColor,
              opacity: 0.75,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
