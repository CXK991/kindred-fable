import React from "react";
import { Easing, interpolate } from "remotion";
import { seeded } from "../lib/rhythm";

/**
 * Scheme B Modular Gothic Woodcut / Linocut Scene Layers
 * Strictly locked to the 4-color EP01 palette:
 * #100E16 (Obsidian), #1C192A (Charcoal Indigo), #EFE6D5 (Bone Ivory),
 * #8FDCD3 (Spectral Teal), #D98A4E (Antique Amber Gold)
 */

interface VillageProps {
  timeSec: number;
  pulse: number;
  parallaxX: number;
}

const WINDOWS = [
  // Group 0: slams shut at 17.6s
  { id: 0, x: 162, y: 472, w: 20, h: 26, slamAt: 17.6 },
  { id: 1, x: 194, y: 472, w: 20, h: 26, slamAt: 17.6 },
  { id: 2, x: 322, y: 446, w: 22, h: 30, slamAt: 17.6 },
  { id: 3, x: 356, y: 446, w: 22, h: 30, slamAt: 17.6 },
  // Group 1: slams shut at 18.4s
  { id: 4, x: 528, y: 422, w: 24, h: 34, slamAt: 18.4 },
  { id: 5, x: 566, y: 422, w: 24, h: 34, slamAt: 18.4 },
  { id: 6, x: 710, y: 438, w: 22, h: 30, slamAt: 18.4 },
  { id: 7, x: 744, y: 438, w: 22, h: 30, slamAt: 18.4 },
  // Group 2: slams shut at 19.2s
  { id: 8, x: 906, y: 452, w: 22, h: 28, slamAt: 19.2 },
  { id: 9, x: 940, y: 452, w: 22, h: 28, slamAt: 19.2 },
  { id: 10, x: 1084, y: 468, w: 20, h: 26, slamAt: 19.2 },
  { id: 11, x: 1116, y: 468, w: 20, h: 26, slamAt: 19.2 },
];

export const WoodcutVillageLayer: React.FC<VillageProps> = ({
  timeSec,
  pulse,
  parallaxX,
}) => {
  return (
    <g transform={`translate(${parallaxX}, 0)`} filter="url(#epBoil)">
      {/* Distant dark rolling ridge */}
      <path
        d="M -80 540 Q 220 470 480 515 T 960 495 T 1360 535 L 1360 740 L -80 740 Z"
        fill="#13111E"
        stroke="#EFE6D5"
        strokeWidth="0.9"
        strokeOpacity="0.22"
      />

      {/* Row of 6 Gothic Peaked-Roof Medieval Cottages (woodcut hatching) */}
      {/* Cottage 1 (far left) */}
      <g>
        <path
          d="M 122 575 L 122 444 L 188 386 L 254 444 L 254 575 Z"
          fill="#191627"
          stroke="#EFE6D5"
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />
        <path d="M 114 448 L 188 380 L 262 448" fill="none" stroke="#EFE6D5" strokeWidth="2.4" />
        <path d="M 140 448 L 140 565 M 236 448 L 236 565 M 188 386 L 188 430" stroke="#EFE6D5" strokeWidth="0.9" opacity="0.32" />
      </g>

      {/* Cottage 2 */}
      <g>
        <path
          d="M 278 575 L 278 418 L 350 352 L 422 418 L 422 575 Z"
          fill="#1C192C"
          stroke="#EFE6D5"
          strokeWidth="1.7"
          strokeOpacity="0.72"
        />
        <path d="M 268 422 L 350 344 L 432 422" fill="none" stroke="#EFE6D5" strokeWidth="2.6" />
        <rect x="386" y="362" width="16" height="38" fill="#181525" stroke="#EFE6D5" strokeWidth="1.2" opacity="0.7" />
        <path d="M 294 422 L 294 565 M 404 422 L 404 565 M 312 396 L 388 396" stroke="#EFE6D5" strokeWidth="0.9" opacity="0.3" />
      </g>

      {/* Cottage 3 (tall central chapel/inn) */}
      <g>
        <path
          d="M 484 575 L 484 394 L 560 318 L 636 394 L 636 575 Z"
          fill="#1E1A30"
          stroke="#EFE6D5"
          strokeWidth="1.8"
          strokeOpacity="0.78"
        />
        <path d="M 472 398 L 560 310 L 648 398" fill="none" stroke="#EFE6D5" strokeWidth="2.8" />
        <path d="M 560 318 L 560 390 M 504 396 L 616 396 M 504 510 L 616 510" stroke="#EFE6D5" strokeWidth="1" opacity="0.35" />
      </g>

      {/* Cottage 4 */}
      <g>
        <path
          d="M 668 575 L 668 410 L 738 344 L 808 410 L 808 575 Z"
          fill="#1B182B"
          stroke="#EFE6D5"
          strokeWidth="1.7"
          strokeOpacity="0.72"
        />
        <path d="M 658 414 L 738 336 L 818 414" fill="none" stroke="#EFE6D5" strokeWidth="2.6" />
        <path d="M 686 416 L 686 565 M 790 416 L 790 565" stroke="#EFE6D5" strokeWidth="0.9" opacity="0.3" />
      </g>

      {/* Cottage 5 */}
      <g>
        <path
          d="M 862 575 L 862 426 L 934 364 L 1006 426 L 1006 575 Z"
          fill="#1A1729"
          stroke="#EFE6D5"
          strokeWidth="1.6"
          strokeOpacity="0.68"
        />
        <path d="M 852 430 L 934 356 L 1016 430" fill="none" stroke="#EFE6D5" strokeWidth="2.5" />
        <rect x="880" y="372" width="15" height="34" fill="#181525" stroke="#EFE6D5" strokeWidth="1.1" opacity="0.65" />
      </g>

      {/* Cottage 6 (far right) */}
      <g>
        <path
          d="M 1044 575 L 1044 440 L 1110 384 L 1176 440 L 1176 575 Z"
          fill="#181526"
          stroke="#EFE6D5"
          strokeWidth="1.5"
          strokeOpacity="0.62"
        />
        <path d="M 1034 444 L 1110 378 L 1186 444" fill="none" stroke="#EFE6D5" strokeWidth="2.4" />
      </g>

      <defs>
        <radialGradient id="winWarmGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E59A5C" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#D98A4E" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#D98A4E" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* 12 Individually Addressable Glowing Amber Windows that SLAM SHUT on 17.6s / 18.4s / 19.2s! */}
      {WINDOWS.map((win) => {
        const closed = timeSec >= win.slamAt;
        const slamDt = timeSec - win.slamAt;
        const slamFlash =
          slamDt >= 0 && slamDt < 0.25
            ? interpolate(slamDt, [0, 0.25], [0.9, 0])
            : 0;
        const flicker = 0.82 + 0.14 * Math.sin(timeSec * 5 + win.id * 1.7) + pulse * 0.12;

        return (
          <g key={win.id}>
            {/* Soft radial warm window glow spill (vanishes the instant it slams shut!) */}
            {!closed && (
              <circle
                cx={win.x + win.w / 2}
                cy={win.y + win.h / 2}
                r={win.w * 2.5}
                fill="url(#winWarmGlow)"
                opacity={flicker}
              />
            )}
            {/* Window frame */}
            <rect
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              fill={closed ? "#0B0A12" : "#E59A5C"}
              fillOpacity={closed ? 0.95 : Math.min(1, flicker)}
              stroke="#EFE6D5"
              strokeWidth="1.3"
              strokeOpacity={closed ? 0.45 : 0.9}
            />
            {/* Cross panes or slammed wooden shutters */}
            {!closed ? (
              <path
                d={`M ${win.x + win.w / 2} ${win.y} L ${win.x + win.w / 2} ${win.y + win.h} M ${win.x} ${win.y + win.h / 2} L ${win.x + win.w} ${win.y + win.h / 2}`}
                stroke="#181524"
                strokeWidth="1.4"
              />
            ) : (
              <path
                d={`M ${win.x + 3} ${win.y + 3} L ${win.x + win.w - 3} ${win.y + win.h - 3} M ${win.x + win.w - 3} ${win.y + 3} L ${win.x + 3} ${win.y + win.h - 3}`}
                stroke="#EFE6D5"
                strokeWidth="1"
                opacity="0.35"
              />
            )}
            {/* Crisp vertical shutter slam spark on exact slam beat */}
            {slamFlash > 0 && (
              <line
                x1={win.x + win.w / 2}
                y1={win.y - 24}
                x2={win.x + win.w / 2}
                y2={win.y + win.h + 24}
                stroke="#FAF5E8"
                strokeWidth={2.5 * slamFlash}
                opacity={slamFlash}
              />
            )}
          </g>
        );
      })}

      {/* Cobblestone ground line */}
      <rect x="-80" y="568" width="1440" height="170" fill="#0B0A11" />
      <line x1="-80" y1="568" x2="1360" y2="568" stroke="#EFE6D5" strokeWidth="1.3" opacity="0.35" />
    </g>
  );
};

interface ForestProps {
  timeSec: number;
  pulse: number;
  cameraZoom: number;
}

const DEER_FLEERS = [
  { id: 0, dir: -1, y: 468, delay: 0.0, scale: 0.78 },
  { id: 1, dir: 1, y: 486, delay: 0.12, scale: 0.85 },
  { id: 2, dir: -1, y: 416, delay: 0.28, scale: 0.56 },
  { id: 3, dir: 1, y: 428, delay: 0.36, scale: 0.62 },
];

const BIRD_FLEERS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  dir: i % 2 === 0 ? -1 : 1,
  y0: 210 + seeded(i * 17) * 140,
  delay: seeded(i * 29) * 0.45,
  scale: 0.65 + seeded(i * 41) * 0.55,
}));

export const WoodcutForestLayer: React.FC<ForestProps> = ({
  timeSec,
  pulse,
  cameraZoom,
}) => {
  const scatterProg = interpolate(timeSec, [21.6, 25.4], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const farSpread = (cameraZoom - 1) * 90;
  const nearSpread = (cameraZoom - 1) * 210;

  return (
    <g filter="url(#epBoil)">
      {/* Far misty gothic pine spires */}
      <g opacity="0.5" transform={`translate(${-farSpread}, 0)`}>
        <path d="M 195 580 L 235 200 L 275 580 Z M 275 580 L 320 260 L 365 580 Z M 355 580 L 390 330 L 425 580 Z" fill="#161423" stroke="#8FDCD3" strokeWidth="0.9" strokeOpacity="0.28" />
      </g>
      <g opacity="0.5" transform={`translate(${farSpread}, 0)`}>
        <path d="M 855 580 L 890 330 L 925 580 Z M 915 580 L 960 260 L 1005 580 Z M 1005 580 L 1045 200 L 1085 580 Z" fill="#161423" stroke="#8FDCD3" strokeWidth="0.9" strokeOpacity="0.28" />
      </g>

      {/* Near jagged gothic conifer framing trees (Left) */}
      <g transform={`translate(${-nearSpread}, 0)`}>
        <path
          d="M -20 720 L -20 0 L 118 0 L 176 112 L 108 128 L 210 236 L 122 254 L 236 376 L 130 398 L 245 538 L 136 558 L 160 720 Z"
          fill="#110F1B"
          stroke="#EFE6D5"
          strokeWidth="1.7"
          strokeOpacity="0.62"
        />
        <path
          d="M 55 40 L 55 560 M 90 120 L 90 560 M 118 250 L 185 240 M 126 394 L 212 378"
          fill="none"
          stroke="#EFE6D5"
          strokeWidth="1"
          opacity="0.3"
        />
      </g>

      {/* Near jagged gothic conifer framing trees (Right) */}
      <g transform={`translate(${nearSpread}, 0)`}>
        <path
          d="M 1300 720 L 1300 0 L 1162 0 L 1104 112 L 1172 128 L 1070 236 L 1158 254 L 1044 376 L 1150 398 L 1035 538 L 1144 558 L 1120 720 Z"
          fill="#110F1B"
          stroke="#EFE6D5"
          strokeWidth="1.7"
          strokeOpacity="0.62"
        />
        <path
          d="M 1225 40 L 1225 560 M 1190 120 L 1190 560 M 1162 250 L 1095 240 M 1154 394 L 1068 378"
          fill="none"
          stroke="#EFE6D5"
          strokeWidth="1"
          opacity="0.3"
        />
      </g>

      {/* Forest floor silhouette */}
      <path d="M -40 572 Q 640 552 1320 572 L 1320 740 L -40 740 Z" fill="#0B0A11" stroke="#EFE6D5" strokeWidth="1.2" strokeOpacity="0.32" />

      {/* Graceful Leaping Woodland Stags scattering outward on 22.0s! */}
      {DEER_FLEERS.map((d) => {
        const lp = interpolate(timeSec - d.delay, [21.6, 25.0], [0, 1], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const dist = 165 + lp * 540;
        const x = 640 + d.dir * dist;
        const leapY = Math.abs(Math.sin(lp * Math.PI * 3.5)) * 28;
        const alpha = interpolate(lp, [0, 0.08, 0.78, 1], [0.75, 0.92, 0.85, 0]);
        return (
          <g
            key={d.id}
            transform={`translate(${x}, ${d.y - leapY}) scale(${d.dir * d.scale}, ${d.scale})`}
            opacity={alpha}
          >
            {/* Refined graceful leaping stag woodcut silhouette */}
            <path
              d="M -42 2 C -26 -14, 14 -16, 32 -6 L 44 -34 L 58 -36 L 62 -30 L 48 -22 L 44 -4 L 64 20 L 58 26 L 36 10 C 16 14, -12 12, -28 20 L -54 34 L -60 28 L -38 10 L -50 -2 Z"
              fill="#1E1B2E"
              stroke="#EFE6D5"
              strokeWidth="1.7"
            />
            <path
              d="M 46 -34 L 38 -58 M 42 -48 L 28 -54 M 46 -34 L 58 -54 M 52 -44 L 66 -48"
              fill="none"
              stroke="#8FDCD3"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>
        );
      })}

      {/* Fluttering birds bursting upward */}
      {BIRD_FLEERS.map((b) => {
        const lp = interpolate(timeSec - b.delay, [21.8, 25.2], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const bx = 640 + b.dir * (110 + lp * 600);
        const by = b.y0 - lp * 220 + Math.sin(timeSec * 14 + b.id) * 8;
        const wing = Math.sin(timeSec * 22 + b.id * 2) * 8;
        const alpha = interpolate(lp, [0, 0.1, 0.8, 1], [0, 0.82, 0.7, 0]);
        return (
          <path
            key={b.id}
            d={`M ${bx - 16 * b.scale} ${by - wing} Q ${bx - 6 * b.scale} ${by - 10 * b.scale} ${bx} ${by} Q ${bx + 6 * b.scale} ${by - 10 * b.scale} ${bx + 16 * b.scale} ${by - wing}`}
            fill="none"
            stroke="#EFE6D5"
            strokeWidth="2"
            opacity={alpha * (0.7 + pulse * 0.3)}
          />
        );
      })}

      {/* Subtle scatter pulse ring at 22.0s */}
      {scatterProg > 0 && scatterProg < 0.8 && (
        <circle
          cx={640}
          cy={350}
          r={80 + scatterProg * 420}
          fill="none"
          stroke="#8FDCD3"
          strokeWidth={1.6 * (1 - scatterProg)}
          strokeDasharray="6 14"
          opacity={0.4 * (1 - scatterProg)}
        />
      )}
    </g>
  );
};

interface AxeProps {
  yPos: number;
  scale: number;
  opacity: number;
  impactGlow: boolean;
}

/** Ornate Gothic Woodcut Crescent Ritual Axe (for S06 Hush & S07 Split) */
export const WoodcutCrescentAxe: React.FC<AxeProps> = ({
  yPos,
  scale,
  opacity,
  impactGlow,
}) => {
  if (opacity <= 0.01) return null;
  return (
    <g
      transform={`translate(640, ${yPos}) scale(${scale})`}
      opacity={opacity}
      filter="url(#epGlow)"
    >
      {/* Long ritual haft */}
      <rect
        x={-6}
        y={-210}
        width={12}
        height={350}
        rx={4}
        fill="#1C192A"
        stroke="#EFE6D5"
        strokeWidth="2"
      />
      {/* Antique gold haft bindings */}
      <path
        d="M -7 -95 L 7 -85 M -7 -75 L 7 -65 M -7 65 L 7 75 M -7 85 L 7 95"
        stroke="#D98A4E"
        strokeWidth="3"
      />
      {/* Pommel diamond */}
      <polygon points="0,152 12,134 0,118 -12,134" fill="#EFE6D5" stroke="#181524" strokeWidth="1.5" />
      {/* Sweeping double-crescent woodcut blade */}
      <path
        d="M 4 -98 C 68 -134, 116 -64, 114 -12 C 116 40, 68 110, 4 74 C 46 38, 46 -62, 4 -98 Z"
        fill="#EFE6D5"
        stroke="#181524"
        strokeWidth="2.4"
      />
      {/* Counter-crescent spike */}
      <path
        d="M -4 -52 C -42 -68, -66 -32, -74 -12 C -66 8, -42 44, -4 28 C -22 8, -22 -32, -4 -52 Z"
        fill="#1E1B2D"
        stroke="#EFE6D5"
        strokeWidth="2"
      />
      {/* Glowing spectral teal rune etching on the main blade */}
      <path
        d="M 56 -68 C 84 -42, 84 18, 56 44 M 72 -12 L 96 -12"
        fill="none"
        stroke={impactGlow ? "#FFFFFF" : "#8FDCD3"}
        strokeWidth={impactGlow ? 3.5 : 2.2}
        strokeLinecap="round"
      />
    </g>
  );
};
