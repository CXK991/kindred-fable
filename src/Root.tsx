import React from "react";
import { Composition } from "remotion";
import { KindredBlackAnimatic } from "./compositions/KindredBlackAnimatic";
import {
  KindredEp01Minute1,
  MINUTE1_DURATION_FRAMES,
} from "./compositions/KindredEp01Minute1";
import { KindredFable } from "./compositions/KindredFable";
import { KindredFableV2 } from "./compositions/KindredFableV2";
import { EP01_DURATION_FRAMES, EP01_FPS } from "./data/ep01Timeline";
import { DURATION_FRAMES, FPS } from "./lib/rhythm";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* EP01 前一分钟（60秒）方案 B 完整美术版（第一幕 + 第二幕 8 镜电影构图） */}
      <Composition
        id="KindredEp01Minute1-16x9"
        component={KindredEp01Minute1}
        durationInFrames={MINUTE1_DURATION_FRAMES}
        fps={EP01_FPS}
        width={1280}
        height={720}
      />
      <Composition
        id="KindredEp01Minute1-9x16"
        component={KindredEp01Minute1}
        durationInFrames={MINUTE1_DURATION_FRAMES}
        fps={EP01_FPS}
        width={720}
        height={1280}
      />
      {/* EP01 完整 2分30秒 黑屏纯字幕动效 + 音效体感样片（Sound-First Animatic） */}
      <Composition
        id="KindredAnimatic-16x9"
        component={KindredBlackAnimatic}
        durationInFrames={EP01_DURATION_FRAMES}
        fps={EP01_FPS}
        width={1280}
        height={720}
      />
      <Composition
        id="KindredAnimatic-9x16"
        component={KindredBlackAnimatic}
        durationInFrames={EP01_DURATION_FRAMES}
        fps={EP01_FPS}
        width={720}
        height={1280}
      />
      {/* V2 方案 B：AI 木刻壁画 -> VTracer 真矢量 SVG 驱动（推荐主力版） */}
      <Composition
        id="KindredFableV2-16x9"
        component={KindredFableV2}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={1280}
        height={720}
      />
      <Composition
        id="KindredFableV2-9x16"
        component={KindredFableV2}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={720}
        height={1280}
      />
      {/* V1 对比基准：纯 LLM 手写基础几何 SVG */}
      <Composition
        id="KindredFable-16x9"
        component={KindredFable}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={1280}
        height={720}
      />
      <Composition
        id="KindredFable-9x16"
        component={KindredFable}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={720}
        height={1280}
      />
    </>
  );
};
