import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { FPS, getHeartbeatPulse, SPLIT_FRAME } from "../lib/rhythm";

export interface SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: boolean;
}

interface BeatSubtitleProps {
  cues: SubtitleCue[];
  isVertical: boolean;
}

export const BeatSubtitle: React.FC<BeatSubtitleProps> = ({
  cues,
  isVertical,
}) => {
  const frame = useCurrentFrame();
  const activeCue = cues.find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  if (!activeCue) return null;

  const localFrame = frame - activeCue.startFrame;
  const remaining = activeCue.endFrame - frame;

  // Snappy spring entrance locked to cue onset
  const enter = spring({
    frame: localFrame,
    fps: FPS,
    config: activeCue.emphasis
      ? { damping: 11, stiffness: 180, mass: 0.7 }
      : { damping: 16, stiffness: 130, mass: 0.9 },
  });

  const exitOpacity = interpolate(remaining, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(enter, [0, 1], [18, 0]);
  const inHush = frame >= 204 && frame < SPLIT_FRAME;
  const pulse = getHeartbeatPulse(frame, !inHush);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: isVertical ? "14%" : "10%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0 48px",
        opacity: Math.min(enter, exitOpacity),
        transform: `translateY(${translateY}px)`,
      }}
    >
      {/* Minimalist glowing beat divider line */}
      <div
        style={{
          width: `${44 + pulse * 20}px`,
          height: "2px",
          background: activeCue.emphasis
            ? "linear-gradient(90deg, transparent, #9CE5DC, #E59A5C, transparent)"
            : "linear-gradient(90deg, transparent, #DFD3BC, transparent)",
          marginBottom: "16px",
          opacity: 0.8,
        }}
      />
      <div
        style={{
          fontFamily: '"Noto Serif CJK SC", "Songti SC", serif',
          fontSize: isVertical ? "34px" : activeCue.emphasis ? "38px" : "34px",
          fontWeight: activeCue.emphasis ? 700 : 500,
          letterSpacing: activeCue.emphasis ? "0.14em" : "0.1em",
          lineHeight: 1.55,
          textAlign: "center",
          color: activeCue.emphasis ? "#FAF5E8" : "#ECE3D0",
          textShadow:
            "0 4px 24px rgba(0,0,0,0.85), 0 0 18px rgba(156,229,220,0.22)",
        }}
      >
        {activeCue.text}
      </div>
    </div>
  );
};
