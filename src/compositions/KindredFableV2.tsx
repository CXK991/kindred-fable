import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BeatSubtitle, SubtitleCue } from "../components/BeatSubtitle";
import { ParchmentBackdrop } from "../components/ParchmentBackdrop";
import { VectorFableMasks } from "../components/VectorFableMasks";
import {
  DURATION_FRAMES,
  FPS,
  getCameraShake,
  SPLIT_FRAME,
} from "../lib/rhythm";

const SUBTITLES: SubtitleCue[] = [
  { startFrame: 8, endFrame: 92, text: "很久以前，世上只有一个苍白的男人。" },
  { startFrame: 98, endFrame: 146, text: "所有生灵见到他，都会惊恐逃散。" },
  {
    startFrame: 148,
    endFrame: 194,
    text: "他赢了每一场追逐，却从未有过一个朋友。",
  },
  { startFrame: 198, endFrame: 236, text: "……太孤单了。", emphasis: true },
  {
    startFrame: 242,
    endFrame: 316,
    text: "于是他拿起斧头，亲手把自己劈成了两半。",
    emphasis: true,
  },
  { startFrame: 320, endFrame: 380, text: "从此以后，他永远都有一个朋友。" },
];

export const KindredFableV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  // Deterministic 14-frame damped camera shake + 1.045x scale compensation (eliminates corner edges!)
  const shake = getCameraShake(frame, SPLIT_FRAME, 14, 16);
  const shakeScale =
    frame >= SPLIT_FRAME && frame <= SPLIT_FRAME + 14
      ? 1 + 0.045 * Math.pow(1 - (frame - SPLIT_FRAME) / 14, 2)
      : 1;

  const titleSpring = spring({
    frame: frame - 384,
    fps: FPS,
    config: { damping: 18, stiffness: 90, mass: 1 },
  });

  const endFade = interpolate(
    frame,
    [DURATION_FRAMES - 22, DURATION_FRAMES],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#08070C", overflow: "hidden" }}>
      <Audio src={staticFile("soundtrack.wav")} />

      <AbsoluteFill
        style={{
          transform: `scale(${shakeScale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rot}deg)`,
          opacity: endFade,
        }}
      >
        <ParchmentBackdrop width={width} height={height} />
        <VectorFableMasks width={width} height={height} />
        <BeatSubtitle cues={SUBTITLES} isVertical={isVertical} />

        {frame >= 384 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: isVertical ? "17%" : "11%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [22, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Serif CJK SC", serif',
                fontSize: isVertical ? "56px" : "62px",
                fontWeight: 700,
                letterSpacing: `${interpolate(titleSpring, [0, 1], [0.45, 0.24])}em`,
                color: "#FAF5E8",
                textShadow:
                  "0 6px 32px rgba(0,0,0,0.9), 0 0 28px rgba(156,229,220,0.3)",
                paddingLeft: "0.24em",
              }}
            >
              双生之灵
            </div>
            <div
              style={{
                marginTop: "14px",
                fontFamily: '"Noto Sans CJK SC", sans-serif',
                fontSize: isVertical ? "20px" : "18px",
                letterSpacing: "0.22em",
                color: "#C5BA9F",
                opacity: 0.88,
              }}
            >
              游戏寓言集 · EP01｜致敬《英雄联盟》千珏
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
